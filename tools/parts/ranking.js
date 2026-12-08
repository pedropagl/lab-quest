/* ======================================================================= OVR dinamico (estilo carta de jogador) e temporadas
   Cada skill tem uma nota de 35 a 99 (nivel + qualidade). O OVR e a media ponderada das 3 melhores skills,
   com um pequeno bonus para quem domina varias. Quem faz uma funcao so e quem faz varias ficam em pe de igualdade. */
const SK = ["imp", "fat", "mon", "man", "log", "mod", "mkt"];
const SK_ABR = { imp: "IMP", fat: "FAT", mon: "MON", man: "MAN", log: "LOG", mod: "MOD", mkt: "MKT" };
const SK_PAPEL = { imp: "Operador", fat: "Fatiador", mon: "Montador", man: "Mecânico", log: "Logístico", mod: "Modelador", mkt: "Divulgador" };
const PERFIL = { Montagem: { mon: 70, log: 50 }, "Operação": { imp: 68, man: 62 }, Engenharia: { mod: 62, fat: 60, mon: 48 }, Almoxarifado: { log: 72, man: 45 }, Fatiamento: { fat: 71, imp: 50 }, Marketing: { mkt: 67, mod: 45 }, Modelagem: { mod: 70, fat: 52 } };
const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const TIERS = [["Bronze", 2, 30], ["Prata", 5, 60], ["Ouro", 9, 100], ["Platina", 14, 160]]; // nome, OVR ganho na temporada, premio em LC
const idTemp = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
const nomeTemp = (id) => { const [a, m] = id.split("-"); return MESES[+m - 1] + " " + a; };
const diasRest = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate(); };
function semente(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; return h / 4294967296; }; }

