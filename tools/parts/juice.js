/* ======================================================================= "suco": feedback imediato, combo, baú do dia, marcos
   Princípios: recompensa PREVISÍVEL (nada de sorteio), nada é perdido por ausência, tudo respeita o botão de som. */

/* ---------- sons sintetizados (Web Audio, sem arquivos) ---------- */
let _ac = null;
function ac() {
  if (S.mute) return null;
  try { if (!_ac) _ac = new (window.AudioContext || window.webkitAudioContext)(); if (_ac.state === "suspended") _ac.resume(); } catch (e) { return null; }
  return _ac;
}
function nota(f, t0, dur, tipo, vol) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = tipo || "square"; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
const SONS = {
  moeda: () => { nota(988, 0, 0.08); nota(1318, 0.07, 0.14); },
  xp: () => nota(660, 0, 0.07, "triangle", 0.04),
  nivel: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.09, 0.18, "square", 0.05)),
  combo: (n) => nota(520 + 90 * Math.min(n, 6), 0, 0.12, "triangle", 0.06),
  bau: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, i * 0.08, 0.22, "square", 0.05)),
  raro: () => { [523, 659, 784].forEach((f, i) => nota(f, i * 0.1, 0.2, "triangle", 0.06)); nota(1568, 0.34, 0.5, "sine", 0.07); },
};
function som(k, a) { try { if (SONS[k]) SONS[k](a); } catch (e) { /* som é opcional */ } }

/* ---------- números flutuantes, moedas e tremor ---------- */
function flutuar(txt, alvoSel, cor) {
  const al = $(alvoSel); if (!al) return;
  const r = al.getBoundingClientRect(), e = document.createElement("div");
  e.className = "fx-num"; e.textContent = txt; e.style.left = (r.left + r.width / 2 + (Math.random() * 30 - 15)) + "px"; e.style.top = (r.bottom + 2) + "px"; if (cor) e.style.color = cor;
  document.body.appendChild(e); setTimeout(() => e.remove(), 1300);
}
function chuvaMoedas(n) {
  const al = $("#coins"); if (!al) return; const r = al.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  for (let i = 0; i < n; i++) {
    const e = document.createElement("i"); e.className = "fx-coin";
    e.style.left = (W / 2 + (Math.random() * 120 - 60)) + "px"; e.style.top = (H / 2 + (Math.random() * 40 - 20)) + "px";
    e.style.setProperty("--dx", (r.left + r.width / 2 - W / 2) + "px"); e.style.setProperty("--dy", (r.top + r.height / 2 - H / 2) + "px"); e.style.animationDelay = (i * 40) + "ms";
    document.body.appendChild(e); setTimeout(() => e.remove(), 1100 + i * 40);
  }
}
function tremer() { const a = $("#app"); if (!a) return; a.classList.remove("fx-shake"); void a.offsetWidth; a.classList.add("fx-shake"); setTimeout(() => a.classList.remove("fx-shake"), 350); }
function fxLC(v) {
  if (v <= 0) return; flutuar(`+${v} LC`, "#coins", "#ffd24a"); som("moeda");
  if (v >= 20) chuvaMoedas(Math.min(8, 2 + Math.floor(v / 15)));
  if (v >= 50) tremer();
}
function fxXp(n) { if (n > 0) { flutuar(`+${n} XP`, "#nivel", "#7ee0a8"); som("xp"); } }

/* ---------- cerimônia (nível, tier, prêmio) ---------- */
let _ban = 0;
function banner(titulo, sub, cor, tocar) {
  let b = $("#fx-ban"); if (!b) { b = document.createElement("div"); b.id = "fx-ban"; document.body.appendChild(b); }
  b.style.setProperty("--c", cor || "#ffb020"); b.innerHTML = `<small>${esc(sub || "")}</small><b>${esc(titulo)}</b>`;
  b.classList.remove("on"); void b.offsetWidth; b.classList.add("on"); clearTimeout(_ban); _ban = setTimeout(() => b.classList.remove("on"), 2600);
  som(tocar || "nivel");
}
function fxNivel(nome, n) { banner(`${nome} nível ${n}`, "Subiu de nível", "#5bb8ff", "nivel"); }

