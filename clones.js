// Clones de la cuenta (cuenta.html): el búnker con tus clones paseando y su ficha al tocarlos.
// Es una copia sencilla de cómo los pinta el juego (scripts/personaje_2d.gd y laboratorio.gd «vestir»): las mismas piezas
// (img/clones, de herramientas/web_clones.py) con el paseo y la guardia del búnker; sin arma, tintes ni equipo de cofres.
"use strict";
const Clones = (() => {
	const R = "img/clones/";
	const PADRE = { pantalon: "", pierna_cerca: "", pierna_lejos: "", camiseta: "pantalon", cabeza: "camiseta", brazo_cerca: "camiseta", brazo_lejos: "camiseta" };
	const DIBUJO = { camiseta: "franela", brazo_lejos: "franela", brazo_cerca: "franela", pantalon: "pantalon", pierna_cerca: "pantalon", pierna_lejos: "pantalon", cabeza: "cabeza" };
	const GUARDIA = { brazo_cerca: 2, brazo_lejos: -14, camiseta: 3 };
	const COLOR = { protector: "#e8b820", cuidador: "#4fc49a", deportista: "#2f7fe0", mente: "#8a4fd0", rudo: "#d9433a", artista: "#f08a24" };
	const STAT = [["Vida", "Health", "#ff6b6b"], ["Velocidad", "Speed", "#ffd23f"], ["Habilidad", "Skill", "#5fc8ff"], ["Ánimo", "Morale", "#c08bff"]];
	// Búnker (como pve_menu.gd): página de 1280 x 628, suelo de y 408 a 500 y tamaño según lo cerca que está
	const ANCHO = 1280, ALTO = 628, SUELO = [408, 500], HORIZONTE = 238, PIES_Y = 486, ESC = 0.32 * 0.92;
	let D = null, T = (es) => es;
	const imgs = {};
	const rad = (g) => g * Math.PI / 180;
	const hojas = {};
	// (si la descarga se corta, se reintenta cada 1,5 s hasta 4 veces)
	function hoja(carpeta) {
		const h = new Image(), src = R + carpeta + ".webp";
		let n = 0;
		h.addEventListener("error", () => { if (++n <= 4) setTimeout(() => { h.src = src + "?r=" + n; }, 1500); });
		h.src = src;
		return h;
	}
	// Una pieza («carpeta/pieza»), recortada de la hoja de su carpeta (img/clones/<carpeta>.webp): un canvas con «listo»
	function imagen(ruta) {
		if (imgs[ruta]) return imgs[ruta];
		const [carpeta, n] = ruta.split("/"), a = D.carpetas[carpeta].atlas[n];
		const c = imgs[ruta] = document.createElement("canvas");
		c.width = a[2]; c.height = a[3]; c.listo = false;
		const h = hojas[carpeta] || (hojas[carpeta] = hoja(carpeta));
		const hacer = () => { c.getContext("2d").drawImage(h, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); c.listo = true; };
		if (h.complete && h.naturalWidth) hacer(); else h.addEventListener("load", hacer);
		return c;
	}
	// Personaje2D._descalza_recortada: la pierna descalza (o el brazo desnudo), pero por debajo de «desde» solo lo que
	// cabe dentro de la silueta de la pieza entera del calzado (o de la muñeca) colocada en «off» (en px del juego).
	// Sin esto el pie descalzo asoma por detrás de una bota más pequeña
	function recortada(ruta, mascara, off, desde) {
		const c = document.createElement("canvas"), a = imagen(ruta), m = imagen(mascara);
		c.listo = false;
		const hacer = () => {
			if (!(a.listo && m.listo)) return setTimeout(hacer, 50);
			const k = D.escala, w = a.width, h = a.height;
			c.width = w; c.height = h;
			const x = c.getContext("2d");
			x.drawImage(a, 0, 0);
			const img = x.getImageData(0, 0, w, h);
			const mc = document.createElement("canvas");
			mc.width = w; mc.height = h;
			const mx = mc.getContext("2d");
			mx.drawImage(m, Math.round(off[0] * k), Math.round(off[1] * k));
			const ma = mx.getImageData(0, 0, w, h).data, px = img.data;
			for (let y = Math.max(0, Math.round(desde * k)); y < h; y++) for (let i = y * w * 4 + 3, f = i + w * 4; i < f; i += 4) {
				const v = ma[i] / 255;
				if (px[i] && v < 0.6) px[i] *= Math.min(1, Math.max(0, (v - 0.2) / 0.4));
			}
			x.putImageData(img, 0, 0);
			c.listo = true;
		};
		hacer();
		return c;
	}
	const pies = (d) => d.pies ? d.pies : [d.tam[0] / 2, d.tam[1] - 8];
	const prof = (id) => String(id || "").split(".")[0];

	function carpeta(pj, tipo) {
		const p = prof(((pj.genes || {})[tipo] || [""])[0]);
		const s = pj.sexo === "mujer" ? "_chica" : "_chico";
		return D.carpetas[p + s] ? p + s : (D.carpetas[p + "_chico"] ? p + "_chico" : "");
	}

	// Las piezas del clon colocadas como en Personaje2D._ready: articulaciones (con su padre) y dibujos en orden
	function montar(pj) {
		const base = carpeta(pj, "franela") || "heroe";
		const de = (t) => carpeta(pj, t) || base;
		const nombre = de("arma");
		const mezcla = {};
		for (const n in DIBUJO) mezcla[n] = de(DIBUJO[n]);
		const zap = de("calzado"), man = de("muneca");
		const d = D.carpetas[nombre] || D.carpetas[base];
		const P = pies(d), piv = {}, art = {};
		for (const n of d.orden) {
			const dn = D.carpetas[mezcla[n]];
			const pd = pies(dn);
			piv[n] = [dn.piezas[n].pivote[0] - pd[0] + P[0], dn.piezas[n].pivote[1] - pd[1] + P[1]];
		}
		for (const n in PADRE) {
			const o = PADRE[n] ? piv[PADRE[n]] : P;
			art[n] = [piv[n][0] - o[0], piv[n][1] - o[1]];
		}
		const dibujos = [];
		for (const n of d.orden) {
			const c = mezcla[n], dn = D.carpetas[c], pz = dn.piezas[n];
			let pos = [pz.pos[0] - pz.pivote[0], pz.pos[1] - pz.pivote[1]];
			if (n.startsWith("pierna") && zap !== c) {  // (Personaje2D._zapato: pierna descalza del pantalón y encima el zapato)
				const dz = D.carpetas[zap];
				if (dn.hay.includes(n + "_descalza") && dz.hay.includes(n + "_zapato")) {
					const pp = pies(dn), pzz = pies(dz);
					const off = [(dz.piezas[n].pos[0] - pzz[0]) - (pz.pos[0] - pp[0]), (dz.piezas[n].pos[1] - pzz[1]) - (pz.pos[1] - pp[1])];
					const desde = dz.zapato[n] + off[1];  // (fila donde empieza su zapato: herramientas/web_clones.py la trae de piezas.json)
					dibujos.push({ n, img: recortada(c + "/" + n + "_descalza", zap + "/" + n, off.map(Math.round), desde), pos });
					dibujos.push({ n, img: imagen(zap + "/" + n + "_zapato"), pos: [pos[0] + off[0], pos[1] + off[1]] });
					continue;
				}
			}
			if (n.startsWith("brazo") && man !== c) {  // (Personaje2D._mano: manga de la franela y encima la mano de la muñeca)
				const dm = D.carpetas[man], pm = dm.piezas[n];
				const esq = [pm.pos[0] - pm.pivote[0], pm.pos[1] - pm.pivote[1]];
				if (dn.hay.includes(n + "_desnudo") && dm.hay.includes(n + "_mano") && (dm.muneca || {})[n] !== undefined) {
					const off = [Math.round(esq[0] - pos[0]), Math.round(esq[1] - pos[1])];
					dibujos.push({ n, img: recortada(c + "/" + n + "_desnudo", man + "/" + n, off, dm.muneca[n] + off[1]), pos });
					dibujos.push({ n, img: imagen(man + "/" + n + "_mano"), pos: esq });
				} else dibujos.push({ n, img: imagen(man + "/" + n), pos: esq });
				continue;
			}
			dibujos.push({ n, img: imagen(c + "/" + n), pos });
		}
		return { art, dibujos, desfase: Math.random() * 6.28, alto: d.tam ? d.tam[1] : 960 };
	}

	// Postura de cada articulación (Personaje2D._process: «andando» y «guardia»)
	function postura(m, t, andando) {
		const p = { todo: [0, 0, 0] };
		for (const n in PADRE) p[n] = [m.art[n][0], m.art[n][1], 0];
		if (andando) {
			const w = t * 8 + m.desfase;
			p.todo = [0, -Math.abs(Math.sin(w)) * 6, rad(2 * Math.sin(w))];
			p.camiseta[2] = rad(2);
			p.cabeza[2] = rad(1.5 * Math.sin(w * 2));
			p.pierna_cerca[1] -= Math.max(0, Math.sin(w)) * 22;
			p.pierna_lejos[1] -= Math.max(0, -Math.sin(w)) * 22;
			p.pierna_cerca[2] = rad(-8 * Math.max(0, Math.sin(w)));
			p.pierna_lejos[2] = rad(-8 * Math.max(0, -Math.sin(w)));
			p.brazo_cerca[2] = rad(-9 * Math.sin(w));
			p.brazo_lejos[2] = rad(9 * Math.sin(w));
		} else {
			const r = Math.sin(t * 3.4);
			p.todo = [0, -2 - 2 * r, 0];
			p.camiseta[2] = rad(GUARDIA.camiseta + 1.5 * r);
			p.cabeza[2] = rad(2 * Math.sin(t * 3.4 - 0.7));
			p.brazo_cerca[2] = rad(GUARDIA.brazo_cerca + 3 * Math.sin(t * 3.4 - 1));
			p.brazo_lejos[2] = rad(GUARDIA.brazo_lejos + 4 * Math.sin(t * 3.4 - 1.5));
			p.pierna_cerca[2] = rad(2 * r);
			p.pierna_lejos[2] = rad(-2 * r);
		}
		return p;
	}

	// Pinta el clon con los pies en (x, y), a escala e (mirando a la derecha si mira = 1, como los dibujos)
	function pintar(ctx, m, x, y, e, mira, t, andando) {
		const p = postura(m, t, andando);
		const raiz = new DOMMatrix().translate(x, y).scale(e * mira, e).translate(p.todo[0], p.todo[1]).rotate(p.todo[2] * 180 / Math.PI);
		const mundo = {};
		const de = (n) => mundo[n] || (mundo[n] = (PADRE[n] ? de(PADRE[n]) : raiz).translate(p[n][0], p[n][1]).rotate(p[n][2] * 180 / Math.PI));
		const k = 1 / D.escala;
		for (const d of m.dibujos) {
			if (!d.img.listo) continue;
			ctx.setTransform(ctx.__base.multiply(de(d.n)));
			ctx.drawImage(d.img, d.pos[0], d.pos[1], d.img.width * k, d.img.height * k);
		}
		ctx.setTransform(ctx.__base);
	}

	function nombre(c) {
		if (c.apodo) return c.apodo;
		if (/^c\d+$/.test(c.id || "")) return T("Clon ", "Clone ") + c.id.slice(1);
		return D.profesiones[c.id] || D.profesiones[prof(((c.genes || {}).franela || [""])[0])] || T("Clon", "Clone");
	}
	const pieza = (c, t) => D.piezas[((c.genes || {})[t] || [""])[0]] || ["?", "protector"];
	const clase = (c) => pieza(c, "franela")[1];

	// Estadísticas (pve_menu.gd _tabla_stats y genetica.gd calcular_stats): la franela da la base de su clase y las demás
	// piezas, lo que suma la suya (las 4 cartas, juntas en la fila «cartas»)
	function stats(c) {
		const filas = ["franela", "pantalon", "cinturon"].map((t) => {
			const [nom, cl] = pieza(c, t);
			return [t, nom, cl, (D.clases[cl] || {})[t === "franela" ? "base" : "suma"] || [0, 0, 0, 0]];
		});
		const cartas = ["calzado", "muneca", "arma", "cabeza"].map((t) => (D.clases[pieza(c, t)[1]] || {}).suma || [0, 0, 0, 0]);
		filas.push(["cartas", T("Las 4 cartas", "The 4 cards"), "", [0, 1, 2, 3].map((i) => cartas.reduce((s, f) => s + f[i], 0))]);
		const extra = c.extra || [0, 0, 0, 0];
		const total = [0, 1, 2, 3].map((i) => filas.reduce((s, f) => s + f[3][i], 0) + (extra[i] || 0));
		return { filas, extra, total };
	}

	// --- El búnker ---
	function bunker(caja, lista, alTocar) {
		caja.innerHTML = "";
		const lienzo = document.createElement("canvas");
		caja.appendChild(lienzo);
		const gente = lista.map((c, i) => {
			const y = SUELO[0] + Math.random() * (SUELO[1] - SUELO[0]);
			return { c, m: montar(c), x: 360 + (i * 560 / Math.max(1, lista.length - 1 || 1)) % 600, y, mira: 1, destino: null, para: Math.random() * 2 };
		});
		const sitio = () => {
			const y = SUELO[0] + Math.random() * (SUELO[1] - SUELO[0]);
			const t = (y - SUELO[0]) / (SUELO[1] - SUELO[0]);
			const a = 520 + (330 - 520) * t, b = 860 + (1050 - 860) * t;
			return [a + Math.random() * (b - a), y];
		};
		const persp = (y) => Math.min(1.15, Math.max(0.2, (y - HORIZONTE) / (PIES_Y - HORIZONTE)));
		let antes = performance.now(), t = 0, k = 1;
		function cuadro(ahora) {
			if (!lienzo.isConnected) return;
			const dt = Math.min(0.05, (ahora - antes) / 1000);
			antes = ahora; t += dt;
			const w = caja.clientWidth, h = w * ALTO / ANCHO, dpr = window.devicePixelRatio || 1;
			if (lienzo.width !== Math.round(w * dpr)) { lienzo.width = Math.round(w * dpr); lienzo.height = Math.round(h * dpr); }
			lienzo.style.height = h + "px";
			k = w / ANCHO;
			const ctx = lienzo.getContext("2d");
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.clearRect(0, 0, lienzo.width, lienzo.height);
			ctx.__base = new DOMMatrix([dpr * k, 0, 0, dpr * k, 0, 0]);
			ctx.setTransform(ctx.__base);
			for (const g of gente) {
				if (g.destino) {
					const dx = g.destino[0] - g.x, dy = g.destino[1] - g.y, dist = Math.hypot(dx, dy), v = 80 * persp(g.y) * dt;
					if (dist <= v) { g.x = g.destino[0]; g.y = g.destino[1]; g.destino = null; g.para = 1.5 + Math.random() * 3; }
					else { g.x += dx / dist * v; g.y += dy / dist * v; g.mira = dx >= 0 ? 1 : -1; }
				} else if ((g.para -= dt) <= 0) g.destino = sitio();
			}
			for (const g of gente.slice().sort((a, b) => a.y - b.y)) {
				const e = ESC * persp(g.y);
				ctx.fillStyle = "rgba(0,0,0,0.28)";
				ctx.beginPath(); ctx.ellipse(g.x, g.y, 70 * e, 16 * e, 0, 0, 6.29); ctx.fill();
				pintar(ctx, g.m, g.x, g.y, e, g.mira, t, !!g.destino);
				g.caja = [g.x - 120 * e, g.y - g.m.alto * e, 240 * e, g.m.alto * e];
			}
			requestAnimationFrame(cuadro);
		}
		requestAnimationFrame(cuadro);
		lienzo.addEventListener("click", (ev) => {
			const r = lienzo.getBoundingClientRect();
			const x = (ev.clientX - r.left) / k, y = (ev.clientY - r.top) / k;
			const g = gente.slice().sort((a, b) => b.y - a.y).find((g) => g.caja && x >= g.caja[0] && x <= g.caja[0] + g.caja[2] && y >= g.caja[1] && y <= g.caja[1] + g.caja[3]);
			if (g) alTocar(g.c);
		});
	}

	// --- La ficha (como la de Mis clones en el juego) ---
	function ficha(caja, c, info) {
		const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[x]));
		const cl = clase(c), col = COLOR[cl] || "#fff";
		const s = stats(c);
		const max = Math.max(61, ...s.total);
		const cartas = [["arma", T("Arma", "Weapon")], ["calzado", T("Calzado", "Shoes")], ["muneca", T("Muñeca", "Wrist")], ["cabeza", T("Cabeza", "Head")]]
			.map(([t, n]) => { const [nom, k] = pieza(c, t); return `<li><i style="background:${COLOR[k]}"></i><small>${esc(n)}</small>${esc(nom)}</li>`; }).join("");
		const nomb = { franela: T("Franela", "Shirt"), pantalon: T("Pantalón", "Pants"), cinturon: T("Cinturón", "Belt"), cartas: T("Cartas", "Cards") };
		const filas = s.filas.map(([t, nom, k, v]) => `<tr><td><small>${esc(nomb[t])}</small><span style="color:${COLOR[k] || "#fff"}">${esc(nom)}</span></td>${v.map((x) => `<td>${t === "franela" ? x : "+" + x}</td>`).join("")}</tr>`).join("")
			+ (s.extra.some((x) => x) ? `<tr><td><small>${esc(T("Extra", "Extra"))}</small></td>${s.extra.map((x) => `<td class="oro">+${x}</td>`).join("")}</tr>` : "");
		const barras = STAT.map(([es, en, color], i) => `<div class="fstat"><span>${esc(T(es, en))}</span><div><b style="width:${100 * s.total[i] / max}%;background:${color}"></b></div><em>${s.total[i]}</em></div>`).join("");
		caja.innerHTML = `<div class="ficha-cuerpo"><canvas class="ficha-clon"></canvas><div class="ficha-datos">
			<h3 style="color:${col}">${esc(nombre(c))}</h3>
			<p class="ficha-sub">${esc(T("Nivel", "Level"))} ${c.nivel || 1} · ${esc((D.clases[cl] || {}).nombre || "")}${info ? " · " + esc(info) : ""}</p>
			<ul class="ficha-cartas">${cartas}</ul></div></div>
			<table class="ficha-tabla"><tr><th></th>${STAT.map(([es, en, color]) => `<th style="color:${color}">${esc(T(es, en))}</th>`).join("")}</tr>${filas}</table>
			<div class="ficha-barras">${barras}</div>`;
		const lienzo = caja.querySelector("canvas"), m = montar(c);
		let t = 0, antes = performance.now();
		(function cuadro(ahora) {
			if (!lienzo.isConnected) return;
			t += Math.min(0.05, (ahora - antes) / 1000); antes = ahora;
			const dpr = window.devicePixelRatio || 1, w = lienzo.clientWidth, h = lienzo.clientHeight;
			lienzo.width = Math.round(w * dpr); lienzo.height = Math.round(h * dpr);
			const ctx = lienzo.getContext("2d");
			const e = h * 0.9 / m.alto;
			ctx.__base = new DOMMatrix([dpr, 0, 0, dpr, 0, 0]);
			ctx.setTransform(ctx.__base);
			pintar(ctx, m, w / 2, h * 0.96, e, 1, t, false);
			requestAnimationFrame(cuadro);
		})(antes);
	}

	return {
		cargar: () => D ? Promise.resolve() : fetch(R + "datos.json").then((r) => r.json()).then((d) => { D = d; }),
		idioma: (f) => { T = f; },
		bunker, ficha, nombre, montar, pintar, pieza, stats, STAT, COLOR,
		listo: (m) => m.dibujos.every((d) => d.img.listo),
		datos: () => D,
	};
})();
