"""Monta 'Lab Quest.html' a partir de 'Lab Quest.original.html' + trechos novos (cena, guarda-roupa, css, marcacao).
Uso: python -I tools/patch_html.py <pasta_dos_trechos>"""
import re, sys
SC = sys.argv[1]
html = open('Lab Quest.original.html', encoding='utf8').read()


def rep(a, b, cnt=1):
    global html
    assert html.count(a) >= 1, 'nao achei: ' + a[:70]
    html = html.replace(a, b, cnt)


def rd(n):
    return open(SC + '/' + n, encoding='utf8').read()


# --- scripts
rep('<script src="https://cdnjs.cloudflare.com/ajax/libs/phaser/3.80.1/phaser.min.js"></script>',
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/phaser/3.80.1/phaser.min.js"></script>\n<script src="lab-config.js"></script>\n<script src="lab-assets.js"></script>\n<script src="lab-sprites.js"></script>')

# --- CSS e marcacao
rep('</style>\n\n<div id="app">', rd('cust.css') + '\n</style>\n\n<div id="app">')
rep('<button class="tb" data-p="skl"><kbd>K</kbd><span class="l">Skills</span></button>',
    '<button class="tb" data-p="skl"><kbd>K</kbd><span class="l">Skills</span></button>\n    <button class="tb" data-p="vis"><kbd>V</kbd><span class="l">Visual</span></button>')
rep('<div id="start">', rd('cust.html') + '\n\n  <div id="start">')
rep('<button class="btn" id="go" style="min-height:48px;font-size:15px">Entrar no lab</button>',
    '<button class="btn sec" id="pers" style="min-height:44px">Personalizar boneco</button>\n      <button class="btn" id="go" style="min-height:48px;font-size:15px">Entrar no lab</button>')
rep('<li><b>MENUS</b>I carrinho, M missões, K skills, L extrato, C conquistas</li>',
    '<li><b>MENUS</b>I carrinho, M missões, K skills, V visual, L extrato, C conquistas</li>')

# --- estado
rep('cor: "#4a90ff", acc: [], pet: 0x5bf0ff, dec: [], tem: ["cor_azul"],', 'look: LQSprites.LOOK0(), dec: [], tem: [],')
rep('if (j && typeof j === "object") S = Object.assign(ESTADO0(), j); } catch (e) { /* ignora */ }',
    'if (j && typeof j === "object") S = Object.assign(ESTADO0(), j); } catch (e) { /* ignora */ } try { S.look = Object.assign(LQSprites.LOOK0(), S.look || {}); S.tem = (Array.isArray(S.tem) ? S.tem : []).filter((x) => typeof x === "string" && x.includes(":")); } catch (e) { S.look = LQSprites.LOOK0(); S.tem = []; }')

bots_new = rd('bots.js').rstrip()
html = re.sub(r'const BOTS = \[.*?\n\];', lambda m: bots_new, html, count=1, flags=re.S)
loja_new = '''const LOJA = [
  { id: "planta", n: "Planta para o pátio", p: 60, t: "dec" }, { id: "poster", n: "Pôster do Lab", p: 80, t: "dec" }, { id: "luzes", n: "Luzes do pátio", p: 110, t: "dec" },
];'''
html = re.sub(r'const LOJA = \[.*?\n\];', lambda m: loja_new, html, count=1, flags=re.S)
rep('proto: ["Pesquisador", "Desbloqueie uma receita no protótipo."],',
    'proto: ["Pesquisador", "Desbloqueie uma receita no protótipo."], bicho: ["Amigo dos bichos", "Faça carinho em um bicho do pátio."],')
rep('const PAINEIS = {\n  inv() {', 'const PAINEIS = {\n  vis() { abrirCust(); },\n  inv() {')
rep('o botão laranja para interagir.</p>`);',
    'o botão laranja para interagir.</p><p>Aperte <b>V</b> para abrir o guarda-roupa e personalizar o boneco, o companheiro e o estilo.</p><p style="font-size:11px">Créditos de arte: <b>Seasons Gone / untitled-farming-sim</b> (Elliot Fontaine, MIT), <b>Pyxel</b> (Takashi Kitao, MIT) e <b>Sci-Fi Game Asset Set</b> (K. M. Alexander, CC BY 4.0).</p>`);')
# loja
rep('<p>Visual e decoração. Nada aqui muda o trabalho. As decorações ficam no pátio para a equipe toda ver. Saldo: <b>${S.coins} LC</b>.</p>',
    '<p>Decoração do pátio e acesso ao guarda-roupa. Nada aqui muda o trabalho. Saldo: <b>${S.coins} LC</b>.</p><div class="row"><div class="tx"><b>Guarda-roupa</b><small>Roupas, cabelo, chapéus, costas e companheiro. Itens especiais custam LC.</small></div><button class="btn" data-guarda="1">Abrir</button></div>')
rep('$$("[data-comprar]", c).forEach((b) => b.onclick = () => { const i = LOJA.find',
    '$$("[data-guarda]", c).forEach((b) => b.onclick = abrirCust);\n    $$("[data-comprar]", c).forEach((b) => b.onclick = () => { const i = LOJA.find')
html = re.sub(r'function aplicarVisual\(i, alternar\) \{.*?\n\}\n',
              lambda m: 'function aplicarVisual(i) {\n  if (i.t === "dec") window.__cena && window.__cena.decorar();\n  salvarLogo();\n}\n', html, count=1, flags=re.S)
rep('function interagir(e) { if (!e) return; if (e.tipo === "imp") return pImpressora(e);',
    'function carinho(b) { feed(`Você fez carinho em ${b.nome}`, "ok"); conquista("bicho"); const c = window.__cena; if (c) { for (let i = 0; i < 4; i++) c.time.delayedCall(i * 120, () => c.trilha(b.sp.x, b.sp.y - 10, "hearts")); } }\nfunction interagir(e) { if (!e) return; if (e.tipo === "bicho") return carinho(e.b); if (e.tipo === "imp") return pImpressora(e);')
# estacoes
rep('estacao({ id: "cafe", tipo: "cafe", x: 10, y: 50, w: 7, h: 2,', 'estacao({ id: "cafe", tipo: "cafe", x: 17, y: 50, w: 9, h: 2,')
rep('estacao({ id: "loja", tipo: "loja", x: 36, y: 50, w: 7, h: 2,', 'estacao({ id: "loja", tipo: "loja", x: 38, y: 50, w: 7, h: 2,')
rep('estacao({ id: "refugo", tipo: "refugo", x: 80, y: 50, w: 3, h: 2,', 'estacao({ id: "refugo", tipo: "refugo", x: 76, y: 50, w: 3, h: 2,')
rep('poster: [[26, 49]]', 'poster: [[31, 49]]')
# teclado
rep('window.addEventListener("keydown", (e) => { if (!window.__ativo) return; if (e.target.tagName === "INPUT") return;',
    'window.addEventListener("keydown", (e) => { if (!window.__ativo) return; if (e.target.tagName === "INPUT") return; if (document.body.classList.contains("cust-aberto")) return;')
rep('{ i: "inv", m: "mis", k: "skl", l: "led", c: "con", h: "aju" }[k]', '{ i: "inv", m: "mis", k: "skl", l: "led", c: "con", h: "aju", v: "vis", r: "rnk" }[k]')
rep('<button class="tb" data-p="con">', '<button class="tb" data-p="rnk"><kbd>R</kbd><span class="l">Ranking</span></button>\n    <button class="tb" data-p="con">')

# --- interface limpa + gamificacao
a = html.index('  <div id="top" class="hud">'); b = html.index('  <div id="feed"')
html = html[:a] + '''  <div id="top" class="hud">
    <div class="chip" id="nivel"></div>
    <div class="chip pix" id="coins">0 LC</div>
    <div class="chip pix" id="streak" hidden></div>
    <div class="chip pix" id="rank" hidden title="Abrir ranking" style="cursor:pointer;color:var(--accent)"></div>
    <div class="chip" id="boss"><div style="display:flex"><b>Refugão do mês</b> <small id="bosshp"></small></div><div class="bar"><i id="bossbar" style="width:100%"></i></div></div>
    <div class="chip" id="hora"></div>
  </div>

  <div id="quest" class="hud chip" role="button" tabindex="0" title="Abrir missões"></div>

  <div id="spells" class="hud"></div>

  <div id="side" class="hud">
    <div class="chip" id="mmcard"><canvas id="mini" width="192" height="128" aria-label="Mini mapa do lab"></canvas><div id="pres"></div><small id="modo">Protótipo · dados simulados</small></div>
  </div>

''' + html[b:]
a = html.index('function hud() {'); b = html.index('function relogio()')
html = html[:a] + '''function hud() {
  $("#coins").textContent = `${S.coins} LC`;
  const fr = Object.keys(SKILLS).reduce((s, k) => { const n = nivelDe(k); return s + n.l + (n.falta ? n.atual / n.falta : 0); }, 0) / 3.5, pc = fr - Math.floor(fr);
  $("#nivel").innerHTML = `<span class="lv">${nivelGeral()}</span><div class="pf"><b>${esc(S.nome)}</b><div class="meter"><i style="width:${(pc * 100).toFixed(0)}%"></i></div></div>`;
  const sq = (S.streak && S.streak.n) || 0; $("#streak").hidden = !sq; $("#streak").textContent = `${sq} ${sq > 1 ? "dias" : "dia"}`;
  const p = Math.max(0, S.boss) / 1000; $("#bossbar").style.width = (p * 100).toFixed(0) + "%"; $("#bosshp").textContent = `${Math.max(0, Math.round(S.boss))} / 1000`;
  if (typeof questHud === "function") questHud(); if (typeof rankHud === "function") rankHud(); if (typeof raidHud === "function") raidHud();
}
''' + html[b:]
rep('S.entregas++;', 'S.entregas++; meta("ent"); comboAdd();')
# --- chefe da semana
rep('S.boss = Math.max(0, S.boss - (bonus ? 60 : 30)); if (S.boss <= 0) { toast("Refugão derrotado! Meta da equipe batida", 3200); S.boss = 1000; feed("A equipe derrotou o Refugão do mês", "ok"); }', 'raidDano(S.nome, bonus ? 60 : 30);')
# --- feiticos
rep('Math.random() < chanceErro() ?', 'Math.random() < (buffAtivo("barreira") ? 0 : chanceErro()) ?')
rep('cafeAte = Date.now() + 180000;', 'cafeAte = Date.now() + 180000; foco(40);')
rep('Pausa feita: +10% de XP por 3 min', 'Pausa feita: +10% de XP por 3 min e +40 de foco')
# --- skills Modelagem e Marketing, OVR, estacoes novas
rep('man: { n: "Manutenção", d: "Limpa falhas com menos esforço." },', 'man: { n: "Manutenção", d: "Limpa falhas com menos esforço." },\n  mod: { n: "Modelagem", d: "Modelos mais aprovados de primeira." },\n  mkt: { n: "Marketing", d: "Materiais com mais chance de aprovação." },')
rep('xp: { imp: 0, fat: 0, mon: 0, man: 0, log: 0 },', 'xp: { imp: 0, fat: 0, mon: 0, man: 0, log: 0, mod: 0, mkt: 0 },')
rep('try { S.look = Object.assign(LQSprites.LOOK0(), S.look || {});', 'try { S.xp = Object.assign({ mod: 0, mkt: 0 }, S.xp); S.look = Object.assign(LQSprites.LOOK0(), S.look || {});')
rep('/ 2.5));', '/ 3.5));')
rep('S.xp[k] += Math.round(n * bonus); const dep = nv(k);', 'S.xp[k] += Math.round(n * bonus); atv(k, Math.round(n * bonus)); const dep = nv(k);')
rep('feed(`+${v} LC · ${motivo}`, "coin"); hud();', 'feed(`+${v} LC · ${motivo}`, "coin"); if (typeof fxLC === "function") fxLC(v); hud();')
rep('toast(`${SKILLS[k].n} nível ${dep}`); }', 'toast(`${SKILLS[k].n} nível ${dep}`); if (typeof fxNivel === "function") fxNivel(SKILLS[k].n, dep); }')
rep('feed(`+${Math.round(n * bonus)} XP ${SKILLS[k].n}', 'if (typeof fxXp === "function") fxXp(Math.round(n * bonus)); feed(`+${Math.round(n * bonus)} XP ${SKILLS[k].n}')
rep('estacao({ id: "mega", tipo: "mega", x: 81, y: 32, w: 6, h: 2, nome: "Portal MEGA (entrega)", key: "mega" });', 'estacao({ id: "mega", tipo: "mega", x: 81, y: 32, w: 6, h: 2, nome: "Portal MEGA (entrega)", key: "mega" });\n  estacao({ id: "mod", tipo: "mod", x: 8, y: 39, w: 5, h: 2, nome: "Mesa de Modelagem 3D", key: "mod" });\n  estacao({ id: "mkt", tipo: "mkt", x: 81, y: 39, w: 6, h: 2, nome: "Estúdio de Marketing", key: "mkt" });')
rep('S.falhas++; S.cleanRun = 0;', 'S.falhas++; meta("fal"); S.cleanRun = 0;')
rep('conquista("obg"); redesenhar();', 'conquista("obg"); meta("obg"); redesenhar();')
rep('bicho: ["Amigo dos bichos", "Faça carinho em um bicho do pátio."],', 'bicho: ["Amigo dos bichos", "Faça carinho em um bicho do pátio."], dia: ["Dia cumprido", "Complete as 3 metas do dia."], seq: ["Frequência", "Entre 3 dias seguidos."], feitico: ["Aprendiz de feiticeiro", "Lance seu primeiro feitiço."], praga: ["Caçador de pragas", "Derrote 5 mobs (spaghetti ou retrabalho)."], raid: ["Domador de chefes", "Ajude a derrotar o chefe da semana."], camp: ["Campeão", "Termine uma temporada em 1º lugar."],')

# --- cena + guarda-roupa
a = html.index('/* ======================================================================= Phaser */')
b = html.index('/* ======================================================================= entrada e arranque */')
html = html[:a] + rd('cust_new.js') + '\n' + rd('scene_new.js') + '\n' + rd('game_ui.js') + '\n' + rd('eventos.js') + '\n' + rd('ranking.js') + '\n' + rd('feiticos.js') + '\n' + rd('raid.js') + chr(10) + rd('juice.js') + chr(10) + html[b:]
rep('function iniciar() {', 'async function iniciar() {')
rep('hud(); relogio(); setInterval(relogio, 20000); iniciarJoystick();', 'hud(); relogio(); setInterval(relogio, 20000); iniciarJoystick(); iniciarCust();')
rep('$("#go").onclick = () => { const n = $("#nome").value.trim(); S.nome = n || "Você"; salvar(); hud(); $("#start").hidden = true; window.__ativo = true; if (window.__cena) window.__cena.eu.rot.setText(S.nome); };',
    '$("#go").disabled = true; $("#go").textContent = "Carregando sprites…"; window.__pronto = () => { $("#go").disabled = false; $("#go").textContent = "Entrar no lab"; };\n  $("#go").onclick = () => { const n = $("#nome").value.trim(); S.nome = n || "Você"; salvar(); hud(); $("#start").hidden = true; window.__ativo = true; window.__cena && window.__cena.aplicarLook(); };\n  $("#pers").onclick = () => { const n = $("#nome").value.trim(); if (n) S.nome = n; abrirCust(); };')
rep('  new Phaser.Game({ type: Phaser.AUTO,', '  try { await LQSprites.init(window.LQ_ASSETS); } catch (e) { $("#go").textContent = "Falha ao carregar sprites"; console.error(e); return; }\n  new Phaser.Game({ type: Phaser.AUTO,')
rep('window.__ativo = true; window.__cena', 'window.__ativo = true; loginDiario(); iniciarRanking(); iniciarFeiticos(); iniciarJuice(); $("#boss").onclick = () => pv("raid"); $("#rank").onclick = () => pv("rnk"); $("#quest").onclick = () => pv("mis"); window.__cena')
open('Lab Quest.html', 'w', encoding='utf8').write(html)
print('ok', len(html))

# --- versao em arquivo unico (scripts locais embutidos; o Phaser continua vindo da internet)
solo = html
for nome in ('lab-config.js', 'lab-assets.js', 'lab-sprites.js'):
    tag = '<script src="' + nome + '"></script>'
    assert tag in solo, nome
    codigo = open(nome, encoding='utf8').read().replace('</script>', '<' + '\\/script>')
    solo = solo.replace(tag, '<script>' + chr(10) + codigo + chr(10) + '</script>')
open('Lab Quest (arquivo unico).html', 'w', encoding='utf8').write(solo)
print('arquivo unico', len(solo))
