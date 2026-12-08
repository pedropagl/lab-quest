/* Lab Quest · motor de sprites do boneco.
   Base: fazendeiro do "untitled-farming-sim" (MIT, Elliot Fontaine), 32x32, 4 direcoes.
   Ele troca as cores por regiao (pele, cabelo, camisa, macacao, cinto, botas) e desenha acessorios por cima, tudo em canvas. */
(function () {
"use strict";
const OUT = "#212647";
const FR = 32;
const DIRS = ["d", "u", "l", "r"];

/* ---------- cor ---------- */
const hex2 = (h) => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
const rgb2 = (r, g, b) => "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
function toHsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
function fromHsl(h, s, l) { h = ((h % 1) + 1) % 1; const f = (p, q, t) => { t = ((t % 1) + 1) % 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; }; if (s === 0) return [l * 255, l * 255, l * 255]; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255]; }
const clamp01 = (v) => Math.max(0, Math.min(1, v));
function shade(hex, dl, ds = 0, dh = 0) { const [r, g, b] = hex2(hex), [h, s, l] = toHsl(r, g, b); return rgb2(...fromHsl(h + dh, clamp01(s + ds), clamp01(l + dl))); }
const lighten = (hex, d) => shade(hex, d, -d * 0.2, 0.01);
const darken = (hex, d) => shade(hex, -d, d * 0.15, -0.015);

/* ---------- regioes de cor do sprite original ---------- */
const PAL = {
  hair: { mid: "b26d43", all: ["924140", "b26d43", "e07e41"] },
  skin: { mid: "d08463", all: ["a76a61", "d08463", "e4a384"] },
  mac: { mid: "5579c9", all: ["5b5186", "5579c9"] },
  shirt: { mid: "a7886c", all: ["7f5c62", "876a73", "a7886c"] },
  belt: { mid: "5f4b41", all: ["5f4b41"] },
  boots: { mid: "886142", all: ["886142"] },
};
const ROLE_OF = {};
for (const [role, d] of Object.entries(PAL)) for (const c of d.all) ROLE_OF[c] = role;
/* gera a cor nova de um tom original a partir da cor-base escolhida (mantem sombra e luz) */
function tone(role, orig, base) {
  const d = PAL[role]; base = base.replace("#", "");
  if (base.toLowerCase() === d.mid) return "#" + orig;
  const [or, og, ob] = hex2(d.mid), [cr, cg, cb] = hex2(orig), [br, bg, bb] = hex2(base);
  const ho = toHsl(or, og, ob), hc = toHsl(cr, cg, cb), hb = toHsl(br, bg, bb);
  let dh = hc[0] - ho[0]; if (dh > 0.5) dh -= 1; if (dh < -0.5) dh += 1;
  const l = clamp01(hb[2] + (hc[2] - ho[2])), s = clamp01(ho[1] > 0.01 ? hb[1] * (hc[1] / ho[1]) : hb[1]);
  return rgb2(...fromHsl(hb[0] + dh * 0.4, s, l));
}

/* ---------- fontes ---------- */
const SRC = {}; // "idle_d" -> ImageData 128x32
let ready = false;
function loadImg(uri) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = uri; }); }
async function init(assets) {
  if (ready) return;
  const A = assets.farmer;
  await Promise.all(Object.keys(A).map(async (k) => {
    const img = await loadImg(A[k]), c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0); SRC[k] = x.getImageData(0, 0, img.width, img.height);
  }));
  ready = true;
}

/* ---------- pintor com camadas ---------- */
function mk() { const c = document.createElement("canvas"); c.width = FR; c.height = FR; const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingEnabled = false; return { c, x }; }
function outlineOf(L, color = OUT) { // anel de 1px em volta dos pixels opacos da camada
  const d = L.x.getImageData(0, 0, FR, FR), o = L.x.createImageData(FR, FR), a = (x, y) => (x < 0 || y < 0 || x >= FR || y >= FR ? 0 : d.data[(y * FR + x) * 4 + 3]);
  const [r, g, b] = hex2(color);
  for (let y = 0; y < FR; y++) for (let x = 0; x < FR; x++) { if (a(x, y) > 40) continue; if (a(x - 1, y) > 40 || a(x + 1, y) > 40 || a(x, y - 1) > 40 || a(x, y + 1) > 40) { const i = (y * FR + x) * 4; o.data[i] = r; o.data[i + 1] = g; o.data[i + 2] = b; o.data[i + 3] = 255; } }
  const t = mk(); t.x.putImageData(o, 0, 0); t.x.drawImage(L.c, 0, 0); L.x.clearRect(0, 0, FR, FR); L.x.drawImage(t.c, 0, 0);
}
class Pen {
  constructor(dy, flip) { this.dy = dy; this.flip = flip; this.back = mk(); this.front = mk(); this.cur = null; }
  /* grupo: desenha numa camada temporaria, opcionalmente com contorno, e cola na camada alvo */
  group(layer, opts, fn) {
    const t = mk(); this.cur = t.x; this.cx = t.x; t.x.save();
    if (this.flip) t.x.setTransform(-1, 0, 0, 1, FR, 0);
    t.x.translate(0, this.dy); fn(this); t.x.restore(); this.cur = null;
    if (opts && opts.out) outlineOf(t, opts.outColor || OUT);
    (layer === "b" ? this.back : this.front).x.drawImage(t.c, 0, 0);
  }
  r(x0, y0, x1, y1, col, a = 1) { const x = this.cur; x.globalAlpha = a; x.fillStyle = col; x.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1); x.globalAlpha = 1; }
  p(x, y, col) { this.r(x, y, x, y, col); }
}

