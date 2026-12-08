/* ======================================================================= foco (energia) e feiticos, liberados por nivel de skill */
const FEITICOS = [
  { id: "limpeza", k: "man", nv: 2, n: "Limpeza Arcana", abr: "LIM", custo: 30, cd: 8000, cor: 0xff7a45, d: "Dissolve spaghetti num raio ao redor e limpa as impressoras em falha." },
  { id: "refinar", k: "mod", nv: 2, n: "Refinar Malha", abr: "REF", custo: 30, cd: 10000, cor: 0x8f6bd6, d: "Dissolve mobs de Retrabalho num raio ao redor." },
  { id: "holofote", k: "mkt", nv: 2, n: "Holofote", abr: "HOL", custo: 25, cd: 20000, dur: 60000, cor: 0xffd24a, d: "+20% de chance de aprovação em Modelagem e Marketing por 60 s." },
  { id: "barreira", k: "imp", nv: 3, n: "Barreira de Adesão", abr: "BAR", custo: 25, cd: 15000, dur: 60000, cor: 0x5bb8ff, d: "As impressões que você iniciar não falham por 60 s." },
  { id: "veloz", k: "log", nv: 3, n: "Carrinho Veloz", abr: "VEL", custo: 20, cd: 20000, dur: 45000, cor: 0x4fd18b, d: "+40% de velocidade por 45 s." },
];
const FOCO_MAX = 100; let FOCO = 100; const BUFF = {}, CD = {};
const buffAtivo = (id) => Date.now() < (BUFF[id] || 0);
const velJogador = () => 150 * (buffAtivo("veloz") ? 1.4 : 1);
function foco(n) { FOCO = Math.max(0, Math.min(FOCO_MAX, FOCO + n)); spellsHud(); }
function limparFalhaMagica(e) { // mesmo efeito de limpar a falha a mao, sem o minijogo
  e.est.estado = "ocioso"; e.est.prog = 0; e.est.dono = null; S.falhas++; meta("fal"); S.cleanRun = 0; ganharXp("man", 18, "Limpeza Arcana"); conquista("spag"); S.boss = Math.min(1000, S.boss + 15); e.visual();
}
function lancar(id) {
  const f = FEITICOS.find((x) => x.id === id), c = window.__cena; if (!f || !c || aberto || !window.__ativo) return;
  if (nv(f.k) < f.nv) { toast(`${f.n}: precisa de ${SKILLS[f.k].n} nível ${f.nv}`); return; }
  if (Date.now() < (CD[id] || 0)) { toast("Em recarga"); return; }
  if (FOCO < f.custo) { toast("Foco insuficiente. Um café recarrega!"); return; }
  const eu = c.eu, R = 220, perto = (x, y) => Math.hypot(x - eu.x, y - eu.y) < R;
  if (id === "limpeza") {
    const alvos = IMPRESSORAS.filter((e) => e.est.estado === "erro" && perto(e.cx, e.cy)); if (!alvos.length) { toast("Nenhuma falha por perto"); return; }
    alvos.forEach(limparFalhaMagica); feed(`Limpeza Arcana dissolveu ${alvos.length} falha(s)`, "ok");
  } else if (id === "refinar") {
    const alvos = c.mobs.filter((m) => m.tipo === "retr" && perto(m.x, m.y)); if (!alvos.length) { toast("Nenhum retrabalho por perto"); return; }
    alvos.forEach((m) => c.matarMob(m, true)); ganharXp("mod", 16, "Refinar Malha"); feed("Retrabalho dissolvido", "ok");
  } else { if (buffAtivo(id)) { toast("Já está ativo"); return; } BUFF[id] = Date.now() + f.dur; feed(`${f.n} ativo por ${f.dur / 1000} s`, "ok"); }
  FOCO -= f.custo; CD[id] = Date.now() + f.cd; c.efeitoFeitico(eu.x, eu.y, f.cor, id === "limpeza" || id === "refinar" ? R : 90); conquista("feitico"); spellsHud();
}
function spellsHud() {
  const el = $("#spells"); if (!el) return; const agora = Date.now();
  const slots = FEITICOS.map((f, i) => {
    const trava = nv(f.k) < f.nv, cd = Math.max(0, (CD[f.id] || 0) - agora), ativo = buffAtivo(f.id), sem = FOCO < f.custo;
    const est = trava ? "lock" : ativo ? "on" : cd > 0 ? "cd" : sem ? "low" : "ok";
    return `<button class="sp ${est}" data-sp="${f.id}" title="${esc(f.n)} · custo ${f.custo} de foco&#10;${esc(f.d)}${trava ? `&#10;Precisa de ${SKILLS[f.k].n} nível ${f.nv}` : ""}"><kbd>${i + 1}</kbd><span class="ic" style="background:#${f.cor.toString(16).padStart(6, "0")}">${f.abr}</span>${cd > 0 ? `<i>${Math.ceil(cd / 1000)}</i>` : ativo ? `<i>${Math.ceil(((BUFF[f.id] || 0) - agora) / 1000)}</i>` : ""}</button>`;
  }).join("");
  const h = `<div class="fc" title="Foco: energia dos feitiços. Recarrega sozinha e com café."><span>FOCO</span><div class="meter"><i style="width:${(FOCO / FOCO_MAX) * 100}%"></i></div><b>${Math.floor(FOCO)}</b></div>${slots}`;
  if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; $$("[data-sp]", el).forEach((b) => b.onclick = () => lancar(b.dataset.sp)); }
}
function iniciarFeiticos() {
  setInterval(() => { if (window.__ativo) foco(1); }, 2000); setInterval(spellsHud, 500); spellsHud();
  window.addEventListener("keydown", (e) => { if (e.target.tagName === "INPUT" || aberto || document.body.classList.contains("cust-aberto")) return; const i = "12345".indexOf(e.key); if (i >= 0 && e.key.length === 1) lancar(FEITICOS[i].id); });
}
