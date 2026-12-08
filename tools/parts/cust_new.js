/* ======================================================================= guarda-roupa (personalização do boneco) */
const CAT = LQSprites.CAT, SWT = LQSprites.SWATCH;
const AURAS = [["none", "Nenhuma", 0], ["amber", "Âmbar", 40], ["cyan", "Ciano", 40], ["pink", "Rosa", 40], ["violet", "Violeta", 60], ["rainbow", "Arco-íris", 150]];
const TRILHAS = [["none", "Nenhum", 0], ["dust", "Poeira", 0], ["prints", "Pegadas", 0], ["filament", "Filamento 3D", 30], ["sparks", "Faíscas", 60], ["hearts", "Corações", 80]];
const TITULOS = [["", "Sem título", null], ["Operador", "Operador", null], ["Fatiador", "Fatiador", "fat"], ["Mão na massa", "Mão na massa", "mont"], ["Entregador", "Entregador", "ent"], ["Caçador de spaghetti", "Caçador de spaghetti", "spag"], ["Campeão", "Campeão da temporada", "camp"], ["Pesquisador", "Pesquisador", "proto"], ["Gentil", "Gentil", "obg"], ["Mestre de ouro", "Mestre de ouro", "ouro"], ["Amigo dos bichos", "Amigo dos bichos", "bicho"]];
const LOOKS = [
  ["Operadora de Forjas", { skin: "#e4a384", hair: "#3b2a20", hairStyle: "pony", macacao: "#e0483c", shirt: "#e9edf4", belt: "#14100d", boots: "#14100d", hat: "cap", hatColor: "#14100d", glasses: "safety", badge: "lab" }],
  ["Engenheiro", { skin: "#b8734f", hair: "#14100d", hairStyle: "orig", beard: "goatee", macacao: "#2f3b5c", shirt: "#e9edf4", belt: "#14100d", boots: "#14100d", glasses: "round", neck: "tie", neckColor: "#5bb8ff", badge: "lab" }],
  ["Fatiadora cor-de-rosa", { skin: "#f6cfae", hair: "#ff7bb5", hairStyle: "pigtails", macacao: "#8b6bff", shirt: "#14100d", hat: "headset", hatColor: "#ff7bb5", glasses: "round", glassesColor: "#ff7bb5" }],
  ["Técnico de Manutenção", { skin: "#9b5d3a", hair: "#3b2a20", hairStyle: "bald", beard: "full", macacao: "#ff8a3d", shirt: "#3a3f4b", belt: "#14100d", boots: "#3a3f4b", hat: "hard", glasses: "safety", back: "pack", backColor: "#3a3f4b" }],
  ["Gerente de Lab", { skin: "#d08463", hair: "#9aa1ad", hairStyle: "orig", macacao: "#3a3f4b", shirt: "#e9edf4", belt: "#14100d", boots: "#14100d", glasses: "round", neck: "tie", neckColor: "#e0483c", badge: "lab" }],
  ["Cientista de jaleco", { skin: "#ffe0c8", hair: "#e8c870", hairStyle: "long", macacao: "#e9edf4", shirt: "#5bb8ff", belt: "#9aa1ad", boots: "#3a3f4b", glasses: "safety", mask: "surgical", badge: "lab" }],
  ["Entregador MEGA", { skin: "#7a452a", hair: "#14100d", hairStyle: "afro", macacao: "#3fb37f", shirt: "#ffd24a", belt: "#14100d", boots: "#14100d", hat: "cap", hatColor: "#3fb37f", back: "pack", backColor: "#ffd24a", neck: "scarf", neckColor: "#ffd24a" }],
  ["Cozinheira do café", { skin: "#f6cfae", hair: "#5a3a24", hairStyle: "bun", macacao: "#e9edf4", shirt: "#ff8a3d", belt: "#e0483c", boots: "#886142", neck: "scarf", neckColor: "#e0483c" }],
];
const _cth = new Map();
function thumb(key, id, extra) {
  const L = Object.assign({}, S.look, { [key]: id }, extra || {}), k = JSON.stringify([key, id, L.skin, L.hair, L.hairStyle, L.beard, L.beardColor, L.macacao, L.shirt, L.hat, L.hatColor, L.glasses, L.glassesColor, L.mask, L.maskColor, L.neck, L.neckColor, L.badge, L.back, L.backColor]);
  if (_cth.has(k)) return _cth.get(k);
  const head = ["hairStyle", "beard", "hat", "glasses", "mask"].includes(key), src = LQSprites.frameCanvas(L, "idle", key === "back" ? "u" : "d", 0), c = document.createElement("canvas"); c.width = 64; c.height = 64; const x = c.getContext("2d"); x.imageSmoothingEnabled = false;
  if (head) x.drawImage(src, 3, 0, 26, 26, 0, 0, 64, 64); else x.drawImage(src, 0, 0, 32, 32, 0, 0, 64, 64);
  const u = c.toDataURL(); _cth.set(k, u); return u;
}
const _imgs = {}; function imgOf(uri) { if (!_imgs[uri]) { const i = new Image(); i.src = uri; _imgs[uri] = i; } return _imgs[uri]; }
const petUri = (id) => { const A = window.LQ_ASSETS; return PETS[id].tp === "drone" ? A.drone[id + "_2"] : PETS[id].tp === "cat" ? A.urban.cat : A.farm.cow; };
const rar = (key, id) => LQSprites.rarDe(key, id);
const owned = (key, id, p) => !p || S.tem.includes(key + ":" + id);
let cTab = "looks", cDir = "d", cSpin = false, cWalk = true, cRaf = 0, cSheets = null, cDirty = true;
const TABS = [["looks", "Looks"], ["corpo", "Corpo e cabelo"], ["roupa", "Roupas"], ["cabeca", "Cabeça e rosto"], ["costas", "Costas"], ["pet", "Companheiro"], ["estilo", "Estilo"]];