/* ---------- catalogo (nome, preco em LC; 0 = gratis) ---------- */
const CAT = {
  hairStyle: [["orig", "Original", 0], ["bald", "Careca", 0], ["long", "Longo", 0], ["pony", "Rabo de cavalo", 0], ["pigtails", "Maria-chiquinha", 0], ["bun", "Coque", 0], ["afro", "Black power", 0], ["mohawk", "Moicano", 40]],
  beard: [["none", "Sem barba", 0], ["mustache", "Bigode", 0], ["goatee", "Cavanhaque", 0], ["full", "Barba cheia", 0]],
  hat: [["none", "Sem chapéu", 0], ["cap", "Boné do Lab", 0], ["hard", "Capacete de obra", 0], ["beanie", "Gorro", 0], ["visor", "Viseira", 0], ["headset", "Headset", 0], ["straw", "Chapéu de palha", 30], ["ears", "Orelhas de gato", 40], ["antenna", "Antena", 40], ["chef", "Touca de chef", 35], ["tophat", "Cartola", 80], ["wizard", "Chapéu de mago", 90], ["crown", "Coroa", 150], ["halo", "Auréola", 200], ["flame", "Chama viva", 320]],
  glasses: [["none", "Sem óculos", 0], ["safety", "Óculos de proteção", 0], ["round", "Redondos", 0], ["shades", "Escuros", 0], ["visor", "Visor ciber", 60], ["monocle", "Monóculo", 40], ["heart", "Coração", 35], ["pixel", "Pixel (deal with it)", 70]],
  mask: [["none", "Sem máscara", 0], ["surgical", "Cirúrgica", 0], ["respirator", "Respirador", 0], ["bandana", "Bandana", 0]],
  neck: [["none", "Nada", 0], ["tie", "Gravata", 0], ["bow", "Gravata-borboleta", 0], ["scarf", "Cachecol", 0], ["chain", "Corrente de ouro", 80], ["medal", "Medalha", 160]],
  badge: [["none", "Sem crachá", 0], ["lab", "Crachá do Lab", 0], ["star", "Crachá estrela", 50], ["gold", "Crachá dourado", 120], ["plat", "Crachá platina", 220]],
  back: [["none", "Nada", 0], ["pack", "Mochila", 0], ["cape", "Capa", 50], ["jet", "Jetpack", 90], ["tail", "Rabo felino", 45], ["wings", "Asas", 120], ["dragon", "Asas de dragão", 300]],
};

/* ---------- raridade: comum (gratis), incomum, raro, epico, lendario ---------- */
const RAR_NOMES = { comum: "Comum", incomum: "Incomum", raro: "Raro", epico: "Épico", lendario: "Lendário" };
const RAR_COR = { comum: "#8a93a6", incomum: "#4fd18b", raro: "#5bb8ff", epico: "#b18cff", lendario: "#ffb020" };
const RAR_ORDEM = ["comum", "incomum", "raro", "epico", "lendario"];
const RAR = {
  "hairStyle:mohawk": "incomum",
  "hat:straw": "incomum", "hat:ears": "incomum", "hat:antenna": "incomum", "hat:chef": "incomum", "hat:tophat": "raro", "hat:wizard": "raro", "hat:crown": "epico", "hat:halo": "epico", "hat:flame": "lendario",
  "glasses:monocle": "incomum", "glasses:heart": "incomum", "glasses:visor": "raro", "glasses:pixel": "raro",
  "neck:chain": "raro", "neck:medal": "epico",
  "badge:star": "incomum", "badge:gold": "raro", "badge:plat": "epico",
  "back:cape": "incomum", "back:tail": "incomum", "back:jet": "raro", "back:wings": "epico", "back:dragon": "lendario",
  "aura:amber": "incomum", "aura:cyan": "incomum", "aura:pink": "incomum", "aura:violet": "raro", "aura:rainbow": "lendario",
  "trail:filament": "incomum", "trail:sparks": "raro", "trail:hearts": "raro",
};
const rarDe = (key, id) => RAR[key + ":" + id] || "comum";
const SWATCH = {
  skin: ["#ffe0c8", "#f6cfae", "#e4a384", "#d08463", "#b8734f", "#9b5d3a", "#7a452a", "#5a3320", "#3d2218", "#9fd8b0", "#9db8f0", "#c7a6f0"],
  hair: ["#14100d", "#3b2a20", "#5a3a24", "#7a4a2a", "#b26d43", "#d9a35a", "#e8c870", "#f5e6a8", "#e0483c", "#ff8a3d", "#8b6bff", "#5bb8ff", "#3fb37f", "#ff7bb5", "#e9edf4", "#9aa1ad"],
  cloth: ["#5579c9", "#2f3b5c", "#14100d", "#3a3f4b", "#9aa1ad", "#e9edf4", "#e0483c", "#ff8a3d", "#ffd24a", "#3fb37f", "#2f8f6a", "#5bb8ff", "#8b6bff", "#ff7bb5", "#8a5a2d", "#a7886c"],
  shirt: ["#a7886c", "#e9edf4", "#3a3f4b", "#e0483c", "#ff8a3d", "#ffd24a", "#3fb37f", "#5bb8ff", "#5579c9", "#8b6bff", "#ff7bb5", "#14100d"],
  boots: ["#886142", "#14100d", "#3a3f4b", "#e9edf4", "#e0483c", "#ffd24a", "#3fb37f", "#5579c9"],
  accent: ["#e0483c", "#ff8a3d", "#ffd24a", "#3fb37f", "#5bb8ff", "#8b6bff", "#ff7bb5", "#e9edf4", "#3a3f4b", "#14100d"],
  lens: ["#6bd1ff", "#4fd18b", "#ffd24a", "#ff7bb5", "#e9edf4", "#14100d"],
};
const OUTFITS = [
  ["Macacão do Lab", { macacao: "#5579c9", shirt: "#a7886c", belt: "#5f4b41", boots: "#886142" }],
  ["Jaleco branco", { macacao: "#e9edf4", shirt: "#5bb8ff", belt: "#9aa1ad", boots: "#3a3f4b" }],
  ["Técnico laranja", { macacao: "#ff8a3d", shirt: "#3a3f4b", belt: "#14100d", boots: "#3a3f4b" }],
  ["Engenharia", { macacao: "#2f3b5c", shirt: "#e9edf4", belt: "#14100d", boots: "#14100d" }],
  ["Casual verde", { macacao: "#3fb37f", shirt: "#e9edf4", belt: "#5f4b41", boots: "#886142" }],
  ["Social", { macacao: "#3a3f4b", shirt: "#e9edf4", belt: "#14100d", boots: "#14100d" }],
  ["Roxo noturno", { macacao: "#8b6bff", shirt: "#14100d", belt: "#ffd24a", boots: "#14100d" }],
  ["Vermelho Forja", { macacao: "#e0483c", shirt: "#3a3f4b", belt: "#14100d", boots: "#14100d" }],
];
const LOOK0 = () => ({
  skin: "#d08463", hair: "#b26d43", hairStyle: "orig", beard: "none", beardColor: "", macacao: "#5579c9", shirt: "#a7886c", belt: "#5f4b41", boots: "#886142",
  hat: "none", hatColor: "#e0483c", glasses: "none", glassesColor: "#6bd1ff", mask: "none", maskColor: "#bfe6f5", neck: "none", neckColor: "#e0483c", badge: "none", back: "none", backColor: "#8a93a6",
  pet: "delivery", petColor: "#ffffff", petName: "Jarvis", nameColor: "#ffb020", aura: "none", trail: "none", title: "",
});

