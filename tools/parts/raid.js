/* ======================================================================= chefe da semana (raid em equipe) */
const CHEFES = [
  { n: "Refugão", d: "Cresce com cada falha de impressão. Entregas sem falha o enfraquecem." },
  { n: "Gargalo", d: "Trava a fila de pedidos. Cada SKU entregue abre caminho." },
  { n: "Atraso", d: "Foge dos prazos. Entregas e peças prontas o fazem recuar." },
  { n: "Retrabalho", d: "Volta sempre. Modelos e materiais aprovados de primeira o derrubam." },
];
const idSemana = () => {
  const d = new Date(), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), dia = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dia);
  const ano = t.getUTCFullYear(), sem = Math.ceil(((t - Date.UTC(ano, 0, 1)) / 864e5 + 1) / 7); return { id: `${ano}-S${String(sem).padStart(2, "0")}`, n: ano * 53 + sem };
};
const diasDaSemana = () => 8 - (new Date().getDay() || 7);
function raidSemana() {
  const s = idSemana();
  if (!S.raid || S.raid.sem !== s.id) {
    if (S.raid && S.raid.sem) S.raidHist = [{ sem: S.raid.sem, nome: CHEFES[S.raid.i].n, ok: !!S.raid.ok, eu: (S.raid.dano || {})[S.nome] || 0 }, ...(S.raidHist || [])].slice(0, 5);
    S.raid = { sem: s.id, i: s.n % CHEFES.length, dano: {}, fase: 0, ok: false }; S.boss = 1000;
  }
  return S.raid;
}
function invocarFalhas() { // fase do chefe: ele derruba impressoras ociosas e os mobs aparecem
  const livres = IMPRESSORAS.filter((e) => e.est.estado === "ocioso"), n = Math.min(2, livres.length);
  for (let i = 0; i < n; i++) { const e = livres.splice((Math.random() * livres.length) | 0, 1)[0]; e.est.estado = "erro"; e.est.dono = null; e.visual(); }
  if (n) { toast(`${CHEFES[S.raid.i].n} invocou ${n} falha(s)!`, 2800); feed(`${CHEFES[S.raid.i].n} derrubou ${n} impressora(s)`, "err"); }
}
function raidDano(quem, n, remoto) {
  if (conectado() && !remoto) return; // conectado: so contam eventos vindos da fonte externa
  const r = raidSemana(); if (r.ok) return;
  S.boss = Math.max(0, S.boss - n); r.dano[quem] = (r.dano[quem] || 0) + n;
  const fase = S.boss <= 333 ? 2 : S.boss <= 666 ? 1 : 0; if (fase > r.fase) { r.fase = fase; if (!conectado()) invocarFalhas(); else feed(`${CHEFES[r.i].n} entrou na fase ${fase + 1}`, "err"); }
  if (S.boss <= 0) {
    r.ok = true; const meu = r.dano[S.nome] || 0; toast(`${CHEFES[r.i].n} derrotado! Meta da equipe batida`, 3400); feed(`A equipe derrotou ${CHEFES[r.i].n}`, "ok");
    if (meu > 0) { ganhar(80, `Chefe derrotado · ${CHEFES[r.i].n}`); conquista("raid"); }
  }
  hud(); salvarLogo();
}
function raidHud() {
  const r = raidSemana(), el = $("#boss b"); if (el) el.textContent = r.ok ? `${CHEFES[r.i].n} derrotado` : `Chefe da semana · ${CHEFES[r.i].n}`;
}
PAINEIS.raid = function () {
  painel("Chefe da semana", () => {
    const r = raidSemana(), c = CHEFES[r.i], total = Object.values(r.dano).reduce((a, b) => a + b, 0), lista = Object.entries(r.dano).sort((a, b) => b[1] - a[1]);
    const pc = Math.max(0, S.boss) / 10;
    const quem = lista.length ? lista.map(([n, d]) => `<div class="row"><div class="tx"><b style="font-weight:600">${esc(n)}</b><div class="meter"><i style="width:${total ? (d / total) * 100 : 0}%;background:var(--ok)"></i></div></div><b class="pix">${d}</b></div>`).join("") : `<p>Ninguém atacou ainda. Entregue SKUs e aprove modelos ou materiais para causar dano.</p>`;
    const hist = (S.raidHist || []).length ? `<div><div class="h">Semanas anteriores</div>${S.raidHist.map((h) => `<div class="row" style="margin-top:6px"><div class="tx"><b style="font-weight:600">${esc(h.nome)}</b><small>${h.sem} · seu dano ${h.eu}</small></div><span class="tag ${h.ok ? "ok" : ""}">${h.ok ? "derrotado" : "escapou"}</span></div>`).join("")}</div>` : "";
    return `<p><b>${c.n}</b>: ${c.d} Faltam ${diasDaSemana()} dia(s) para ele escapar.</p><div class="meter" style="height:12px"><i style="width:${pc}%;background:var(--err)"></i></div><p style="font-size:12px">Vida: <b>${Math.round(S.boss)} / 1000</b> · ${r.ok ? "derrotado! Recompensa de 80 LC para quem atacou." : `fase ${r.fase + 1} de 3${conectado() ? "" : ". A cada fase ele derruba impressoras ociosas"}.`}</p><div><div class="h">Dano da equipe</div><div style="display:grid;gap:6px;margin-top:6px">${quem}</div></div><p style="font-size:11px">Dano: SKU entregue 30 (60 sem falha), modelo ou material aprovado 15. Falhas curam o chefe em 15.${conectado() ? " Conectado à fonte de dados: só contam eventos de entrega vindos de lá." : ""}</p>${hist}`;
  });
};
