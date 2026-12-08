/* ======================================================================= camada de leitura da fonte de dados (somente leitura)
   modo "simulado" (padrao): tudo local, como no prototipo.
   modo "conectado": o jogo so LE um ranking e uma lista de eventos de um endereco configurado; nunca escreve nada. */
const LQ_CFG = Object.assign({ modo: "simulado", url: "", eu: "", intervalo: 30000, rotas: { ranking: "/ranking", eventos: "/eventos" } }, window.LQ_CONFIG || {});
const conectado = () => LQ_CFG.modo === "conectado" && !!LQ_CFG.url;
const REMOTO = { ranking: null, atualizado: "", ok: null, vistos: new Set(), primeiro: true };
const TEXTO_EVENTO = {
  impressao_concluida: (e) => `${e.nome} terminou uma impressão${e.detalhe ? ": " + e.detalhe : ""}`,
  impressao_falhou: (e) => `${e.nome} teve uma falha de impressão${e.detalhe ? " (" + e.detalhe + ")" : ""}`,
  entrega_concluida: (e) => `${e.nome} entregou ${e.detalhe || "um SKU"}`,
  agradecimento: (e) => `${e.nome} agradeceu um colega`,
};
async function lerFonte(rota) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
  try { const r = await fetch(LQ_CFG.url.replace(/\/$/, "") + rota, { signal: c.signal, method: "GET", cache: "no-store", credentials: "omit" }); if (!r.ok) throw new Error("http " + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
async function sincronizar() {
  if (!conectado()) return;
  try {
    const [rk, ev] = await Promise.all([lerFonte(LQ_CFG.rotas.ranking), lerFonte(LQ_CFG.rotas.eventos)]);
    if (rk && Array.isArray(rk.ranking)) { REMOTO.ranking = rk.ranking.filter((x) => x && typeof x.nome === "string" && Number.isFinite(+x.ovr)).slice(0, 50); REMOTO.atualizado = rk.atualizado || ""; }
    for (const e of ((ev && ev.eventos) || []).slice(-30)) {
      if (!e || !e.id || REMOTO.vistos.has(e.id)) continue; REMOTO.vistos.add(e.id);
      if (!REMOTO.primeiro && e.tipo === "entrega_concluida") raidDano(String(e.nome || "Alguém").slice(0, 40), 30, true); if (!REMOTO.primeiro && e.tipo === "impressao_falhou") S.boss = Math.min(1000, S.boss + 15);
      const f = TEXTO_EVENTO[e.tipo]; if (f && !REMOTO.primeiro) feed(f({ ...e, nome: String(e.nome || "Alguém").slice(0, 40), detalhe: String(e.detalhe || "").slice(0, 60) }),e.tipo === "impressao_falhou" ? "err" : "ok");
    }
    REMOTO.primeiro = false; REMOTO.ok = true;
  } catch (e) { REMOTO.ok = false; }
  hud();
}
let sincT = 0;
function iniciarFonte() { if (!conectado() || sincT) return; sincronizar(); sincT = setInterval(sincronizar, Math.max(10000, LQ_CFG.intervalo)); }
function statusFonte() {
  if (!conectado()) return "Protótipo · dados simulados";
  if (REMOTO.ok === null) return "Conectando à fonte de dados…";
  if (!REMOTO.ok) return "Fonte de dados fora do ar · mostrando o último ranking";
  return "Dados da fonte externa · somente leitura" + (REMOTO.atualizado ? " · " + new Date(REMOTO.atualizado).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "");
}