function sw(key, list, extra = "") {
  const cur = S.look[key] || "";
  return `<div class="sw-row">${list.map((c) => `<button class="swb${c.toLowerCase() === cur.toLowerCase() ? " on" : ""}" data-set="${key}" data-v="${c}" style="background:${c}" aria-label="${c}"></button>`).join("")}<label class="swb cst" title="Cor personalizada"><span>+</span><input type="color" data-color="${key}" value="${/^#[0-9a-f]{6}$/i.test(cur) ? cur : "#888888"}"></label>${extra}</div>`;
}
function opts(key, list, tf) {
  return `<div class="opts">${list.map(([id, nome, p]) => { const on = S.look[key] === id, ok = owned(key, id, p); return `<button class="opt r-${rar(key, id)}${on ? " on" : ""}${ok ? "" : " lock"}" data-opt="${key}" data-v="${id}" data-p="${p}" title="${esc(nome)} · ${LQSprites.RAR_NOMES[rar(key, id)]}"><img alt="" src="${tf ? tf(id) : thumb(key, id)}"><span>${esc(nome)}</span>${rar(key, id) !== "comum" ? `<b class="rt">${LQSprites.RAR_NOMES[rar(key, id)]}</b>` : ""}${p && !ok ? `<em>${p} LC</em>` : ""}</button>`; }).join("")}</div>`;
}
function sec(t, html) { return `<section class="csec"><h4>${t}</h4>${html}</section>`; }
function paneHtml() {
  const L = S.look;
  if (cTab === "looks") return sec("Looks prontos", `<div class="opts big">${LOOKS.map(([n], i) => `<button class="opt" data-look="${i}"><img alt="" src="${thumb("hat", LOOKS[i][1].hat || "none", Object.assign({}, LQSprites.LOOK0(), LOOKS[i][1]))}" style="image-rendering:pixelated"><span>${esc(n)}</span></button>`).join("")}</div><p class="dica">Escolha um ponto de partida e ajuste cada detalhe nas outras abas. Itens pagos (com preço em LC) ficam de fora dos looks prontos.</p>`)
    + sec("Sorte", `<button class="btn" data-act="rand">Sortear visual</button> <button class="btn sec" data-act="reset">Voltar ao original</button>`);
  if (cTab === "corpo") return sec("Tom de pele", sw("skin", SWT.skin)) + sec("Estilo de cabelo", opts("hairStyle", CAT.hairStyle)) + sec("Cor do cabelo", sw("hair", SWT.hair)) + sec("Barba e bigode", opts("beard", CAT.beard)) + (L.beard !== "none" ? sec("Cor da barba", sw("beardColor", SWT.hair, `<button class="swb txt${!L.beardColor ? " on" : ""}" data-set="beardColor" data-v="">= cabelo</button>`)) : "");
  if (cTab === "roupa") return sec("Conjuntos", `<div class="chips">${LQSprites.OUTFITS.map(([n, o], i) => `<button class="chip${["macacao", "shirt", "belt", "boots"].every((k) => L[k].toLowerCase() === o[k].toLowerCase()) ? " on" : ""}" data-outfit="${i}"><span class="mini" style="background:${o.macacao}"></span><span class="mini" style="background:${o.shirt}"></span>${esc(n)}</button>`).join("")}</div>`)
    + sec("Macacão / jaleco", sw("macacao", SWT.cloth)) + sec("Camisa e mangas", sw("shirt", SWT.shirt)) + sec("Cinto", sw("belt", SWT.boots)) + sec("Botas", sw("boots", SWT.boots))
    + sec("Pescoço", opts("neck", CAT.neck)) + (L.neck !== "none" ? sec("Cor do pescoço", sw("neckColor", SWT.accent)) : "") + sec("Crachá", opts("badge", CAT.badge));
  if (cTab === "cabeca") return sec("Chapéu", opts("hat", CAT.hat)) + (L.hat !== "none" ? sec("Cor do chapéu", sw("hatColor", SWT.accent)) : "") + sec("Óculos", opts("glasses", CAT.glasses)) + (L.glasses !== "none" ? sec("Cor das lentes", sw("glassesColor", SWT.lens)) : "") + sec("Máscara", opts("mask", CAT.mask)) + (L.mask !== "none" ? sec("Cor da máscara", sw("maskColor", ["#bfe6f5", "#e9edf4", "#3a3f4b", "#e0483c", "#3fb37f", "#ffd24a", "#8b6bff", "#ff7bb5"])) : "");
  if (cTab === "costas") return sec("Itens nas costas", opts("back", CAT.back)) + (L.back !== "none" ? sec("Cor do item", sw("backColor", ["#8a93a6", "#3a3f4b", "#e9edf4", "#e0483c", "#ff8a3d", "#ffd24a", "#3fb37f", "#5bb8ff", "#8b6bff", "#ff7bb5", "#14100d"])) : "");
  if (cTab === "pet") return sec("Escolha o companheiro", `<div class="opts big">${Object.entries(PETS).map(([id, p]) => { const ok = owned("pet", id, p.p); return `<button class="opt${L.pet === id ? " on" : ""}${ok ? "" : " lock"}" data-opt="pet" data-v="${id}" data-p="${p.p}"><img alt="" class="pi" src="${petUri(id)}"><span>${esc(p.n)}</span>${p.p && !ok ? `<em>${p.p} LC</em>` : ""}</button>`; }).join("")}</div>`)
    + sec("Cor do companheiro", sw("petColor", ["#ffffff", "#ffb020", "#ff7bb5", "#5bf0ff", "#4fd18b", "#b18cff", "#e0483c", "#8a93a6", "#ffd24a"])) + sec("Nome", `<input class="nome" data-text="petName" maxlength="12" value="${esc(L.petName || "")}" placeholder="Jarvis">`);
  if (cTab === "estilo") return sec("Cor do nome", sw("nameColor", ["#ffb020", "#ffffff", "#5bb8ff", "#4fd18b", "#ff7bb5", "#b18cff", "#ff6b5b", "#ffd24a"])) + sec("Título (aparece abaixo do nome)", `<div class="chips">${TITULOS.map(([v, n, c]) => { const ok = !c || S.conq[c]; return `<button class="chip${L.title === v ? " on" : ""}${ok ? "" : " lock"}" data-title="${esc(v)}" data-need="${c || ""}">${esc(n)}${ok ? "" : " 🔒"}</button>`; }).join("")}</div><p class="dica">Alguns títulos se desbloqueiam com conquistas.</p>`)
    + sec("Aura", opts("aura", AURAS, (id) => `data:image/svg+xml,${encodeURIComponent(auraSvg(id))}`)) + sec("Rastro ao andar", opts("trail", TRILHAS, (id) => `data:image/svg+xml,${encodeURIComponent(trailSvg(id))}`));
  return "";
}
const AC = { none: "#3a4358", amber: "#ffb020", cyan: "#5bf0ff", pink: "#ff7bb5", violet: "#b18cff", rainbow: "url(#g)" };
const auraSvg = (id) => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><defs><linearGradient id="g"><stop offset="0" stop-color="#ff6b5b"/><stop offset=".5" stop-color="#ffd24a"/><stop offset="1" stop-color="#5bb8ff"/></linearGradient></defs><ellipse cx="32" cy="42" rx="24" ry="9" fill="${AC[id]}" opacity="${id === "none" ? 0.4 : 0.55}"/><rect x="26" y="14" width="12" height="26" fill="#a7886c" stroke="#212647" stroke-width="2"/></svg>`;
const trailSvg = (id) => { const d = { none: "", dust: '<circle cx="14" cy="44" r="5" fill="#d7cdb8" opacity=".8"/><circle cx="26" cy="40" r="4" fill="#d7cdb8" opacity=".6"/><circle cx="38" cy="44" r="3" fill="#d7cdb8" opacity=".4"/>', prints: '<ellipse cx="14" cy="44" rx="5" ry="3" fill="#8a93a6"/><ellipse cx="30" cy="38" rx="5" ry="3" fill="#8a93a6" opacity=".7"/><ellipse cx="46" cy="44" rx="5" ry="3" fill="#8a93a6" opacity=".5"/>', filament: '<rect x="8" y="40" width="14" height="3" fill="#e0483c"/><rect x="24" y="34" width="14" height="3" fill="#3a8bff"/><rect x="38" y="44" width="14" height="3" fill="#4fd18b"/>', sparks: '<rect x="10" y="38" width="4" height="4" fill="#ffd24a"/><rect x="26" y="32" width="4" height="4" fill="#ff8a3d"/><rect x="40" y="42" width="4" height="4" fill="#fff"/>', hearts: '<text x="8" y="44" font-size="18" fill="#ff7bb5">♥</text><text x="30" y="34" font-size="14" fill="#ff7bb5" opacity=".7">♥</text>' }; return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64">${d[id]}${id === "none" ? '<path d="M18 18 L46 46 M46 18 L18 46" stroke="#5a6579" stroke-width="3"/>' : ""}</svg>`; };