/* ---------- combo ---------- */
const COMBO_JANELA = 180000; // 3 minutos entre ações para manter o combo
const COMBO = { n: 0, ate: 0 };
function comboAdd() {
  const agora = Date.now(); COMBO.n = agora < COMBO.ate ? COMBO.n + 1 : 1; COMBO.ate = agora + COMBO_JANELA;
  if (COMBO.n >= 2) { const x = Math.min(COMBO.n, 5); ganhar((x - 1) * 4, `Combo x${COMBO.n}`); som("combo", COMBO.n); flutuar(`COMBO x${COMBO.n}`, "#combo", "#ff8a3d"); }
  comboHud();
}
function comboHud() {
  const top = $("#top"); if (!top) return; let c = $("#combo");
  if (!c) { c = document.createElement("div"); c.id = "combo"; c.className = "chip"; c.hidden = true; c.innerHTML = '<b></b><div class="bar"><i></i></div>'; top.insertBefore(c, $("#boss")); }
  const resta = COMBO.ate - Date.now();
  if (COMBO.n < 2 || resta <= 0) { if (resta <= 0) COMBO.n = 0; c.hidden = true; return; }
  c.hidden = false; c.firstChild.textContent = `Combo x${COMBO.n}`; c.querySelector("i").style.width = (resta / COMBO_JANELA * 100).toFixed(0) + "%";
}

/* ---------- prêmios cosméticos previsíveis (sem sorteio) ---------- */
function todosCosmeticos() {
  const lista = [];
  for (const k of Object.keys(CAT)) for (const [id, nome, p] of CAT[k]) if (p > 0) lista.push({ key: k, id, nome, p, r: LQSprites.rarDe(k, id) });
  for (const [id, nome, p] of AURAS) if (p > 0) lista.push({ key: "aura", id, nome: "Aura " + nome, p, r: LQSprites.rarDe("aura", id) });
  for (const [id, nome, p] of TRILHAS) if (p > 0) lista.push({ key: "trail", id, nome: "Rastro " + nome, p, r: LQSprites.rarDe("trail", id) });
  return lista;
}
// do menor preço para o maior, dentro da raridade pedida; se acabou, desce uma raridade
function premioCosmetico(raridade) {
  const ordem = LQSprites.RAR_ORDEM; let i = ordem.indexOf(raridade);
  for (; i >= 1; i--) { const c = todosCosmeticos().filter((x) => x.r === ordem[i] && !S.tem.includes(x.key + ":" + x.id)).sort((a, b) => a.p - b.p)[0]; if (c) return c; }
  return null;
}
function entregarPremio(raridade, titulo, lcExtra) {
  const c = premioCosmetico(raridade);
  if (c) { S.tem.push(c.key + ":" + c.id); banner(c.nome, `${titulo} · ${LQSprites.RAR_NOMES[c.r]}`, LQSprites.RAR_COR[c.r], c.r === "comum" || c.r === "incomum" ? "bau" : "raro"); feed(`Prêmio: ${c.nome} (${LQSprites.RAR_NOMES[c.r]}). Veja no Guarda-roupa (V).`, "ok"); }
  else { ganhar(lcExtra, `${titulo} · coleção completa`); banner(`+${lcExtra} LC`, titulo, "#ffd24a", "bau"); }
  chuvaMoedas(6); salvarLogo(); return c;
}

/* ---------- baú do dia (metas completas -> prêmio garantido, em ciclo de 7) ---------- */
const CICLO_BAU = ["incomum", "incomum", "raro", "incomum", "raro", "incomum", "epico"];
function bauEstado() { const hoje = new Date().toDateString(); if (!S.bau || S.bau.dia !== hoje) S.bau = { dia: hoje, aberto: false, pronto: false, n: (S.bau && S.bau.n) || 0 }; return S.bau; }
function bauLiberar() { const b = bauEstado(); if (!b.pronto) { b.pronto = true; salvarLogo(); toast("Baú do dia liberado!", 2400); som("bau"); } }
function bauAbrir() {
  const b = bauEstado(); if (!b.pronto || b.aberto) return;
  b.aberto = true; const r = CICLO_BAU[b.n % CICLO_BAU.length]; b.n++;
  ganhar(30, "Baú do dia"); entregarPremio(r, "Baú do dia", 80); bauHud();
}
function bauHud() {
  let e = $("#bau"); const b = bauEstado();
  if (!e) { e = document.createElement("div"); e.id = "bau"; e.className = "hud chip"; e.onclick = () => bauAbrir(); $("#app").appendChild(e); }
  const prox = CICLO_BAU[b.n % CICLO_BAU.length], cor = LQSprites.RAR_COR[prox];
  const h = !b.pronto ? `<span class="bi lock"></span><div><b>Baú do dia</b><small>Complete as 3 metas · prêmio ${LQSprites.RAR_NOMES[prox].toLowerCase()}</small></div>`
    : !b.aberto ? `<span class="bi" style="--c:${cor}"></span><div><b>Abrir baú</b><small>Prêmio garantido: ${LQSprites.RAR_NOMES[prox].toLowerCase()}</small></div>`
    : `<span class="bi open"></span><div><b>Baú aberto</b><small>Volte amanhã · próximo: ${LQSprites.RAR_NOMES[prox].toLowerCase()}</small></div>`;
  if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; e.classList.toggle("pronto", b.pronto && !b.aberto); }
}

