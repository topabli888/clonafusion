// Web de Clonafusión: idioma (ES/EN), inspector de cartas, personajes por clase, hoja de ruta, preguntas,
// formulario de testers (a un Google Form) y el vídeo del tráiler. Los datos que se editan están en datos.js.

const CLASES = [
	{ id: "protector", es: ["Protectores", "Aguantan golpes y protegen a los suyos"], en: ["Protectors", "Tank hits and protect allies"] },
	{ id: "cuidador", es: ["Cuidadores", "Curan, regeneran y duermen al rival"], en: ["Carers", "Heal, regenerate and put foes to sleep"] },
	{ id: "deportista", es: ["Deportistas", "Rápidos y con golpes a distancia"], en: ["Athletes", "Fast, with ranged attacks"] },
	{ id: "mente", es: ["Mentes", "Energía, robar cartas y controlar el turno"], en: ["Minds", "Energy, card draw and turn control"] },
	{ id: "rudo", es: ["Rudos", "Fuerza bruta, críticos y moral alta"], en: ["Brutes", "Brute force, crits and high morale"] },
	{ id: "artista", es: ["Artistas", "Trucos, veneno y estados molestos"], en: ["Artists", "Tricks, poison and nasty effects"] },
];
const EN = {
	obrero: "Builder", bombero: "Firefighter", policia: "Police officer", vigilante: "Guard", guardaespaldas: "Bodyguard",
	agente_de_transito: "Traffic officer", cartero: "Mail carrier", conserje: "Janitor", rescatista: "Rescuer", salvavidas: "Lifeguard",
	medico: "Doctor", jardinero: "Gardener", buzo: "Diver", portero_de_futbol: "Goalkeeper", arbitro: "Referee",
	jugador_de_futbol_americano: "Football player", futbolista: "Soccer player", ciclista: "Cyclist", astronauta: "Astronaut",
	cientifico: "Scientist", astronomo: "Astronomer", fotografo: "Photographer", detective: "Detective", piloto_de_avion: "Pilot",
	portero_de_discoteca: "Bouncer", soldado: "Soldier", minero: "Miner", lenador: "Lumberjack", marinero: "Sailor", vaquero: "Cowboy",
	cocinero: "Chef", payaso: "Clown", mago: "Magician", malabarista: "Juggler", vendedor_de_globos: "Balloon seller", mariachi: "Mariachi",
};
const T = {
	es: { escala: "Cómo escala", sinergia: "Combina con", riesgo: "Riesgo", nv2: "Nivel 2", energia: "Energía", ataque: "Ataque", escudo: "Escudo",
		distancia: "A distancia", cuerpo: "Cuerpo a cuerpo", hecho: "Hecho", ahora: "Ahora", despues: "Después",
		enviando: "Enviando…", sinform: "El formulario abre muy pronto. Mientras, únete al Discord.", fallo: "No se pudo enviar. Inténtalo de nuevo." },
	en: { escala: "How it scales", sinergia: "Pairs with", riesgo: "Risk", nv2: "Level 2", energia: "Energy", ataque: "Attack", escudo: "Shield",
		distancia: "Ranged", cuerpo: "Melee", hecho: "Done", ahora: "Now", despues: "Next",
		enviando: "Sending…", sinform: "The form opens very soon. Meanwhile, join the Discord.", fallo: "Couldn't send. Please try again." },
};

let idioma = "es";
let sexo = "chico";
let personajes = [];
let cartas = [];
let elegida = 0;

const leer = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* (sin almacenamiento: no pasa nada) */ } };
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tx = (o) => (o && (o[idioma] ?? o.es)) || "";

function ponerIdioma(i) {
	idioma = i;
	document.documentElement.lang = i;
	document.querySelectorAll("[data-es]").forEach((el) => { el.textContent = el.dataset[i]; });
	document.getElementById("idioma").textContent = i === "es" ? "EN" : "ES";
	document.getElementById("fase").textContent = tx(window.FASE);
	pintarCartas();
	pintarPersonajes();
	pintarListas();
	pintarCortos();
	pintarOpiniones();
	pintarSupervivencia();
	guardar("idioma", i);
}

// ---------------------------------------------------------------- cartas