/* ---------- acessorios (coordenadas para o frame com topo da cabeca em y=5; lado esquerdo, o direito e espelhado) ---------- */
function drawAccessories(P, v, L, T) {
  const hairM = L.hair, hairD = darken(L.hair, 0.12), hairL = lighten(L.hair, 0.1);
  const bc = L.beardColor || L.hair, bcD = darken(bc, 0.1);
  const hat = L.hatColor, hatD = darken(hat, 0.14), hatL = lighten(hat, 0.12);
  const side = v === "s";
  /* --- cabelo --- */
  const hs = L.hairStyle;
  if (hs === "long") {
    if (v === "d") { P.group("b", { out: 1 }, (p) => p.r(9, 9, 22, 21, hairM)); P.group("f", { out: 1 }, (p) => { p.r(9, 11, 10, 20, hairM); p.r(21, 11, 22, 20, hairM); p.r(9, 12, 9, 18, hairD); p.r(22, 12, 22, 18, hairD); }); }
    if (v === "u") P.group("f", { out: 1 }, (p) => { p.r(9, 8, 22, 21, hairM); p.r(10, 9, 21, 12, hairL); p.r(13, 14, 14, 20, hairD); p.r(18, 13, 19, 20, hairD); });
    if (side) P.group("f", { out: 1 }, (p) => { p.r(16, 9, 22, 20, hairM); p.r(19, 12, 20, 19, hairD); });
  }
  if (hs === "pony") {
    if (v === "d") P.group("b", { out: 1 }, (p) => p.r(21, 9, 24, 15, hairM));
    if (v === "u") P.group("f", { out: 1 }, (p) => { p.r(14, 7, 17, 9, hairL); p.r(14, 10, 17, 20, hairM); p.r(15, 11, 15, 19, hairD); p.r(14, 10, 17, 10, hat === "x" ? hairD : "#e0483c"); });
    if (side) P.group("b", { out: 1 }, (p) => { p.r(21, 8, 25, 12, hairM); p.r(23, 13, 26, 19, hairM); p.r(24, 14, 24, 18, hairD); });
  }
  if (hs === "pigtails") {
    if (v === "d") P.group("b", { out: 1 }, (p) => { p.r(5, 9, 8, 18, hairM); p.r(23, 9, 26, 18, hairM); p.r(6, 10, 6, 17, hairD); p.r(25, 10, 25, 17, hairD); p.r(7, 8, 9, 9, "#ff7bb5"); p.r(22, 8, 24, 9, "#ff7bb5"); });
    if (v === "u") P.group("b", { out: 1 }, (p) => { p.r(5, 9, 8, 18, hairM); p.r(23, 9, 26, 18, hairM); });
    if (side) P.group("b", { out: 1 }, (p) => { p.r(19, 8, 24, 12, hairM); p.r(22, 13, 25, 19, hairM); p.r(23, 14, 23, 18, hairD); });
  }
  if (hs === "bun") P.group("f", { out: 1 }, (p) => { const x0 = side ? 14 : 13; p.r(x0 + 1, 1, x0 + 5, 1, hairM); p.r(x0, 2, x0 + 6, 5, hairM); p.r(x0 + 1, 2, x0 + 2, 3, hairL); p.r(x0 + 5, 4, x0 + 5, 5, hairD); });
  if (hs === "afro") P.group("b", { out: 1 }, (p) => { for (let y = 0; y <= 20; y++) { const dy = y - 9, w = Math.sqrt(Math.max(0, 121 - dy * dy)); const x0 = Math.round(15.5 - w), x1 = Math.round(15.5 + w); p.r(x0, y, x1, y, y < 7 ? hairL : hairM); } p.r(7, 12, 8, 17, hairD); p.r(23, 12, 24, 17, hairD); });
  if (hs === "mohawk") P.group("f", { out: 1 }, (p) => { if (v === "s") { p.r(12, 1, 21, 3, "#e0483c"); p.r(14, 4, 20, 5, "#e0483c"); p.r(13, 2, 18, 2, "#ff8a3d"); } else { p.r(14, 0, 17, 6, "#e0483c"); p.r(15, 1, 16, 5, "#ff8a3d"); } });
  /* --- barba --- */
  if (L.beard !== "none") {
    if (v === "d") P.group("f", { out: 0 }, (p) => {
      if (L.beard === "mustache") { p.r(13, 15, 18, 15, bc); p.r(12, 16, 13, 16, bc); p.r(18, 16, 19, 16, bc); }
      if (L.beard === "goatee") { p.r(13, 15, 18, 15, bc); p.r(14, 16, 17, 17, bc); p.r(15, 18, 16, 18, bcD); }
      if (L.beard === "full") { p.r(10, 12, 11, 16, bc); p.r(20, 12, 21, 16, bc); p.r(11, 15, 20, 18, bc); p.r(13, 15, 18, 15, bcD); p.r(12, 18, 19, 18, bcD); }
    });
    if (v === "u") { if (L.beard === "full") P.group("f", { out: 0 }, (p) => { p.r(9, 12, 9, 15, bc); p.r(22, 12, 22, 15, bc); }); }
    if (side) P.group("f", { out: 0 }, (p) => {
      if (L.beard === "mustache") p.r(9, 15, 12, 16, bc);
      if (L.beard === "goatee") { p.r(9, 15, 12, 15, bc); p.r(10, 16, 12, 18, bc); }
      if (L.beard === "full") { p.r(9, 15, 16, 18, bc); p.r(14, 12, 17, 14, bc); p.r(10, 18, 15, 19, bcD); }
    });
  }
  /* --- mascara --- */
  if (L.mask !== "none") {
    const mc = L.maskColor || "#bfe6f5", md = darken(mc, 0.14);
    if (L.mask === "bandana") {
      if (v === "d") P.group("f", { out: 1 }, (p) => { p.r(11, 14, 20, 17, mc); p.r(12, 17, 19, 18, mc); p.r(13, 18, 18, 19, md); p.r(11, 14, 20, 14, md); p.p(14, 16, md); p.p(17, 16, md); });
      if (v === "u") P.group("f", { out: 1 }, (p) => { p.r(9, 13, 22, 14, mc); p.r(21, 14, 23, 17, mc); p.r(22, 15, 22, 16, md); });
      if (side) P.group("f", { out: 1 }, (p) => { p.r(9, 14, 17, 18, mc); p.r(10, 18, 15, 19, md); p.r(17, 13, 22, 14, mc); });
    } else if (L.mask === "respirator") {
      if (v === "d") P.group("f", { out: 1 }, (p) => { p.r(11, 14, 20, 18, "#4b5366"); p.r(12, 15, 19, 17, "#6a7486"); p.r(10, 17, 12, 19, "#2b3141"); p.r(19, 17, 21, 19, "#2b3141"); p.r(13, 16, 18, 16, "#2b3141"); p.p(11, 18, "#ffb020"); p.p(20, 18, "#ffb020"); });
      if (v === "u") P.group("f", { out: 1 }, (p) => { p.r(9, 13, 22, 13, "#2b3141"); });
      if (side) P.group("f", { out: 1 }, (p) => { p.r(9, 14, 14, 18, "#4b5366"); p.r(8, 16, 11, 19, "#2b3141"); p.r(14, 13, 22, 13, "#2b3141"); p.p(10, 17, "#ffb020"); });
    } else {
      if (v === "d") P.group("f", { out: 1 }, (p) => { p.r(11, 14, 20, 18, mc); p.r(11, 14, 20, 14, md); p.r(12, 16, 19, 16, md); p.r(12, 18, 19, 18, md); p.r(10, 13, 10, 14, "#e9edf4"); p.r(21, 13, 21, 14, "#e9edf4"); });
      if (v === "u") P.group("f", { out: 0 }, (p) => { p.r(9, 13, 9, 14, "#e9edf4"); p.r(22, 13, 22, 14, "#e9edf4"); });
      if (side) P.group("f", { out: 1 }, (p) => { p.r(9, 14, 14, 18, mc); p.r(9, 16, 14, 16, md); p.r(14, 13, 18, 13, "#e9edf4"); });
    }
  }
  /* --- oculos --- */
  if (L.glasses !== "none") {
    const lc = L.glassesColor || "#6bd1ff", g = L.glasses;
    if (v === "d") P.group("f", { out: 0 }, (p) => {
      if (g === "safety") { p.r(11, 12, 20, 15, "#2b3141"); p.r(12, 13, 14, 14, lc, 0.75); p.r(17, 13, 19, 14, lc, 0.75); p.r(15, 13, 16, 13, "#2b3141"); p.r(10, 13, 10, 14, "#2b3141"); p.r(21, 13, 21, 14, "#2b3141"); p.p(12, 13, "#fff"); p.p(17, 13, "#fff"); }
      if (g === "round") { p.r(12, 12, 15, 15, "#2b3141"); p.r(16, 12, 19, 15, "#2b3141"); p.r(13, 13, 14, 14, lc, 0.45); p.r(17, 13, 18, 14, lc, 0.45); p.r(15, 13, 16, 13, "#2b3141"); p.p(13, 13, "#fff"); p.p(17, 13, "#fff"); }
      if (g === "shades") { p.r(11, 12, 20, 15, "#14100d"); p.r(15, 12, 16, 12, "#14100d"); p.r(12, 13, 14, 14, "#3a3f4b"); p.r(17, 13, 19, 14, "#3a3f4b"); p.p(12, 13, "#9aa1ad"); p.p(17, 13, "#9aa1ad"); }
      if (g === "visor") { p.r(10, 12, 21, 15, "#2b3141"); p.r(11, 13, 20, 14, lc); p.r(11, 13, 20, 13, lighten(lc, 0.15)); p.r(14, 12, 15, 12, "#14100d"); }
      if (g === "monocle") { p.r(17, 12, 20, 15, "#ffd24a"); p.r(18, 13, 19, 14, "#ffffff", 0.45); p.r(20, 15, 21, 20, "#ffd24a"); }
      if (g === "heart") { for (const x of [11, 17]) { p.r(x, 12, x + 3, 13, "#ff4d7d"); p.r(x + 1, 14, x + 2, 14, "#ff4d7d"); p.p(x + 1, 12, "#ffc2d4"); } p.r(15, 12, 16, 12, "#2b3141"); }
      if (g === "pixel") { p.r(10, 12, 21, 13, "#14100d"); p.r(11, 14, 14, 14, "#14100d"); p.r(17, 14, 20, 14, "#14100d"); p.r(11, 12, 13, 12, "#fff"); p.r(17, 12, 19, 12, "#fff"); }
    });
    if (v === "u") P.group("f", { out: 0 }, (p) => { if (g === "safety" || g === "visor" || g === "pixel") p.r(9, 13, 22, 13, "#2b3141"); if (g === "shades" || g === "round") { p.p(9, 12, "#14100d"); p.p(22, 12, "#14100d"); } });
    if (side) P.group("f", { out: 0 }, (p) => {
      if (g === "safety") { p.r(11, 12, 14, 15, "#2b3141"); p.r(11, 13, 13, 14, lc, 0.75); p.r(15, 13, 22, 13, "#2b3141"); }
      if (g === "round") { p.r(11, 12, 14, 15, "#2b3141"); p.r(12, 13, 13, 14, lc, 0.45); p.r(15, 12, 22, 12, "#2b3141"); }
      if (g === "shades") { p.r(11, 12, 14, 15, "#14100d"); p.r(12, 13, 13, 14, "#3a3f4b"); p.r(15, 12, 22, 12, "#14100d"); }
      if (g === "visor") { p.r(9, 12, 15, 15, "#2b3141"); p.r(9, 13, 14, 14, lc); p.r(15, 13, 22, 13, "#2b3141"); }
      if (g === "monocle") { p.r(11, 12, 14, 15, "#ffd24a"); p.r(12, 13, 13, 14, "#ffffff", 0.45); }
      if (g === "heart") { p.r(11, 12, 14, 13, "#ff4d7d"); p.r(12, 14, 13, 14, "#ff4d7d"); p.p(12, 12, "#ffc2d4"); p.r(15, 12, 22, 12, "#2b3141"); }
      if (g === "pixel") { p.r(10, 12, 22, 13, "#14100d"); p.r(11, 14, 14, 14, "#14100d"); p.r(11, 12, 13, 12, "#fff"); }
    });
  }
  /* --- pescoco --- */
  const nk = L.neckColor || "#e0483c", nkD = darken(nk, 0.14), nkL = lighten(nk, 0.1);
  if (L.neck === "tie") { if (v === "d") P.group("f", { out: 1 }, (p) => { p.r(15, 17, 16, 18, nk); p.r(15, 19, 16, 23, nk); p.r(15, 24, 16, 24, nkD); p.p(15, 20, nkL); }); if (side) P.group("f", { out: 1 }, (p) => { p.r(13, 17, 14, 18, nk); p.r(13, 19, 14, 22, nkD); }); }
  if (L.neck === "bow") { if (v === "d") P.group("f", { out: 1 }, (p) => { p.r(13, 17, 14, 19, nk); p.r(17, 17, 18, 19, nk); p.r(15, 18, 16, 18, nkD); p.p(13, 18, nkL); p.p(18, 18, nkL); }); if (side) P.group("f", { out: 1 }, (p) => { p.r(11, 17, 14, 19, nk); p.r(12, 18, 13, 18, nkD); }); }
  if (L.neck === "chain") { if (v === "d") P.group("f", { out: 1 }, (p) => { p.r(12, 18, 19, 18, "#ffd24a"); p.r(13, 19, 18, 19, "#ffd24a"); p.r(14, 20, 17, 20, "#ffd24a"); p.r(15, 21, 16, 23, "#ffd24a"); p.p(15, 21, "#fff6c0"); p.p(16, 23, "#c98f10"); }); if (side) P.group("f", { out: 1 }, (p) => { p.r(12, 18, 15, 19, "#ffd24a"); p.r(13, 20, 14, 22, "#ffd24a"); }); }
  if (L.neck === "medal") { if (v === "d") P.group("f", { out: 1 }, (p) => { p.r(13, 17, 14, 18, "#e0483c"); p.r(17, 17, 18, 18, "#e0483c"); p.r(14, 19, 17, 20, "#e0483c"); p.r(14, 21, 17, 25, "#ffd24a"); p.r(15, 22, 16, 24, "#fff6c0"); p.r(14, 25, 17, 25, "#c98f10"); }); if (side) P.group("f", { out: 1 }, (p) => { p.r(12, 17, 14, 20, "#e0483c"); p.r(12, 21, 15, 24, "#ffd24a"); p.r(13, 22, 14, 23, "#fff6c0"); }); }
  if (L.neck === "scarf") {
    if (v === "d") P.group("f", { out: 1 }, (p) => { p.r(10, 17, 21, 19, nk); p.r(10, 17, 21, 17, nkL); p.r(10, 19, 21, 19, nkD); p.r(17, 20, 20, 24, nk); p.r(17, 24, 20, 24, nkD); p.r(18, 21, 19, 22, nkL); });
    if (v === "u") P.group("f", { out: 1 }, (p) => { p.r(10, 17, 21, 19, nk); p.r(10, 17, 21, 17, nkL); p.r(10, 19, 21, 19, nkD); });
    if (side) P.group("f", { out: 1 }, (p) => { p.r(10, 17, 20, 19, nk); p.r(10, 17, 20, 17, nkL); p.r(10, 19, 20, 19, nkD); p.r(18, 20, 21, 25, nk); p.r(18, 25, 21, 25, nkD); });
  }
  /* --- cracha --- */
  if (L.badge !== "none") {
    const BC = { gold: ["#ffd24a", "#c98f10"], star: ["#ffe9a8", "#e0483c"], plat: ["#e6f8ff", "#5bf0ff"] }[L.badge] || ["#f4f1e4", "#5bb8ff"], cardC = BC[0], cardD = BC[1];
    if (v === "d") P.group("f", { out: 1 }, (p) => { p.r(18, 17, 18, 19, "#9aa1ad"); p.r(17, 20, 17, 21, "#9aa1ad"); p.r(16, 22, 20, 26, cardC); p.r(16, 23, 20, 23, cardD); p.p(18, 25, cardD); });
    if (side) P.group("f", { out: 1 }, (p) => { p.r(13, 21, 15, 25, cardC); p.r(13, 22, 15, 22, cardD); });
  }
  /* --- costas --- */
  const bk = L.backColor || "#8a93a6", bkD = darken(bk, 0.16), bkL = lighten(bk, 0.12);
  if (L.back === "pack") {
    if (v === "d") P.group("b", { out: 1 }, (p) => { p.r(7, 17, 9, 26, bk); p.r(22, 17, 24, 26, bk); p.r(8, 18, 8, 25, bkL); p.r(23, 18, 23, 25, bkD); });
    if (v === "u") P.group("f", { out: 1 }, (p) => { p.r(10, 17, 21, 27, bk); p.r(10, 17, 21, 18, bkL); p.r(10, 26, 21, 27, bkD); p.r(12, 21, 19, 24, bkD); p.r(13, 22, 18, 23, bk); p.r(15, 22, 16, 23, "#ffd24a"); p.r(10, 17, 10, 27, bkD); p.r(21, 17, 21, 27, bkD); });
    if (side) P.group("b", { out: 1 }, (p) => { p.r(19, 17, 24, 27, bk); p.r(20, 18, 23, 19, bkL); p.r(19, 26, 24, 27, bkD); p.r(21, 21, 23, 24, bkD); });
  }
  if (L.back === "cape") {
    if (v === "d") { P.group("b", { out: 1 }, (p) => { p.r(7, 18, 24, 29, bk); p.r(6, 22, 25, 29, bk); p.r(8, 19, 9, 28, bkL); p.r(22, 19, 23, 28, bkD); }); P.group("f", { out: 1 }, (p) => { p.r(9, 17, 22, 18, bkD); p.r(14, 17, 17, 18, "#ffd24a"); }); }
    if (v === "u") P.group("f", { out: 1 }, (p) => { p.r(8, 17, 23, 30, bk); p.r(7, 24, 24, 30, bk); p.r(9, 18, 12, 29, bkL); p.r(19, 19, 22, 29, bkD); p.r(15, 19, 16, 29, bkD); p.r(8, 17, 23, 18, bkD); });
    if (side) P.group("b", { out: 1 }, (p) => { p.r(17, 17, 25, 30, bk); p.r(18, 18, 20, 29, bkL); p.r(23, 20, 24, 30, bkD); });
  }
  if (L.back === "jet") {
    const fl = (p, x) => { p.r(x, 26, x + 2, 27, "#ff8a3d"); p.r(x + 1, 26, x + 1, 28, "#ffd24a"); };
    if (v === "d") P.group("b", { out: 1 }, (p) => { p.r(8, 17, 10, 25, bk); p.r(21, 17, 23, 25, bk); p.r(9, 18, 9, 24, bkL); p.r(22, 18, 22, 24, bkD); p.r(8, 25, 10, 25, "#ffd24a"); p.r(21, 25, 23, 25, "#ffd24a"); });
    if (v === "u") P.group("f", { out: 1 }, (p) => { p.r(10, 16, 14, 26, bk); p.r(17, 16, 21, 26, bk); p.r(10, 16, 14, 17, bkL); p.r(17, 16, 21, 17, bkL); p.r(13, 17, 14, 26, bkD); p.r(20, 17, 21, 26, bkD); p.r(10, 24, 14, 24, "#ffd24a"); p.r(17, 24, 21, 24, "#ffd24a"); p.r(15, 19, 16, 19, bkD); fl(p, 11); fl(p, 18); });
    if (side) P.group("b", { out: 1 }, (p) => { p.r(19, 16, 24, 26, bk); p.r(20, 17, 22, 18, bkL); p.r(23, 17, 24, 26, bkD); p.r(19, 24, 24, 24, "#ffd24a"); fl(p, 20); });
  }
  if (L.back === "tail") {
    if (v === "d") P.group("b", { out: 1 }, (p) => { p.r(21, 25, 26, 27, bk); p.r(25, 21, 27, 25, bk); p.r(26, 19, 27, 21, bkL); });
    if (v === "u") P.group("f", { out: 1 }, (p) => { p.r(14, 26, 18, 28, bk); p.r(17, 22, 19, 26, bk); p.r(18, 20, 19, 22, bkL); });
    if (side) P.group("b", { out: 1 }, (p) => { p.r(19, 25, 25, 27, bk); p.r(24, 20, 26, 25, bk); p.r(25, 19, 26, 20, bkL); });
  }
  if (L.back === "wings" || L.back === "dragon") {
    const dr = L.back === "dragon", wc = dr ? "#e0483c" : (L.backColor || "#e9edf4"), wd = dr ? "#7a1f2b" : darken(wc, 0.1);
    const wing = (p, x0, dir) => { for (let i = 0; i < 9; i++) { const x = x0 + dir * i, top = 10 + (i > 4 ? (i - 4) : 0) - (i < 3 ? 2 - i : 0), bot = 20 + Math.min(i, 4) * 1; p.r(Math.min(x, x), top, x, bot, i % 2 ? wc : wd); } };
    if (v === "d") P.group("b", { out: 1 }, (p) => { wing(p, 9, -1); wing(p, 22, 1); });
    if (v === "u") P.group("f", { out: 1 }, (p) => { wing(p, 9, -1); wing(p, 22, 1); p.r(10, 17, 21, 24, wc, 0); });
    if (side) P.group("b", { out: 1 }, (p) => { for (let i = 0; i < 8; i++) p.r(18 + i, 12 + (i > 3 ? i - 3 : 0), 18 + i, 22 + Math.min(i, 4), i % 2 ? wc : wd); });
  }
  /* --- chapeus (por cima de tudo) --- */
  const h = L.hat;
  if (h === "cap") P.group("f", { out: 1 }, (p) => {
    if (v === "d") { p.r(13, 5, 18, 5, hat); p.r(11, 6, 20, 6, hat); p.r(10, 7, 21, 9, hat); p.r(12, 6, 14, 7, hatL); p.r(10, 9, 21, 9, hatD); p.r(11, 10, 20, 11, hatD); p.r(11, 10, 20, 10, hat); p.r(14, 7, 17, 8, "#fff", 0.9); }
    if (v === "u") { p.r(13, 5, 18, 5, hat); p.r(11, 6, 20, 6, hat); p.r(10, 7, 21, 10, hat); p.r(12, 6, 14, 7, hatL); p.r(10, 10, 21, 10, hatD); p.r(14, 10, 17, 10, "#14100d"); }
    if (v === "s") { p.r(13, 5, 18, 5, hat); p.r(11, 6, 20, 6, hat); p.r(10, 7, 22, 9, hat); p.r(12, 6, 14, 7, hatL); p.r(10, 9, 22, 9, hatD); p.r(5, 9, 12, 10, hatD); p.r(5, 9, 11, 9, hat); p.r(18, 7, 21, 8, hat); } });
  if (h === "hard") P.group("f", { out: 1 }, (p) => { const c = "#ffd24a"; const d = darken(c, 0.14), l = lighten(c, 0.1); p.r(12, 3, 19, 3, c); p.r(10, 4, 21, 5, c); p.r(9, 6, 22, 9, c); p.r(7, 10, 24, 10, d); p.r(14, 3, 17, 9, l); p.r(15, 3, 16, 9, c); p.r(12, 5, 13, 6, "#fff", 0.55); if (v === "s") { p.r(4, 10, 12, 10, d); p.r(7, 9, 20, 9, c); } });
  if (h === "beanie") P.group("f", { out: 1 }, (p) => { p.r(11, 3, 20, 3, hat); p.r(9, 4, 22, 8, hat); p.r(9, 9, 22, 10, hatD); for (let x = 10; x <= 21; x += 2) p.r(x, 9, x, 10, hat); for (let x = 11; x <= 21; x += 2) p.r(x, 5, x, 8, hatD); p.r(13, 0, 18, 2, hatL); p.r(14, 1, 17, 1, "#fff", 0.7); });
  if (h === "visor") P.group("f", { out: 1 }, (p) => { if (v === "d") { p.r(9, 8, 22, 9, hat); p.r(9, 8, 22, 8, hatL); p.r(10, 10, 21, 11, hatD); p.r(10, 10, 21, 10, hat); } if (v === "u") { p.r(9, 8, 22, 9, hat); p.r(9, 8, 22, 8, hatL); } if (v === "s") { p.r(9, 8, 22, 9, hat); p.r(4, 9, 12, 10, hatD); p.r(4, 9, 11, 9, hat); } });
  if (h === "headset") P.group("f", { out: 1 }, (p) => {
    const c = hat; if (v === "d") { p.r(9, 5, 22, 5, "#2b3141"); p.r(8, 6, 9, 10, "#2b3141"); p.r(22, 6, 23, 10, "#2b3141"); p.r(6, 11, 9, 15, c); p.r(22, 11, 25, 15, c); p.r(7, 12, 8, 14, lighten(c, 0.12)); p.r(23, 12, 24, 14, hatD); p.r(8, 16, 10, 17, "#2b3141"); p.r(11, 17, 13, 17, "#2b3141"); p.p(13, 18, "#ff6b5b"); }
    if (v === "u") { p.r(9, 5, 22, 5, "#2b3141"); p.r(8, 6, 9, 10, "#2b3141"); p.r(22, 6, 23, 10, "#2b3141"); p.r(6, 11, 9, 15, c); p.r(22, 11, 25, 15, c); p.r(7, 12, 8, 14, lighten(c, 0.12)); p.r(23, 12, 24, 14, hatD); }
    if (v === "s") { p.r(10, 5, 21, 5, "#2b3141"); p.r(9, 6, 10, 9, "#2b3141"); p.r(12, 10, 17, 16, c); p.r(13, 11, 16, 15, lighten(c, 0.12)); p.r(14, 12, 15, 14, hatD); p.r(9, 15, 12, 17, "#2b3141"); p.p(9, 18, "#ff6b5b"); } });
  if (h === "straw") P.group("f", { out: 1 }, (p) => { const c = "#e8c870", d = darken(c, 0.14); p.r(11, 3, 20, 3, c); p.r(10, 4, 21, 8, c); p.r(10, 8, 21, 8, "#e0483c"); p.r(3, 9, 28, 10, c); p.r(5, 11, 26, 11, d); for (let x = 5; x <= 26; x += 3) p.p(x, 10, d); p.r(12, 4, 14, 6, lighten(c, 0.1)); });
  if (h === "ears") P.group("f", { out: 1 }, (p) => { const c = hat, d = lighten(c, 0.12); p.r(9, 2, 12, 6, c); p.r(10, 3, 11, 5, "#ff9fb8"); p.r(19, 2, 22, 6, c); p.r(20, 3, 21, 5, "#ff9fb8"); p.r(9, 6, 22, 7, hatD); p.r(11, 6, 20, 6, c); void d; });
  if (h === "antenna") P.group("f", { out: 1 }, (p) => { p.r(15, 0, 16, 5, "#9aa1ad"); p.r(14, -2, 17, 0, hat); p.r(15, -2, 15, -2, lighten(hat, 0.2)); p.r(12, 5, 19, 5, "#4b5366"); });
  if (h === "chef") P.group("f", { out: 1 }, (p) => { p.r(10, 1, 21, 4, "#fff"); p.r(9, 2, 22, 3, "#fff"); p.r(12, 0, 19, 1, "#fff"); p.r(10, 5, 21, 8, "#f4f1e4"); p.r(10, 8, 21, 8, "#d7dce6"); p.r(13, 2, 14, 3, "#e3e8f1"); p.r(18, 2, 19, 3, "#e3e8f1"); });
  if (h === "tophat") P.group("f", { out: 1 }, (p) => { p.r(8, 8, 23, 9, "#14100d"); p.r(11, 0, 20, 7, "#1d2230"); p.r(11, 6, 20, 7, hat); p.r(12, 1, 12, 5, "#3a3f4b"); p.r(8, 9, 23, 9, "#0b0907"); });
  if (h === "wizard") P.group("f", { out: 1 }, (p) => { p.r(7, 8, 24, 9, hat); p.r(7, 9, 24, 9, hatD); p.r(10, 5, 21, 7, hat); p.r(12, 2, 19, 4, hat); p.r(14, 0, 17, 1, hat); p.r(10, 7, 21, 7, "#ffd24a"); p.p(15, 4, "#ffd24a"); p.p(18, 6, "#fff6c0"); p.p(12, 3, "#fff6c0"); p.r(12, 5, 13, 6, hatL); });
  if (h === "halo") P.group("f", { out: 1 }, (p) => { p.r(11, 0, 20, 0, "#fff6c0"); p.r(10, 1, 10, 2, "#ffe97a"); p.r(21, 1, 21, 2, "#ffe97a"); p.r(11, 3, 20, 3, "#c98f10"); p.r(12, 1, 19, 1, "#ffe97a"); p.r(12, 2, 19, 2, "#ffe97a", 0.25); });
  if (h === "flame") P.group("f", { out: 1 }, (p) => { p.r(10, 5, 21, 7, "#e0483c"); p.r(11, 3, 20, 5, "#ff8a3d"); p.r(12, 1, 19, 3, "#ffb020"); p.r(14, 0, 17, 2, "#ffd24a"); p.r(15, 0, 16, 1, "#fff6c0"); p.r(10, 3, 10, 5, "#e0483c"); p.r(21, 2, 21, 5, "#e0483c"); p.r(13, 5, 14, 6, "#ffd24a"); p.r(17, 5, 18, 6, "#ffd24a"); });
  if (h === "crown") P.group("f", { out: 1 }, (p) => { const c = "#ffd24a", d = "#c98f10"; p.r(10, 4, 21, 7, c); p.r(10, 1, 11, 3, c); p.r(14, 0, 17, 3, c); p.r(20, 1, 21, 3, c); p.r(10, 7, 21, 7, d); p.p(15, 5, "#e0483c"); p.p(11, 5, "#5bb8ff"); p.p(20, 5, "#3fb37f"); p.r(15, 1, 16, 1, "#fff6c0"); });
}

