/* ======================================================================= gamificacao: metas do dia, sequencia, guia de missao */
const METAS = [
  { k: "ent", n: "Entregar 2 SKUs", q: 2 },
  { k: "fal", n: "Limpar 1 falha", q: 1 },
  { k: "obg", n: "Agradecer 1 colega", q: 1 },
];
function metasHoje() {
  const d = new Date().toDateString();
  if (!S.metas || S.metas.dia !== d) S.metas = { dia: d, ent: 0, fal: 0, obg: 0, ok: false };
  return S.metas;
}
function meta(k) {
  const m = metasHoje(), d = METAS.find((x) => x.k === k); if (!d) return;
  if (m[k] < d.q) { m[k]++; feed(`Meta do dia: ${d.n} (${m[k]}/${d.q})`, "xp"); }
  if (!m.ok && METAS.every((x) => m[x.k] >= x.q)) {
    m.ok = true; bauLiberar(); ganhar(50, "Metas do dia completas"); toast("Metas do dia completas! +50 LC", 2800); conquista("dia");
  }
  hud(); salvarLogo();
}
function loginDiario() {
  const hoje = new Date().toDateString(), st = S.streak || { n: 0, ult: "" };
  if (st.ult !== hoje) {
    const ontem = new Date(Date.now() - 864e5).toDateString();
    st.n = st.ult === ontem ? st.n + 1 : 1; st.ult = hoje; S.streak = st;
    ganhar(10 + 5 * Math.min(st.n - 1, 6), `Presença · ${st.n} ${st.n > 1 ? "dias seguidos" : "dia"}`);
    if (st.n >= 3) conquista("seq");
    marcosVerificar();
  }
  metasHoje(); hud();
}
// proximo passo da missao ativa, para o jogador nunca ficar sem saber o que fazer
function proximoPasso() {
  const m = missoes().find((x) => !x.ok && x.feito < x.q); if (!m) return null;
  const s = SKUS[m.sku];
  if (tem(s.out) >= 1) return { m, txt: "Entregar no portal MEGA", tipo: "mega" };
  for (const [id, n] of Object.entries(s.req)) {
    if (tem(id) >= n) continue;
    if (id.startsWith("peca_")) {
      const f = Object.values(FATIAS).find((x) => x.peca === id);
      if (tem(f.item) < 1) return { m, txt: `Fatiar ${f.n}`, tipo: "fatia" };
      if (tem(f.mat) < 1) return { m, txt: `Pegar ${ITENS[f.mat].n}`, tipo: "almox" };
      return { m, txt: `Imprimir ${f.n}`, tipo: "imp" };
    }
    return { m, txt: `Pegar ${ITENS[id].n}`, tipo: "almox" };
  }
  return { m, txt: `Montar ${s.n}`, tipo: "bancada" };
}
function questHud() {
  const el = $("#quest"); if (!el) return;
  const p = proximoPasso(), mt = metasHoje();
  const pips = METAS.map((d) => `<span class="pip${mt[d.k] >= d.q ? " on" : ""}" title="${d.n}: ${mt[d.k]}/${d.q}"></span>`).join("");
  const topo = p
    ? `<div class="qh">Missão ativa</div><b>${esc(p.m.nome)}</b><div class="qs">${p.m.feito}/${p.m.q} · ${esc(SKUS[p.m.sku].n)}</div><div class="meter"><i style="width:${(p.m.feito / p.m.q) * 100}%"></i></div><div class="qn">Próximo: <b>${esc(p.txt)}</b></div>`
    : `<div class="qh">Missão ativa</div><b>Tudo entregue</b><div class="qn">Veja novas no Quadro de Missões.</div>`;
  const ql = typeof quaseLa === "function" ? quaseLa() : "";
  const h = topo + `<div class="qm"><span>Metas do dia</span>${pips}</div>` + (ql ? `<div class="ql">${esc(ql)}</div>` : "");
  if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; }
  window.__guia = p ? p.tipo : null;
}