// Los estados se guardan en inglés, como en el juego: en español salen traducidos y entre comillas
const ESTADOS_ES = { "Armor Break": "Sin armadura", "Attack Down": "Ataque −", "Speed Down": "Velocidad −", "Morale Down": "Moral −",
	"Heal Block": "Sin curas", "Attack Up": "Ataque +", "Speed Up": "Velocidad +", "Morale Up": "Moral +", Stun: "Aturdido", Fear: "Miedo",
	Sleep: "Dormido", Blind: "Ciego", Freeze: "Congelado", Exposed: "Expuesto", Poison: "Veneno", Bleed: "Sangrado", Immune: "Inmune",
	Stealth: "Oculto", Regen: "Regenera", Taunt: "Provoca" };

function textoCarta(c, campo) {
	const extra = (window.CARTAS || {})[c.id] || {};
	if (idioma === "en" && extra[campo] && extra[campo].en) return extra[campo].en;
	let t = c[campo] || "";
	if (idioma === "es" && campo.startsWith("efecto")) {
		for (const [en, es] of Object.entries(ESTADOS_ES)) t = t.replace(new RegExp("\\b" + en + "\\b", "g"), "«" + es + "»");
	}
	return t;
}

function htmlCarta(c, nv2 = false) {
	const atq = nv2 && c.ataque2 != null ? c.ataque2 : c.ataque;
	const esc_ = nv2 && c.escudo2 != null ? c.escudo2 : c.escudo;
	const efecto = textoCarta(c, nv2 ? "efecto2" : "efecto");
	return `<div class="carta${nv2 ? " nv2" : ""}" style="--color:var(--${c.clase})">
		<div class="carta-arte" style="background-image:url(img/cartas/fondo_${c.profesion}.webp)">
			<img src="img/cartas/${c.profesion}_${c.tipo}.webp" alt="" loading="lazy">
		</div>
		<span class="carta-energia" aria-label="${T[idioma].energia}">${c.energia}</span>
		<img class="carta-clase" src="img/cartas/clase_${c.clase}.webp" alt="">
		${nv2 ? `<span class="carta-nv2">★ Nv 2</span>` : ""}
		<span class="carta-nombre">${esc(textoCarta(c, "nombre"))}</span>
		<p class="carta-efecto">${esc(efecto)}</p>
		<span class="carta-ataque" aria-label="${T[idioma].ataque}">${atq}</span>
		<span class="carta-escudo" aria-label="${T[idioma].escudo}">${esc_}</span>
	</div>`;
}

function pintarCartas() {
	const mazo = document.getElementById("mazo");
	if (!cartas.length) return;
	mazo.innerHTML = cartas.map((c, k) => `<button class="hueco${k === elegida ? " activa" : ""}" role="listitem" data-k="${k}"
		aria-pressed="${k === elegida}" aria-label="${esc(textoCarta(c, "nombre"))}">${htmlCarta(c)}</button>`).join("");
	mazo.querySelectorAll(".hueco").forEach((b) => {
		b.addEventListener("click", () => { elegida = +b.dataset.k; pintarCartas(); });
	});
	pintarDetalle();
}

function pintarDetalle() {
	const c = cartas[elegida];
	const x = (window.CARTAS || {})[c.id] || {};
	const cl = CLASES.find((k) => k.id === c.clase);
	const t = T[idioma];
	document.getElementById("detalle").innerHTML = `
		<p class="detalle-clase" style="color:var(--${c.clase})">${esc(cl[idioma][0])} · ${c.distancia ? t.distancia : t.cuerpo}</p>
		<h3>${esc(textoCarta(c, "nombre"))}</h3>
		<p class="detalle-efecto">${esc(textoCarta(c, "efecto"))}</p>
		<dl class="stats">
			<div><dt>${t.energia}</dt><dd>${c.energia}</dd></div>
			<div><dt>${t.ataque}</dt><dd>${c.ataque}</dd></div>
			<div><dt>${t.escudo}</dt><dd>${c.escudo}</dd></div>
		</dl>
		<dl class="tactica">
			<div><dt>${t.escala}</dt><dd>${esc(tx(x.escala))}</dd></div>
			<div><dt>${t.sinergia}</dt><dd>${esc(tx(x.sinergia))}</dd></div>
			<div class="riesgo"><dt>${t.riesgo}</dt><dd>${esc(tx(x.riesgo))}</dd></div>
		</dl>
		${c.efecto2 ? `<div class="detalle-nv2"><p><b>${t.nv2}:</b> ${esc(textoCarta(c, "efecto2"))}</p><div class="marco-carta">${htmlCarta(c, true)}</div></div>` : ""}`;
}

// ---------------------------------------------------------------- personajes