/* ---------- composicao de uma folha (128x32) ---------- */
function recolorFrame(src, f, L) {
  const out = mk(), id = out.x.createImageData(FR, FR);
  const shaved = L.hairStyle === "bald" || L.hairStyle === "mohawk";
  const map = {};
  for (const [role, d] of Object.entries(PAL)) {
    const base = role === "mac" ? L.macacao : role === "hair" ? L.hair : role === "skin" ? L.skin : role === "shirt" ? L.shirt : role === "belt" ? L.belt : L.boots;
    for (const c of d.all) map[c] = tone(role, c, base);
  }
  if (shaved) { map[PAL.hair.all[0]] = map[PAL.skin.mid]; map[PAL.hair.all[1]] = map[PAL.skin.mid]; map[PAL.hair.all[2]] = map[PAL.skin.all[2]]; }
  const cache = {};
  for (let y = 0; y < FR; y++) for (let x = 0; x < FR; x++) {
    const i = (y * 128 + f * FR + x) * 4, o = (y * FR + x) * 4, a = src.data[i + 3]; if (!a) continue;
    const key = ((src.data[i] << 16) | (src.data[i + 1] << 8) | src.data[i + 2]).toString(16).padStart(6, "0");
    let col = cache[key]; if (col === undefined) { col = map[key] ? hex2(map[key]) : null; cache[key] = col || 0; col = cache[key]; }
    if (col) { id.data[o] = col[0]; id.data[o + 1] = col[1]; id.data[o + 2] = col[2]; } else { id.data[o] = src.data[i]; id.data[o + 1] = src.data[i + 1]; id.data[o + 2] = src.data[i + 2]; }
    id.data[o + 3] = a;
  }
  out.x.putImageData(id, 0, 0); return out;
}
/* desenha a folha (anim "idle"|"run", dir "d|u|l|r") dentro de um canvas 128x32 */
function drawSheet(canvas, look, anim, dir) {
  const L = Object.assign(LOOK0(), look || {});
  const src = SRC[anim + "_" + dir]; if (!src) return canvas;
  const x = canvas.getContext("2d"); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 128, 32);
  const v = dir === "d" ? "d" : dir === "u" ? "u" : "s", flip = dir === "r";
  for (let f = 0; f < 4; f++) {
    const body = recolorFrame(src, f, L);
    let T = 5; { const d = src.data; outer: for (let y = 0; y < FR; y++) for (let xx = 0; xx < FR; xx++) if (d[(y * 128 + f * FR + xx) * 4 + 3] > 0) { T = y; break outer; } }
    const P = new Pen(T - 5, flip); drawAccessories(P, v, L, T);
    x.drawImage(P.back.c, f * FR, 0); x.drawImage(body.c, f * FR, 0); x.drawImage(P.front.c, f * FR, 0);
  }
  return canvas;
}
/* conveniencia: um frame solto (para miniaturas de opcoes) */
function frameCanvas(look, anim = "idle", dir = "d", f = 0) { const s = document.createElement("canvas"); s.width = 128; s.height = 32; drawSheet(s, look, anim, dir); const c = document.createElement("canvas"); c.width = FR; c.height = FR; c.getContext("2d").drawImage(s, f * FR, 0, FR, FR, 0, 0, FR, FR); return c; }

window.LQSprites = { RAR, RAR_NOMES, RAR_COR, RAR_ORDEM, rarDe, init, drawSheet, frameCanvas, LOOK0, CAT, SWATCH, OUTFITS, shade, lighten, darken, hex2, FR, DIRS };
})();