/* ---------- preview animado ---------- */
function renderSheets() {
  cSheets = {}; for (const a of ["idle", "run"]) for (const d of ["d", "u", "l", "r"]) { const c = document.createElement("canvas"); c.width = 128; c.height = 32; LQSprites.drawSheet(c, S.look, a, d); cSheets[a + "_" + d] = c; }
  cDirty = false;
}
const _ord = ["d", "l", "u", "r"];
function loopPrev(t) {
  if (!$("#cust") || $("#cust").hidden) { cRaf = 0; return; }
  if (cDirty || !cSheets) renderSheets();
  if (cSpin) cDir = _ord[Math.floor(t / 900) % 4];
  const cv = $("#c-cv"), g = cv.getContext("2d"), W2 = cv.width, H2 = cv.height; g.imageSmoothingEnabled = false; g.clearRect(0, 0, W2, H2);
  const gr = g.createRadialGradient(W2 / 2, H2 * 0.62, 10, W2 / 2, H2 * 0.62, 120); gr.addColorStop(0, "#2a3550"); gr.addColorStop(1, "#141a26"); g.fillStyle = gr; g.fillRect(0, 0, W2, H2);
  const L = S.look, cx = W2 / 2, base = H2 - 54, sc = 5;
  g.fillStyle = "rgba(255,255,255,.04)"; for (let i = 0; i < 6; i++) g.fillRect(0, base + 8 + i * 12, W2, 1);
  if (L.aura && L.aura !== "none") { const col = { amber: "255,176,32", cyan: "91,240,255", pink: "255,123,181", violet: "177,140,255", rainbow: `${Math.round(128 + 127 * Math.sin(t / 500))},${Math.round(128 + 127 * Math.sin(t / 500 + 2))},${Math.round(128 + 127 * Math.sin(t / 500 + 4))}` }[L.aura]; g.fillStyle = `rgba(${col},.3)`; g.beginPath(); g.ellipse(cx, base + 4, 52 + Math.sin(t / 400) * 3, 16, 0, 0, 7); g.fill(); }
  else { g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(cx, base + 4, 38, 11, 0, 0, 7); g.fill(); }
  const a = cWalk ? "run" : "idle", f = cWalk ? Math.floor(t / 115) % 4 : Math.floor(t / 320) % 4, sh = cSheets[a + "_" + cDir];
  g.drawImage(sh, f * 32, 0, 32, 32, cx - 16 * sc, base - 29 * sc, 32 * sc, 32 * sc);
  // companheiro
  const P = PETS[L.pet] || PETS.delivery, im = imgOf(petUri(L.pet)), tint = L.petColor || "#ffffff";
  if (im.complete && im.naturalWidth) {
    const fw = P.tp === "cow" ? 32 : im.naturalWidth, fh = P.tp === "cow" ? 32 : im.naturalHeight, k = P.tp === "drone" ? 6 : P.tp === "cat" ? 4 : 2.6, tc = document.createElement("canvas"); tc.width = fw; tc.height = fh; const x = tc.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(im, P.tp === "cow" ? 96 * 0 + 0 : 0, P.tp === "cow" ? 32 : 0, fw, fh, 0, 0, fw, fh);
    if (tint.toLowerCase() !== "#ffffff") { x.globalCompositeOperation = "multiply"; x.fillStyle = tint; x.fillRect(0, 0, fw, fh); x.globalCompositeOperation = "destination-in"; x.drawImage(im, P.tp === "cow" ? 0 : 0, P.tp === "cow" ? 32 : 0, fw, fh, 0, 0, fw, fh); }
    const bob = P.tp === "drone" ? Math.sin(t / 260) * 4 : 0; g.drawImage(tc, cx - 92 - fw * k / 2, base - (P.tp === "drone" ? 70 : fh * k - 10) + bob, fw * k, fh * k);
    if (P.tp === "drone") { g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.ellipse(cx - 92, base + 6, 12, 4, 0, 0, 7); g.fill(); }
    g.font = "10px Silkscreen, monospace"; g.textAlign = "center"; g.fillStyle = "#c9d3e6"; g.fillText(L.petName || "Jarvis", cx - 92, base + 24);
  }
  g.font = "600 13px Inter, sans-serif"; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "#0e1117"; g.strokeText(S.nome, cx, H2 - 22); g.fillStyle = L.nameColor || "#ffb020"; g.fillText(S.nome, cx, H2 - 22);
  if (L.title) { g.font = "9px Silkscreen, monospace"; g.fillStyle = "#c9d3e6"; g.fillText("· " + L.title + " ·", cx, H2 - 8); }
  cRaf = requestAnimationFrame(loopPrev);
}
function mudou(rerender = true, soPreview = false) {
  cDirty = true; salvarLogo(); window.__cena && window.__cena.aplicarLook(); hud();
  if (rerender && !soPreview) { const sc = $("#c-pane").scrollTop; $("#c-pane").innerHTML = paneHtml(); $("#c-pane").scrollTop = sc; }
  $("#c-coins").textContent = S.coins + " LC";
}
function comprarOuAplicar(key, id, p, nome) {
  if (p && !owned(key, id, p)) { if (S.coins < p) { toast(`Faltam ${p - S.coins} LC para ${nome}`); return false; } if (!gastar(p, "Visual: " + nome)) return false; S.tem.push(key + ":" + id); feed(`Desbloqueou: ${nome}`, "ok"); }
  S.look[key] = id; return true;
}
function sortear() {
  const R = (a) => a[(Math.random() * a.length) | 0], free = (l, k) => l.filter(([id, n, p]) => owned(k, id, p)).map((x) => x[0]), L = S.look;
  Object.assign(L, { skin: R(SWT.skin), hair: R(SWT.hair), hairStyle: R(free(CAT.hairStyle, "hairStyle")), beard: Math.random() < 0.3 ? R(free(CAT.beard, "beard")) : "none", beardColor: "", macacao: R(SWT.cloth), shirt: R(SWT.shirt), belt: R(SWT.boots), boots: R(SWT.boots), hat: Math.random() < 0.65 ? R(free(CAT.hat, "hat")) : "none", hatColor: R(SWT.accent), glasses: Math.random() < 0.5 ? R(free(CAT.glasses, "glasses")) : "none", glassesColor: R(SWT.lens), mask: Math.random() < 0.15 ? R(free(CAT.mask, "mask")) : "none", neck: Math.random() < 0.4 ? R(free(CAT.neck, "neck")) : "none", neckColor: R(SWT.accent), badge: Math.random() < 0.4 ? R(free(CAT.badge, "badge")) : "none", back: Math.random() < 0.4 ? R(free(CAT.back, "back")) : "none", backColor: R(["#8a93a6", "#3a3f4b", "#e0483c", "#ffd24a", "#3fb37f"]) });
}
function abrirCust() {
  const el = $("#cust"); el.hidden = false; document.body.classList.add("cust-aberto"); fechar();
  $("#c-nome").value = S.nome === "Você" ? "" : S.nome; cDirty = true; $("#c-tabs").innerHTML = TABS.map(([id, n]) => `<button class="ctab${id === cTab ? " on" : ""}" data-tab="${id}">${n}</button>`).join(""); $("#c-pane").innerHTML = paneHtml(); $("#c-coins").textContent = S.coins + " LC";
  if (!cRaf) cRaf = requestAnimationFrame(loopPrev);
}
function fecharCust() { $("#cust").hidden = true; document.body.classList.remove("cust-aberto"); cRaf = 0; salvar(); }
function iniciarCust() {
  $("#c-ok").onclick = fecharCust; $("#c-rand").onclick = () => { sortear(); mudou(); }; $("#c-reset").onclick = () => { const L = LQSprites.LOOK0(); for (const k of ["skin", "hair", "hairStyle", "beard", "beardColor", "macacao", "shirt", "belt", "boots", "hat", "hatColor", "glasses", "glassesColor", "mask", "maskColor", "neck", "neckColor", "badge", "back", "backColor"]) S.look[k] = L[k]; mudou(); };
  $("#c-tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (!b) return; cTab = b.dataset.tab; $$(".ctab").forEach((x) => x.classList.toggle("on", x === b)); $("#c-pane").innerHTML = paneHtml(); $("#c-pane").scrollTop = 0; });
  $(".cdirs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.d) { cDir = b.dataset.d; cSpin = false; $("#c-spin").classList.remove("on"); } if (b.id === "c-spin") { cSpin = !cSpin; b.classList.toggle("on", cSpin); } if (b.id === "c-walk") { cWalk = !cWalk; b.classList.toggle("on", cWalk); b.textContent = cWalk ? "Andando" : "Parado"; } });
  $("#c-nome").addEventListener("input", (e) => { S.nome = e.target.value.trim().slice(0, 14) || "Você"; $("#nome").value = e.target.value; mudou(false); });
  const P = $("#c-pane");
  P.addEventListener("click", (e) => {
    const t = e.target; let b;
    if ((b = t.closest("[data-set]"))) { S.look[b.dataset.set] = b.dataset.v; mudou(); }
    else if ((b = t.closest("[data-opt]"))) { const o = [...(CAT[b.dataset.opt] || (b.dataset.opt === "aura" ? AURAS : b.dataset.opt === "trail" ? TRILHAS : []))].find((x) => x[0] === b.dataset.v), nome = o ? o[1] : (PETS[b.dataset.v] || {}).n || b.dataset.v; if (comprarOuAplicar(b.dataset.opt, b.dataset.v, +b.dataset.p, nome)) mudou(); else mudou(); }
    else if ((b = t.closest("[data-look]"))) { const pre = LOOKS[+b.dataset.look][1], L = LQSprites.LOOK0(); for (const k of ["hat", "glasses", "mask", "neck", "badge", "back", "beard", "hairStyle"]) S.look[k] = L[k]; S.look.beardColor = ""; Object.assign(S.look, pre); mudou(); }
    else if ((b = t.closest("[data-outfit]"))) { Object.assign(S.look, LQSprites.OUTFITS[+b.dataset.outfit][1]); mudou(); }
    else if ((b = t.closest("[data-title]"))) { if (b.dataset.need && !S.conq[b.dataset.need]) { toast("Desbloqueie a conquista para usar este título"); return; } S.look.title = b.dataset.title; mudou(); }
    else if ((b = t.closest("[data-act]"))) { if (b.dataset.act === "rand") { sortear(); mudou(); } if (b.dataset.act === "reset") $("#c-reset").click(); }
  });
  P.addEventListener("input", (e) => { const i = e.target; if (i.dataset.color) { S.look[i.dataset.color] = i.value; mudou(false, true); } if (i.dataset.text) { S.look[i.dataset.text] = i.value.slice(0, 12); mudou(false, true); } });
  P.addEventListener("change", (e) => { if (e.target.dataset.color) mudou(); });
}