function pintarPersonajes() {
	const caja = document.getElementById("clases");
	if (!personajes.length) return;
	caja.innerHTML = CLASES.map((c) => {
		const [nombre, rol] = c[idioma];
		const caras = personajes.filter((x) => x.clase === c.id).map((p) => {
			const s = sexo === "chica" && p.chica ? "chica" : "chico";
			const n = idioma === "en" ? (EN[p.id] || p.nombre) : p.nombre;
			return `<figure class="cara"><div class="marco"><img src="img/caras/${p.id}_${s}.webp?v=2" alt="" loading="lazy" style="width:${(p.ancho && p.ancho[s]) || 94}%"></div><figcaption>${esc(n)}</figcaption></figure>`;
		}).join("");
		return `<div class="clase" style="--color:var(--${c.id})"><h3>${nombre}</h3><p class="rol">${rol}</p><div class="caras">${caras}</div></div>`;
	}).join("");
}

// ---------------------------------------------------------------- cifras, ruta y preguntas

function pintarListas() {
	const t = T[idioma];
	document.getElementById("lista-ruta").innerHTML = (window.RUTA || []).map((r) => {
		const [titulo, texto] = r[idioma];
		return `<li class="r-${r.estado}"><span class="estado">${t[r.estado]}</span><b>${esc(titulo)}</b><p>${esc(texto)}</p></li>`;
	}).join("");
	document.getElementById("lista-faq").innerHTML = (window.FAQ || []).map((f) => {
		const [p, r] = f[idioma];
		return `<details><summary>${esc(p)}</summary><p>${esc(r)}</p></details>`;
	}).join("");
}

// ---------------------------------------------------------------- enlaces y formulario

function enlaces() {
	const E = window.ENLACES || {};
	document.querySelectorAll("[data-enlace]").forEach((a) => {
		const url = E[a.dataset.enlace];
		if (url) {
			a.href = url.includes("@") && !url.startsWith("mailto:") ? "mailto:" + url : url;
		} else if (a.dataset.enlace === "contacto") {
			a.hidden = true;
		} else {
			a.classList.add("apagado");
			a.removeAttribute("href");
			a.setAttribute("aria-disabled", "true");
			a.title = idioma === "es" ? "Muy pronto" : "Coming soon";
		}
	});
}

function formulario() {
	const form = document.getElementById("form");
	const aviso = document.getElementById("aviso-form");
	const comprobar = (id, ok) => {
		document.getElementById("e-" + id).hidden = ok;
		document.getElementById("f-" + id).setAttribute("aria-invalid", String(!ok));
		return ok;
	};
	form.addEventListener("submit", async (e) => {
		e.preventDefault();
		const correo = document.getElementById("f-correo").value.trim();
		const bien = [comprobar("correo", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo))];  // (solo el correo: así se anima más gente)
		if (bien.includes(false)) {
			form.querySelector('[aria-invalid="true"]').focus();
			return;
		}
		const F = window.FORMULARIO || {};
		aviso.hidden = false;
		aviso.className = "aviso-form";
		if (!F.accion) {
			aviso.textContent = T[idioma].sinform;
			return;
		}
		const boton = document.getElementById("enviar");
		boton.disabled = true;
		boton.classList.add("cargando");
		aviso.textContent = T[idioma].enviando;
		const datos = new FormData();
		const C = F.campos || {};
		const poner = (campo, valor) => { if (C[campo]) datos.append(C[campo], valor); };
		poner("correo", correo);
		try {
			// (Google Forms no deja leer la respuesta desde otra web: si la petición sale, se da por enviada)
			await fetch(F.accion, { method: "POST", mode: "no-cors", body: datos });
			form.hidden = true;
			document.getElementById("hecho").hidden = false;
		} catch (err) {
			aviso.textContent = T[idioma].fallo;
			aviso.className = "aviso-form mal";
		} finally {
			boton.disabled = false;
			boton.classList.remove("cargando");
		}
	});
}

// ---------------------------------------------------------------- vídeo del tráiler (el opening se descubre al instalar el juego)

let abrirVideo = () => {};

function trailer() {
	const modal = document.getElementById("modal");
	const video = document.getElementById("video-trailer");
	let volver = null;
	const cerrar = () => { video.pause(); modal.hidden = true; modal.classList.remove("vertical"); (volver || document.getElementById("ver-trailer")).focus(); };
	// src: el vídeo; vertical: los cortos (9:16); desde: el botón al que vuelve el foco al cerrar
	abrirVideo = (src, vertical, desde) => {
		volver = desde || null;
		if (!video.src.endsWith(src)) video.src = src;
		video.poster = vertical ? src.replace(".mp4", ".jpg") : "img/portada.jpg";
		modal.classList.toggle("vertical", !!vertical);
		modal.hidden = false;
		video.currentTime = 0;
		video.play().catch(() => {});
		document.getElementById("cerrar").focus();
	};
	const abrir = (e) => abrirVideo("video/trailer_" + idioma + ".mp4", false, e.currentTarget);
	document.getElementById("ver-trailer").addEventListener("click", abrir);
	document.getElementById("ver-trailer-2").addEventListener("click", abrir);
	document.getElementById("cerrar").addEventListener("click", cerrar);
	modal.addEventListener("click", (e) => { if (e.target === modal) cerrar(); });
	document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) cerrar(); });
}