/* ---------- notas ---------- */
function qual(k, ok) { S.qual = S.qual || {}; const m = S.qual[k] || (S.qual[k] = { n: 0, ok: 0 }); m.n++; if (ok) m.ok++; salvarLogo(); }
function qualidade(k) { // 0 a 1, ou null quando ainda nao ha amostra
  if (k === "imp") { const t = S.entregas + S.falhas; return t >= 3 ? S.entregas / t : null; }
  const m = (k === "mod" || k === "mkt") && S.qual && S.qual[k]; return m && m.n >= 3 ? m.ok / m.n : null;
}
function notaSkill(k) {
  if (!(S.xp[k] > 0)) return null; const n = nivelDe(k), q = qualidade(k);
  return Math.min(99, 35 + Math.round(((n.l - 1 + (n.falta ? n.atual / n.falta : 1)) / 19) * 50) + (q == null ? 0 : Math.round(q * 10)));
}
function notasMinhas() { const o = {}; SK.forEach((k) => { o[k] = notaSkill(k); }); return o; }
function calcOvr(notas) {
  const v = SK.map((k) => notas[k]).filter((x) => x != null).sort((a, b) => b - a); if (!v.length) return 0;
  const w = [0.5, 0.3, 0.2].slice(0, v.length), ws = w.reduce((a, b) => a + b, 0), base = v.slice(0, 3).reduce((s, x, i) => s + x * w[i], 0) / ws;
  return Math.min(99, Math.round(base + Math.min(4, Math.max(0, v.filter((x) => x >= 50).length - 1))));
}
function tituloDe(notas) {
  const v = SK.filter((k) => notas[k] != null).sort((a, b) => notas[b] - notas[a]); if (!v.length) return "Novato";
  return v.length > 1 && notas[v[1]] >= 50 && notas[v[1]] >= notas[v[0]] * 0.8 ? SK_PAPEL[v[0]] + "-" + SK_PAPEL[v[1]] : SK_PAPEL[v[0]];
}
/* ---------- forma (ultimos 7 dias contra os 7 anteriores) ---------- */
function atv(k, n) {
  const d = new Date().toISOString().slice(0, 10); S.atv = S.atv || {}; const o = S.atv[d] || (S.atv[d] = {}); o[k] = (o[k] || 0) + n;
  const lim = Date.now() - 30 * 864e5; for (const x in S.atv) if (new Date(x).getTime() < lim) delete S.atv[x];
}
function formaMinha() {
  const soma = (a, b) => { let t = 0; for (let i = a; i < b; i++) { const o = (S.atv || {})[new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)]; if (o) for (const k in o) t += o[k]; } return t; };
  const r = soma(0, 7), p = soma(7, 14); if (!r && !p) return 0; if (!p) return 1; const q = r / p; return q >= 1.15 ? 1 : q <= 0.7 ? -1 : 0;
}
/* ---------- ranking ---------- */
function avatar(look) {
  if (!look || !window.LQSprites) return ""; const k = JSON.stringify(look); window.__av = window.__av || new Map(); if (window.__av.has(k)) return window.__av.get(k);
  let url = ""; try { const src = LQSprites.frameCanvas(look, "idle", "d", 0), c = document.createElement("canvas"); c.width = 96; c.height = 96; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, 32, 32, 0, 0, 96, 96); url = c.toDataURL(); } catch (e) { /* sem avatar */ }
  window.__av.set(k, url); return url;
}
function classificacao(t) {
  if (conectado() && REMOTO.ranking) { // somente leitura: tudo vem da fonte externa
    return REMOTO.ranking.map((x) => { const eu = !!LQ_CFG.eu && x.id === LQ_CFG.eu, b = BOTS.find((q) => q.n === x.nome), sk = x.skills && typeof x.skills === "object" ? x.skills : null;
      return { n: String(x.nome).slice(0, 40), cor: eu ? (S.look && S.look.nameColor) || "#ffb020" : (b && b.cor) || "#8a93a6", ovr: Math.max(0, Math.min(99, Math.round(+x.ovr || 0))), skills: sk, forma: Math.sign(+x.forma || 0), titulo: sk ? tituloDe(sk) : (x.titulo ? String(x.titulo).slice(0, 30) : ""), look: eu ? S.look : b && b.look, eu }; }).sort((a, b) => b.ovr - a.ovr);
  }
  const lista = BOTS.map((b) => { const sk = {}; SK.forEach((k) => { sk[k] = (t.bots[b.n] || {})[k] != null ? t.bots[b.n][k] : null; }); return { n: b.n, cor: b.cor, ovr: calcOvr(sk), skills: sk, forma: t.formaB[b.n] || 0, titulo: tituloDe(sk), look: b.look, eu: false }; });
  const meu = notasMinhas(); lista.push({ n: S.nome, cor: (S.look && S.look.nameColor) || "#ffb020", ovr: calcOvr(meu), skills: meu, forma: formaMinha(), titulo: tituloDe(meu), look: S.look, eu: true });
  return lista.sort((a, b) => b.ovr - a.ovr || (a.eu ? -1 : 1));
}
function euNoRanking() { return classificacao(temporada()).find((x) => x.eu) || null; }
function meuOvr() { const e = euNoRanking(); return e ? e.ovr : 0; }
function ganhoTemp() { const t = temporada(), o = meuOvr(); if (t.ovr0 == null && o > 0) t.ovr0 = Math.max(40, o); return t.ovr0 == null ? 0 : Math.max(0, o - t.ovr0); }
function tierDe(g) { let i = -1; TIERS.forEach((t, k) => { if (g >= t[1]) i = k; }); return i; }
function temporada() {
  const id = idTemp();
  if (!S.temp || S.temp.id !== id || !S.temp.bots || typeof S.temp.bots[BOTS[0].n] !== "object") {
    if (S.temp && S.temp.id && S.temp.id !== id && S.temp.ovr0 != null) {
      const lista = classificacao(S.temp), pos = lista.findIndex((x) => x.eu) + 1, o = lista[pos - 1] ? lista[pos - 1].ovr : 0, g = Math.max(0, o - S.temp.ovr0), tr = tierDe(g);
      S.hist = [{ id: S.temp.id, ovr: o, ganho: g, pos, tier: tr >= 0 ? TIERS[tr][0] : "" }, ...(S.hist || [])].slice(0, 6);
      if (pos === 1 && o > 0) conquista("camp");
    }
    const dia = new Date().getDate(), bots = {}, formaB = {};
    BOTS.forEach((b) => { const r = semente(id + b.n), perfil = PERFIL[b.papel] || {}, sk = {}; for (const k in perfil) sk[k] = Math.min(92, Math.round(perfil[k] + (r() - 0.5) * 10 + dia / 6)); bots[b.n] = sk; formaB[b.n] = Math.floor(r() * 3) - 1; });
    S.temp = { id, ovr0: null, res: [], bots, formaB };
  }
  return S.temp;
}
function posicao() { return classificacao(temporada()).findIndex((x) => x.eu) + 1; }
let rankT = 0;
function iniciarRanking() { // a equipe simulada tambem evolui devagar
  if (rankT) return; if (conectado()) { iniciarFonte(); rankT = 1; return; }
  rankT = setInterval(() => { const t = temporada(); for (const b of BOTS) { const sk = t.bots[b.n], ks = Object.keys(sk); if (ks.length && Math.random() < 0.35) { const k = ks[(Math.random() * ks.length) | 0]; sk[k] = Math.min(92, sk[k] + 1); t.formaB[b.n] = 1; } else if (Math.random() < 0.1) t.formaB[b.n] = 0; } hud(); salvarLogo(); }, 45000);
}
function rankHud() {
  const el = $("#rank"); if (!el) return; const st = $("#modo"); if (st) st.textContent = statusFonte();
  const lista = classificacao(temporada()), i = lista.findIndex((x) => x.eu);
  if (i < 0) { el.hidden = true; return; } // conectado e sem identificacao: nao inventa posicao
  el.textContent = `OVR ${lista[i].ovr || "—"} · #${i + 1}`; el.hidden = false;
}
/* ---------- carta ---------- */
function cartaHtml(a) {
  const tr = a.ovr >= 80 ? "esp" : a.ovr >= 65 ? "ouro" : a.ovr >= 50 ? "prata" : "bronze", av = avatar(a.look);
  const st = SK.map((k) => { const v = a.skills ? a.skills[k] : null; return `<div class="st${v == null ? " off" : ""}"><b>${v == null ? "—" : v}</b><span>${SK_ABR[k]}</span></div>`; }).join("");
  const f = a.forma > 0 ? '<span class="fm up">▲ em alta</span>' : a.forma < 0 ? '<span class="fm dn">▼ em baixa</span>' : '<span class="fm">● estável</span>';
  return `<div class="carta ${tr}"><div class="c-top"><div class="c-ovr"><b>${a.ovr || "—"}</b><span>OVR</span></div>${av ? `<img src="${av}" alt="">` : ""}</div><div class="c-nome">${esc(a.n)}</div><div class="c-tit">${esc(a.titulo || "")}</div>${a.skills ? `<div class="c-st">${st}</div>` : ""}${f}</div>`;
}
let cartaSel = null;
PAINEIS.rnk = function () {
  painel("Ranking e cartas", () => {
    const t = temporada(), lista = classificacao(t), sel = lista.find((x) => x.n === cartaSel) || lista.find((x) => x.eu) || lista[0], g = ganhoTemp(), tr = tierDe(g);
    const linhas = lista.map((x, i) => `<button class="row rk${x.n === sel.n ? " on" : ""}" data-sel="${esc(x.n)}"><b class="pix" style="width:26px;color:${i === 0 ? "var(--accent)" : "var(--muted)"}">${i + 1}º</b><span class="sw" style="background:${x.cor}"></span><div class="tx"><b style="font-weight:600">${esc(x.n)}${x.eu && x.n !== "Você" ? " (você)" : ""}</b><small>${esc(x.titulo || "")}</small></div><span class="fm ${x.forma > 0 ? "up" : x.forma < 0 ? "dn" : ""}">${x.forma > 0 ? "▲" : x.forma < 0 ? "▼" : "●"}</span><b class="pix ovrb">${x.ovr || "—"}</b></button>`).join("");
    const faixas = TIERS.map((f, i) => { const ok = g >= f[1], pego = t.res.includes(i); return `<div class="slot ${ok ? "raro-l" : "vazio"}"><b style="font-weight:600">${f[0]}</b><small style="color:var(--muted)">+${f[1]} OVR · ${f[2]} LC</small>${pego ? '<span class="tag ok">resgatado</span>' : ok ? `<button class="btn" data-res="${i}" style="min-height:32px;padding:4px 8px">Resgatar</button>` : `<span class="tag">faltam +${f[1] - g}</span>`}</div>`; }).join("");
    const hist = (S.hist || []).length ? `<div><div class="h">Temporadas anteriores</div>${S.hist.map((h) => `<div class="row" style="margin-top:6px"><div class="tx"><b style="font-weight:600">${nomeTemp(h.id)}</b><small>${h.pos}º lugar · OVR ${h.ovr} · +${h.ganho}</small></div>${h.tier ? `<span class="tag am">${h.tier}</span>` : ""}</div>`).join("")}</div>` : "";
    return `<p><b>${nomeTemp(t.id)}</b> · faltam ${diasRest()} dia(s). ${conectado() ? "Cartas lidas da fonte externa, somente leitura." : "A equipe é simulada neste protótipo."} O <b>OVR</b> é a média das suas 3 melhores skills, com um pequeno bônus para quem domina várias. Cada skill considera nível e qualidade, não só volume.</p>
<div class="cartas"><div>${cartaHtml(sel)}</div><div class="lista">${linhas}</div></div>
<div><div class="h">Evolução na temporada: <b style="color:var(--accent)">+${g} OVR</b>${tr >= 0 ? " · faixa " + TIERS[tr][0] : ""}</div><div class="grid" style="margin-top:6px">${faixas}</div></div>${hist}
<p style="font-size:11px">O OVR mostra como o jogo vê suas skills. Não avalia a pessoa nem substitui avaliação de desempenho. O 1º lugar ao fim do mês ganha a conquista Campeão.</p>`;
  }, (c) => {
    $$("[data-sel]", c).forEach((b) => b.onclick = () => { cartaSel = b.dataset.sel; redesenhar(); });
    $$("[data-res]", c).forEach((b) => b.onclick = () => { const i = +b.dataset.res, t = temporada(); if (ganhoTemp() < TIERS[i][1] || t.res.includes(i)) return; t.res.push(i); ganhar(TIERS[i][2], `Temporada · faixa ${TIERS[i][0]}`); redesenhar(); salvarLogo(); });
  });
};