/* ---------- marcos de sequência (3, 7 e 14 dias) ---------- */
const MARCOS = [[3, "incomum", "3 dias seguidos"], [7, "epico", "7 dias seguidos"], [14, "lendario", "14 dias seguidos"]];
function marcosVerificar() {
  const n = (S.streak && S.streak.n) || 0; S.marcos = S.marcos || {};
  let k = 0;
  for (const [d, r, t] of MARCOS) if (n >= d && !S.marcos[d]) { S.marcos[d] = Date.now(); setTimeout(() => entregarPremio(r, t, 150), 1200 + 3200 * k++); }
}

/* ---------- "quase lá": a dica mais próxima de render alguma coisa ---------- */
function quaseLa() {
  let melhor = null;
  for (const k of Object.keys(SKILLS)) { const n = nivelDe(k); if (!n.falta) continue; const rest = n.falta - n.atual, r = rest / n.falta; if (r <= 0.4 && (!melhor || r < melhor.r)) melhor = { r, t: `Faltam ${rest} XP para ${SKILLS[k].n} nível ${n.l + 1}` }; }
  if (melhor) return melhor.t;
  const m = metasHoje(); if (!m.ok) { const f = METAS.filter((d) => m[d.k] < d.q); if (f.length === 1) return `Falta 1 meta para o baú do dia: ${f[0].n.toLowerCase()}`; }
  if (COMBO.n >= 1 && COMBO.ate > Date.now()) return `Mais uma ação agora e o combo vai a x${COMBO.n + 1}`;
  const st = (S.streak && S.streak.n) || 0, prox = MARCOS.find(([d]) => st < d); if (prox && prox[0] - st <= 2) return `Faltam ${prox[0] - st} ${prox[0] - st > 1 ? "dias" : "dia"} para o prêmio de ${prox[0]} dias`;
  return "";
}

/* ---------- tier do OVR: cerimônia quando passa de faixa ---------- */
function tierVerificar() {
  if (typeof meuOvr !== "function" || typeof tierDe !== "function") return;
  const o = meuOvr(); if (!o) return;
  const carta = o >= 80 ? 3 : o >= 65 ? 2 : o >= 50 ? 1 : 0, CN = ["Bronze", "Prata", "Ouro", "Especial"], faixa = tierDe(ganhoTemp());
  if (S.cartaVisto == null) { S.cartaVisto = carta; S.faixaVista = faixa; return; }
  if (carta > S.cartaVisto) banner(`Carta ${CN[carta]}`, `Seu OVR chegou a ${o}`, ["#c98f5a", "#cfd6e4", "#ffd24a", "#5bf0ff"][carta], "raro");
  else if (faixa > S.faixaVista && TIERS[faixa]) banner(`Faixa ${TIERS[faixa][0]}`, "Evolução na temporada", "#ffd24a", "raro");
  if (carta !== S.cartaVisto || faixa !== S.faixaVista) { S.cartaVisto = carta; S.faixaVista = faixa; salvarLogo(); }
}

/* ---------- botão de som e laço leve ---------- */
function somHud() {
  let e = $("#som"); const top = $("#top"); if (!top) return;
  if (!e) { e = document.createElement("div"); e.id = "som"; e.className = "chip"; e.title = "Ligar/desligar sons"; e.style.cursor = "pointer"; e.onclick = () => { S.mute = !S.mute; salvarLogo(); somHud(); if (!S.mute) som("moeda"); }; top.appendChild(e); }
  e.textContent = S.mute ? "Som: off" : "Som: on";
}
function iniciarJuice() {
  somHud(); bauHud(); comboHud(); marcosVerificar();
  if (metasHoje().ok) { const b = bauEstado(); b.pronto = true; bauHud(); }
  setInterval(() => { comboHud(); bauHud(); tierVerificar(); }, 1000);
}