// ---------------------------------------------------------------- vídeos de los clones (muestra: uno por clase)

function pintarCortos() {
	const caja = document.getElementById("cortos");
	const ids = window.CORTOS || [];
	if (!ids.length || !personajes.length) { document.getElementById("clones").hidden = !ids.length; return; }
	caja.innerHTML = ids.map((id) => {
		const p = personajes.find((x) => x.id === id) || { nombre: id, clase: "protector" };
		const n = idioma === "en" ? (EN[id] || p.nombre) : p.nombre;
		const cl = CLASES.find((k) => k.id === p.clase);
		return `<button class="corto" type="button" data-id="${id}" style="--color:var(--${p.clase})" aria-label="${esc(n)}: ${idioma === "es" ? "ver vídeo" : "watch video"}">
			<video muted loop playsinline preload="none" poster="video/cortos/${id}.jpg" src="video/cortos/${id}.mp4" aria-hidden="true"></video>
			<span class="corto-velo"></span>
			<span class="corto-play"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>
			<span class="corto-texto"><span class="corto-clase">${esc(cl ? cl[idioma][0] : "")}</span><span class="corto-nombre">${esc(n)}</span></span>
		</button>`;
	}).join("");
	caja.querySelectorAll(".corto").forEach((b) => b.addEventListener("click", () => abrirVideo(`video/cortos/${b.dataset.id}.mp4`, true, b)));
	// Se mueven solos (sin sonido) mientras se ven; fuera de la pantalla, quietos
	if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	const ver = new IntersectionObserver((es) => es.forEach((e) => {
		const v = e.target.querySelector("video");
		if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
	}), { threshold: 0.6 });
	caja.querySelectorAll(".corto").forEach((b) => ver.observe(b));
}

// ---------------------------------------------------------------- prueba social: miembros del Discord y opiniones

function comunidad() {
	const cod = window.DISCORD_INVITACION;
	if (!cod) return;
	fetch(`https://discord.com/api/v10/invites/${cod}?with_counts=true`).then((r) => r.ok ? r.json() : null).then((d) => {
		const n = d && d.approximate_member_count;
		if (!n || n < 20) return;  // (con muy pocos, mejor no enseñarlo)
		const fmt = new Intl.NumberFormat(idioma === "es" ? "es-ES" : "en-US");
		document.getElementById("comunidad-miembros").textContent = fmt.format(n);
		const on = d.approximate_presence_count;
		document.getElementById("comunidad-conectados").textContent = on ? (idioma === "es" ? ` · ${fmt.format(on)} conectados ahora` : ` · ${fmt.format(on)} online now`) : "";
		document.getElementById("comunidad").hidden = false;
	}).catch(() => {});
}

function pintarOpiniones() {
	const caja = document.getElementById("opiniones");
	const ops = window.OPINIONES || [];
	caja.hidden = !ops.length;
	const es = idioma === "es";
	caja.innerHTML = `<h3>${es ? "Lo pedisteis, lo cambiamos" : "You asked, we changed it"}</h3><div class="opiniones-lista">` +
		ops.map((o) => `<figure class="opinion"><blockquote>${es ? "«" : "“"}${esc(tx(o.texto))}${es ? "»" : "”"}</blockquote>
		<figcaption>${es ? "Un tester del playtest" : "A playtester"}</figcaption>
		<p class="opinion-cambio"><span aria-hidden="true">✓</span> ${esc(tx(o.cambio))}</p></figure>`).join("") + "</div>";
}

// ---------------------------------------------------------------- ranking de Supervivencia (en directo, del servidor)
// Con menos de 3 jugadores (al empezar la temporada) o si el servidor no responde, el apartado no sale

let superv = null;