/* ======================================================================= estacoes novas: Modelagem e Marketing */
const MODELAGENS = [{ n: "Clip de Suporte v2", xp: 14 }, { n: "Capa de Lanterna v3", xp: 18 }, { n: "Puxador de Vidro v2", xp: 16 }];
const chanceApr = (k) => Math.min(0.95, 0.55 + 0.02 * nv(k) + (buffAtivo("holofote") ? 0.2 : 0));
function aguarde(k, ms = 5000) { S.cd = S.cd || {}; if (Date.now() < (S.cd[k] || 0)) { toast("Calma, um de cada vez"); return true; } S.cd[k] = Date.now() + ms; return false; }
function pMod() {
  painel("Mesa de Modelagem 3D", () => `<p>Aqui nascem os modelos das peças. Cada modelo vai para <b>revisão</b>: aprovado rende XP de Modelagem e moedas, e a taxa de aprovação melhora sua nota. Chance atual: <b>${Math.round(chanceApr("mod") * 100)}%</b>.</p>${MODELAGENS.map((m, i) => `<div class="row"><div class="tx"><b>${m.n}</b><small>${m.xp} XP se aprovado</small></div><button class="btn" data-mod="${i}">Modelar</button></div>`).join("")}`, (c) => {
    $$("[data-mod]", c).forEach((b) => b.onclick = () => {
      if (aguarde("mod")) return; const m = MODELAGENS[+b.dataset.mod], ok = Math.random() < chanceApr("mod"); qual("mod", ok);
      if (ok) { window.__cena.limparRetr("mod", false); raidDano(S.nome, 15); comboAdd(); ganharXp("mod", m.xp, "modelo aprovado"); ganhar(12, `Modelo aprovado · ${m.n}`); feed(`Modelo aprovado: ${m.n}`, "ok"); } else { window.__cena.mobRetr("mod"); ganharXp("mod", 6, "pedido de revisão"); feed(`Revisão pedida em ${m.n}`, "err"); }
      redesenhar();
    });
  });
}
const POSTS = [{ n: "Legenda e roteiro", xp: 8, lc: 0, req: null }, { n: "Foto de produto", xp: 20, lc: 15, req: "sku" }, { n: "Post de campanha", xp: 26, lc: 20, req: "n2" }];
function pMkt() {
  const tem_sku = S.inv.some((x) => ITENS[x.id].r === "e");
  painel("Estúdio de Marketing", () => `<p>Materiais que mostram o trabalho do lab. A <b>Foto de produto</b> pede um SKU pronto no carrinho (ele não é gasto). O post de campanha pede Marketing nível 2. Chance de aprovação: <b>${Math.round(chanceApr("mkt") * 100)}%</b>.</p>${POSTS.map((p, i) => { const bloq = (p.req === "sku" && !tem_sku) || (p.req === "n2" && nv("mkt") < 2); return `<div class="row"><div class="tx"><b>${p.n}</b><small>${p.xp} XP${p.lc ? ` · ${p.lc} LC se aprovado` : ""}${bloq ? " · " + (p.req === "sku" ? "precisa de um SKU no carrinho" : "precisa do nível 2") : ""}</small></div><button class="btn" data-mkt="${i}" ${bloq ? "disabled" : ""}>Produzir</button></div>`; }).join("")}`, (c) => {
    $$("[data-mkt]", c).forEach((b) => b.onclick = () => {
      if (aguarde("mkt")) return; const p = POSTS[+b.dataset.mkt], ok = Math.random() < chanceApr("mkt"); qual("mkt", ok);
      if (ok) { window.__cena.limparRetr("mkt", false); raidDano(S.nome, 15); comboAdd(); ganharXp("mkt", p.xp, "material aprovado"); if (p.lc) ganhar(p.lc, `Material aprovado · ${p.n}`); feed(`Material aprovado: ${p.n}`, "ok"); } else { window.__cena.mobRetr("mkt"); ganharXp("mkt", 6, "ajustes pedidos"); feed(`Ajustes pedidos em ${p.n}`, "err"); }
      redesenhar();
    });
  });
}
PAINEL_DE.mod = pMod; PAINEL_DE.mkt = pMkt;