// Los nombres los elige cada jugador: si lleva un insulto o parece un correo, una web o un teléfono, sale «Jugador»
const FEAS = /put[ao]|mierd|cabron|gilipol|maric[oa]n|pendej|verga|culer[oa]|zorra|follar|nazi|hitler|violador|fuck|shit|bitch|nigg|faggot|whore|cunt|rapist|porn/;
const FEAS_SUELTAS = /(^|[^a-z])(polla|co[nñ]o|culo|pene|sexo|sex|dick|cock|ass|rape)([^a-z]|$)/;
function nombreLimpio(n) {
	n = String(n ?? "").trim();
	const s = n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[0134578@$]/g, (c) => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", "@": "a", $: "s" }[c]));
	const mal = !n || FEAS.test(s.replace(/[^a-z]/g, "").replace(/(com|di|dis|re)put[ao]|vergara|ignazi|yoshit/g, "")) || FEAS_SUELTAS.test(s) || /\S@\S|https?:|www\.|\.(com|net|org|es)\b|(\d[ .-]?){7,}/i.test(n);
	return mal ? (idioma === "es" ? "Jugador" : "Player") : n;
}

function pintarSupervivencia() {
	if (!superv) return;
	const es = idioma === "es", dias = Math.ceil(superv.fin / 86400);
	document.getElementById("lista-superv").innerHTML = superv.tabla.slice(0, 5).map((f) =>
		`<li><span class="puesto">${+f.puesto}</span><span class="quien">${esc(nombreLimpio(f.nombre))}</span><span class="marca-o"><b>${+f.oleadas}</b> ${es ? "oleadas" : "waves"}</span></li>`).join("");
	document.getElementById("superv-fin").textContent = dias <= 1 ? (es ? "¡Último día de la temporada!" : "Last day of the season!")
		: (es ? `La temporada termina en ${dias} días.` : `The season ends in ${dias} days.`);
	document.getElementById("supervivencia").hidden = false;
}

function supervivencia() {
	fetch("https://api.clonafusion.com/ranking_supervivencia").then((r) => r.ok ? r.json() : null).then((d) => {
		if (!d || !Array.isArray(d.tabla) || d.tabla.length < 3) return;
		superv = d;
		pintarSupervivencia();
	}).catch(() => {});
}

// ---------------------------------------------------------------- botón fijo del playtest en el móvil
// Sale al pasar la portada (donde ya está el botón) y se esconde al llegar al formulario

function ctaMovil() {
	const b = document.getElementById("cta-movil");
	const portada = document.getElementById("inicio");
	const form = document.getElementById("apuntarse");
	if (!("IntersectionObserver" in window)) return;
	let enPortada = true, enForm = false;
	const poner = () => b.classList.toggle("ver", !enPortada && !enForm);
	new IntersectionObserver(([e]) => { enPortada = e.isIntersecting; poner(); }, { threshold: 0.15 }).observe(portada);
	new IntersectionObserver(([e]) => { enForm = e.isIntersecting; poner(); }).observe(form);
}

// ---------------------------------------------------------------- barra sólida al bajar y aparición suave de las secciones

function animaciones() {
	const barra = document.getElementById("barra");
	const fijar = () => barra.classList.toggle("solida", window.scrollY > 40);
	window.addEventListener("scroll", fijar, { passive: true });
	fijar();
	if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	const ver = new IntersectionObserver((es) => es.forEach((e) => {
		if (e.isIntersecting) { e.target.classList.add("visto"); ver.unobserve(e.target); }
	}), { rootMargin: "0px 0px -8% 0px" });
	document.querySelectorAll(".bloque .cabecera, .rasgo, .rejilla-mundos article, .inspector, .clases, .ruta, .apuntarse > *, .galeria").forEach((el, k) => {
		el.classList.add("aparece");
		ver.observe(el);
	});
}

// ---------------------------------------------------------------- arranque

document.getElementById("idioma").addEventListener("click", () => ponerIdioma(idioma === "es" ? "en" : "es"));
document.querySelectorAll(".sexo button").forEach((b) => b.addEventListener("click", () => {
	sexo = b.dataset.sexo;
	document.querySelectorAll(".sexo button").forEach((x) => {
		x.classList.toggle("activo", x === b);
		x.setAttribute("aria-pressed", String(x === b));
	});
	pintarPersonajes();
}));

Promise.all([
	fetch("personajes.json").then((r) => r.json()).catch(() => []),
	fetch("cartas.json").then((r) => r.json()).catch(() => []),
]).then(([p, c]) => { personajes = p; cartas = c; pintarPersonajes(); pintarCartas(); pintarCortos(); });
enlaces();
animaciones();
ctaMovil();
comunidad();
supervivencia();

trailer();
ponerIdioma(leer("idioma", (navigator.language || "es").startsWith("es") ? "es" : "en"));
