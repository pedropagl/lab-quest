/* ======================================================================= Phaser */
const PS = 1.5; // escala dos props sci-fi
const DIRS4 = ["d", "u", "l", "r"];
const PETS = {
  delivery: { n: "Drone de entrega", tp: "drone", p: 0 }, camera: { n: "Drone câmera", tp: "drone", p: 0 }, basic: { n: "Drone básico", tp: "drone", p: 0 }, grid: { n: "Drone de grade", tp: "drone", p: 30 },
  cat: { n: "Gatinho", tp: "cat", p: 60 }, cow: { n: "Vaquinha", tp: "cow", p: 80 },
};
const rng = (s) => () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
class Lab extends Phaser.Scene {
  preload() {
    const A = window.LQ_ASSETS;
    for (const k in A.sci) this.load.image("s_" + k, A.sci[k]);
    for (const k in A.drone) this.load.image("dr_" + k, A.drone[k]);
    for (const k in A.farm) { if (k === "cow") this.load.spritesheet("cow", A.farm[k], { frameWidth: 32, frameHeight: 32 }); else this.load.image("f_" + k, A.farm[k]); }
    for (const k in A.urban) this.load.image("u_" + k, A.urban[k]);
  }
  create() {
    window.__cena = this; construir(); colocarEstacoes(); this.sementeMapa(); this.prepararTiles(); this.desenharMapa(); this.criarEstacoes(); this.criarAmbiente(); this.decorar(); this.mobs = []; this.mobTex();
    const sx = 46 * TS, sy = 53 * TS;
    this.eu = this.criarPersonagem("eu", sx, sy, S.nome, S.look, true); this.caminhoAtual = []; this.dest = null;
    this.aura = this.add.ellipse(sx, sy, 60, 24, 0xffffff, 0.3).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    this.criarPet(sx - 30, sy + 8);
    this.bots = BOTS.map((b, i) => { const p = this.criarPersonagem("b" + i, 40 * TS + i * 60, 52 * TS, b.n, b.look, false); p.bot = b; p.rota = 0; p.espera = Math.random() * 3000; p.cam = []; p.acao = "chegando"; return p; });
    this.criarBichos(); this.criarDrones();
    this.cameras.main.setBounds(0, 0, W * TS, H * TS); this.cameras.main.startFollow(this.eu, true, 0.12, 0.12); this.ajustarZoom(); this.scale.on("resize", () => this.ajustarZoom());
    this.noite = this.add.rectangle(0, 0, 4000, 4000, 0x0a1030, 0).setOrigin(0).setScrollFactor(0).setDepth(9000);
    this.teclas = this.input.keyboard.addKeys("W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SPACE");
    this.input.on("pointerdown", (p) => { if (aberto || !p.isDown) return; const tx = Math.floor(p.worldX / TS), ty = Math.floor(p.worldY / TS); if (tx < 0 || ty < 0 || tx >= W || ty >= H) return; const alvoEst = ST.find((s) => p.worldX >= s.x * TS && p.worldX <= (s.x + s.w) * TS && p.worldY >= s.y * TS && p.worldY <= (s.y + s.h) * TS); this.irPara(tx, ty); this.alvoEst = alvoEst || null; });
    this.dicaT = 0; this.tipsFeitas = {}; this.acaoAtual = null; this.proxTick = 0; this.minimapa = $("#mini").getContext("2d"); this.mmT = 0; this.trilhaT = 0;
    this.seta = this.add.triangle(0, 0, 0, 0, 16, 8, 0, 16, 0xffb020).setStrokeStyle(2, 0x0e1117).setDepth(8300).setVisible(false); this.anel = this.add.ellipse(0, 0, 80, 40).setStrokeStyle(3, 0xffb020, 0.9).setDepth(8290).setVisible(false);
    window.addEventListener("keydown", (ev) => { if (ev.target.tagName === "INPUT") return; if (ev.key === "e" || ev.key === "E") { if (!aberto && !document.body.classList.contains("cust-aberto")) interagir(this.acaoAtual); } if (ev.key === " " && window.__limpar) { ev.preventDefault(); window.__limpar(); } });
    $("#acao").onclick = () => interagir(this.acaoAtual);
    this.apresentacao(); this.aplicarLook(); window.__pronto && window.__pronto();
  }
  /* ---------- mobs: problemas do trabalho que aparecem no mapa ---------- */
  mobTex() {
    if (this.textures.exists("mob_spag")) return;
    const mk = (key, w, h, fn) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d"); g.imageSmoothingEnabled = false; fn(g); this.textures.addCanvas(key, cv); };
    const olhos = (g, x, y, sep) => { for (const dx of [-sep, sep]) { g.fillStyle = "#fff"; g.fillRect(x + dx - 3, y - 3, 6, 6); g.fillStyle = "#14100d"; g.fillRect(x + dx - 1, y - 1, 3, 4); } g.fillStyle = "#14100d"; g.fillRect(x - sep - 4, y - 6, 8, 2); g.fillRect(x + sep - 4, y - 6, 8, 2); };
    mk("mob_spag", 34, 30, (g) => { g.lineWidth = 3; g.lineCap = "round"; [["#d9480f", 0], ["#ff7a45", 3], ["#ffb36b", 6]].forEach(([c, ph]) => { g.strokeStyle = c; g.beginPath(); g.moveTo(4, 24 - ph / 2); for (let i = 0; i < 5; i++) g.quadraticCurveTo(7 + i * 6, 4 + ((i + ph) % 3) * 8, 10 + i * 5.5, 24 - ((i * 3 + ph) % 6)); g.stroke(); }); olhos(g, 17, 15, 5); });
    mk("mob_retr", 32, 28, (g) => { g.fillStyle = "#4b3a86"; g.fillRect(4, 6, 24, 20); g.fillRect(6, 4, 20, 2); g.fillRect(2, 10, 28, 12); g.fillStyle = "#8f6bd6"; g.fillRect(5, 7, 22, 17); g.fillRect(7, 5, 18, 2); g.fillStyle = "#b9a4ff"; g.fillRect(8, 8, 6, 3); olhos(g, 16, 16, 5); g.fillStyle = "#e0483c"; g.fillRect(13, 22, 6, 2); g.fillRect(14, 21, 1, 4); g.fillRect(17, 21, 1, 4); });
  }
  novoMob(tipo, x, y, extra = {}) {
    const key = tipo === "spag" ? "mob_spag" : "mob_retr", nome = tipo === "spag" ? "SPAGHETTI" : "RETRABALHO";
    const sh = this.add.ellipse(x, y + 12, 26, 8, 0x000000, 0.28).setDepth(y - 1), sp = this.add.image(x, y, key).setScale(1.5).setDepth(y + 3), tg = this.add.text(x, y - 28, nome, { fontFamily: "Silkscreen, monospace", fontSize: "8px", color: "#ffd0c8", stroke: "#0e1117", strokeThickness: 3 }).setOrigin(0.5).setDepth(8100);
    const m = Object.assign({ tipo, x, y, sp, sh, tg, t0: performance.now(), fase: Math.random() * 6 }, extra); this.mobs.push(m); this.efeitoPuf(x, y, tipo === "spag" ? 0xff7a45 : 0x8f6bd6, 6); return m;
  }
  matarMob(m, porFeitico) {
    const i = this.mobs.indexOf(m); if (i < 0) return; this.mobs.splice(i, 1); this.efeitoPuf(m.x, m.y, m.tipo === "spag" ? 0xff7a45 : 0x8f6bd6, 12);
    const tx = this.add.text(m.x, m.y - 20, porFeitico ? "derrotado!" : "resolvido", { fontFamily: "Silkscreen, monospace", fontSize: "9px", color: "#9bffd0", stroke: "#0e1117", strokeThickness: 3 }).setOrigin(0.5).setDepth(8200);
    this.tweens.add({ targets: tx, y: tx.y - 26, alpha: 0, duration: 1100, onComplete: () => tx.destroy() }); m.sp.destroy(); m.sh.destroy(); m.tg.destroy();
    S.mobs = (S.mobs || 0) + 1; if (S.mobs >= 5) conquista("praga"); salvarLogo();
  }
  mobRetr(estTipo) { // chamado quando um modelo ou material e reprovado
    const e = ST.find((s) => s.tipo === estTipo); if (!e || this.mobs.some((m) => m.tipo === "retr" && m.est === estTipo)) return;
    this.novoMob("retr", e.cx + (Math.random() * 60 - 30), (e.y + e.h) * TS + 26, { est: estTipo, vence: performance.now() + 180000 });
  }
  limparRetr(estTipo, porFeitico) { for (const m of [...this.mobs]) if (m.tipo === "retr" && m.est === estTipo) this.matarMob(m, porFeitico); }
  mobsTick(t) {
    for (const e of IMPRESSORAS) { // um spaghetti aparece enquanto a impressora estiver em falha
      const falha = e.est.estado === "erro", m = this.mobs.find((q) => q.imp === e);
      if (falha && !m) this.novoMob("spag", e.x * TS + e.w * TS / 2, (e.y + e.h) * TS + 16, { imp: e }); else if (!falha && m) this.matarMob(m, false);
    }
    for (const m of [...this.mobs]) {
      if (m.vence && performance.now() > m.vence) { this.matarMob(m, false); continue; }
      const b = Math.sin(t / 220 + m.fase) * 3; m.sp.setPosition(m.x, m.y + b).setDepth(m.y + 3).setAngle(Math.sin(t / 340 + m.fase) * 6); m.sh.setScale(1 - b / 30, 1); m.tg.setPosition(m.x, m.y - 28 + b);
    }
  }
  efeitoPuf(x, y, cor, n) { for (let i = 0; i < n; i++) { const p = this.add.rectangle(x, y, 4, 4, cor).setDepth(8200), a = Math.random() * 6.28, d = 14 + Math.random() * 26; this.tweens.add({ targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0, duration: 520, onComplete: () => p.destroy() }); } }
  efeitoFeitico(x, y, cor, raio) { const r = this.add.circle(x, y, 12, cor, 0.18).setStrokeStyle(3, cor, 0.9).setDepth(8200); this.tweens.add({ targets: r, scale: raio / 12, alpha: 0, duration: 650, onComplete: () => r.destroy() }); this.efeitoPuf(x, y, cor, 10); }

  /* guia visual: seta ao redor do boneco apontando a proxima estacao da missao */
  guiar(t) {
    const tipo = window.__guia, eu = this.eu; let best = null, bd = 1e12;
    if (tipo && !aberto && window.__ativo) for (const e of ST) { if (e.tipo !== tipo) continue; const d = (e.cx - eu.x) ** 2 + (e.cy - eu.y) ** 2; if (d < bd) { bd = d; best = e; } }
    if (!best) { this.seta.setVisible(false); this.anel.setVisible(false); return; }
    const perto = bd < (best.range * TS) ** 2, a = Math.atan2(best.cy - eu.y, best.cx - eu.x), pulso = 1 + Math.sin(t / 260) * 0.06;
    this.anel.setVisible(true).setPosition(best.cx, best.cy).setSize(best.w * TS + 24, best.h * TS + 24).setScale(pulso);
    if (perto) this.seta.setVisible(false); else this.seta.setVisible(true).setPosition(eu.x + Math.cos(a) * 58, eu.y - 20 + Math.sin(a) * 40).setRotation(a);
  }
  ajustarZoom() { const w = this.scale.width; this.cameras.main.setZoom(Phaser.Math.Clamp(Math.round((w / (20 * TS)) * 4) / 4, 1, 2.5)); }

  /* ---------- mapa: decoracao que bloqueia o chao ---------- */
  sementeMapa() {
    const R = rng(7); this.arvores = []; this.rochas = []; this.hortas = []; this.agua = null; this.hmask = new Uint8Array(W * H); this.caminhos = new Uint8Array(W * H); this.plaza = new Uint8Array(W * H);
    const path = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.caminhos[gi(x, y)] = 1; };
    path(5, 53, 90, 54); for (const [a, b] of [[10, 13], [33, 36], [53, 56], [68, 71], [82, 85]]) path(a, 47, b, 52); path(44, 55, 47, 63); path(44, 60, 47, 63);
    for (const s of ST) if (["loja", "obg", "refugo", "cafe"].includes(s.tipo)) for (let y = s.y - 1; y <= s.y + s.h; y++) for (let x = s.x - 1; x <= s.x + s.w; x++) this.plaza[gi(x, y)] = 1;
    const arv = (x, y, k = "tree_0_0", sc = 1.5) => { this.arvores.push({ x, y, k, sc }); if (y < H && x >= 0 && x < W) livre[gi(x, y)] = 0; };
    // margem de fora: fileiras regulares
    for (let x = 6; x < 92; x += 8) arv(x, 2, "tree_0_0");
    for (let x = 6; x < 92; x += 8) if (x < 40 || x > 52) arv(x, 62, "tree_0_0");
    for (let y = 10; y < 60; y += 10) { arv(1, y, "tree_0_0"); arv(94, y, "tree_0_0"); }
    // patio: alameda simetrica ao longo do caminho principal e cantos
    for (const x of [18, 26, 34, 52, 60, 66, 84, 90]) arv(x, 56, "tree_0_3", 1.5);
    for (const [x, y] of [[5, 49], [90, 49], [30, 60], [58, 60], [86, 60]]) arv(x, y, "tree_0_0", 1.5);
    // lagoa
    const lx0 = 70, ly0 = 56, lx1 = 78, ly1 = 58; this.agua = [lx0, ly0, lx1, ly1]; for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) livre[gi(x, y)] = 0;
    // horta
    for (let y = 56; y <= 58; y++) for (let x = 6; x <= 13; x++) { this.hortas.push({ x, y, k: "plant_" + (((x - 6) >> 1) % 8) + "_" + (y === 57 ? 3 : 4) }); livre[gi(x, y)] = 0; this.hmask[gi(x, y)] = 1; }
    for (let i = 0; i < 5; i++) { const x = 5 + ((R() * 86) | 0), y = 47 + ((R() * 12) | 0); if (this.caminhos[gi(x, y)] || !livre[gi(x, y)] || this.plaza[gi(x, y)] || (x >= 70 && x <= 78 && y >= 56) || (x >= 6 && x <= 13 && y >= 56)) continue; this.rochas.push({ x, y, k: "rock_" + ((R() * 4) | 0) }); livre[gi(x, y)] = 0; }
  }
  /* ---------- tiles prontos em 32x32 ---------- */
  img(k) { return this.textures.get(k).getSourceImage(); }
  tile32(k, sx = 0, sy = 0, sw = null, sh = null) { const im = this.img(k), c = document.createElement("canvas"); c.width = TS; c.height = TS; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(im, sx, sy, sw || im.width, sh || im.height, 0, 0, TS, TS); return c; }
  prepararTiles() {
    const T32 = (k) => this.tile32(k);
    this.tl = {
      grama: this.tile32("f_ts_grass", 16, 16, 16, 16), grama2: this.tile32("f_ts_grass", 32, 16, 16, 16), pedra: this.tile32("f_ts_rockypath", 16, 16, 16, 16), terra: this.tile32("f_ts_dirtwet", 16, 16, 16, 16), agua: T32("u_water"),
      gtile: T32("u_gtile"), pave: T32("u_pave"), beige: T32("u_beige"), madeira: T32("s_tx_Wood1"), metal1: T32("s_tx_Metal1"), metal5: T32("s_tx_Metal5"), metal7: T32("s_tx_Metal7"), xadrez: T32("s_tx_Tiles3"), xadrez2: T32("s_tx_Tiles2"), xadrez4: T32("s_tx_Tiles4"),
      parede: T32("s_tx_Metal2"), parede2: T32("s_tx_Metal8"),
    };
    this.salas = new Uint8Array(W * H);
    this.PISOS = [[[4, 4, 45, 27], "gtile", "rgba(20,30,60,.10)"], [[47, 4, 69, 27], "pave", "rgba(90,70,40,.10)"], [[71, 4, 91, 27], "beige", "rgba(120,90,60,.10)"], [[4, 29, 23, 45], "pave", "rgba(70,110,190,.16)"], [[25, 29, 46, 45], "gtile", "rgba(60,150,100,.14)"], [[48, 29, 61, 45], "pave", "rgba(255,255,255,.42)"], [[63, 29, 76, 45], "gtile", "rgba(130,90,200,.18)"], [[78, 29, 91, 45], "beige", "rgba(60,170,120,.16)"]];
    this.PISOS.forEach(([r], i) => { for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) this.salas[gi(x, y)] = i + 1; });
  }
  desenharMapa() {
    const CH = 1024, nx = Math.ceil(W * TS / CH), ny = Math.ceil(H * TS / CH), R = rng(3);
    const parede = (x, y) => x < 0 || y < 0 || x >= W || y >= H || grade[gi(x, y)] === T.MURO;
    for (let cy = 0; cy < ny; cy++) for (let cx = 0; cx < nx; cx++) {
      const cv = document.createElement("canvas"); cv.width = CH; cv.height = CH; const g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
      for (let ty = 0; ty < 32; ty++) for (let tx = 0; tx < 32; tx++) {
        const x = cx * 32 + tx, y = cy * 32 + ty; if (x >= W || y >= H) continue; const t = grade[gi(x, y)], px = tx * TS, py = ty * TS, r = R();
        let tl = this.tl.grama, tint = null;
        if (t === T.GRAMA || t === T.PATIO) { tl = this.tl.grama; if ((x * 7 + y * 13) % 5 === 0) tint = "rgba(0,40,0,.06)"; if (this.caminhos[gi(x, y)] || this.plaza[gi(x, y)]) tl = this.tl.pedra; if (this.hmask[gi(x, y)]) tl = this.tl.terra; }
        else if (t === T.MURO) tl = (x + y) % 7 === 0 ? this.tl.parede2 : this.tl.parede;
        else if (t === T.PORTA) tl = this.tl.beige;
        else { const s = this.salas[gi(x, y)]; tl = this.tl[s ? this.PISOS[s - 1][1] : "pave"]; tint = s ? this.PISOS[s - 1][2] : null; }
        g.drawImage(tl, px, py); if (tint) { g.fillStyle = tint; g.fillRect(px, py, TS, TS); }
        if (t === T.GRAMA || t === T.PATIO) {
          if (!this.caminhos[gi(x, y)] && !this.plaza[gi(x, y)] && !this.hmask[gi(x, y)]) { if (r > 0.97) { g.fillStyle = (["#ffd24a", "#ff7bb5", "#e9edf4"][(r * 1000 | 0) % 3]); g.fillRect(px + 10, py + 14, 3, 3); g.fillStyle = ("#ffffff"); g.fillRect(px + 11, py + 15, 1, 1); } }
        }
        if (t === T.MURO) { // aresta de cima clara, base escura
          if (!parede(x, y - 1)) { g.fillStyle = ("rgba(255,255,255,.22)"); g.fillRect(px, py, TS, 5); g.fillStyle = ("rgba(0,0,0,.35)"); g.fillRect(px, py + 5, TS, 1); }
          if (!parede(x, y + 1)) { g.fillStyle = ("rgba(0,0,0,.4)"); g.fillRect(px, py + TS - 6, TS, 6); g.fillStyle = ("rgba(255,255,255,.12)"); g.fillRect(px, py + TS - 7, TS, 1); }
          if (!parede(x - 1, y)) { g.fillStyle = ("rgba(0,0,0,.25)"); g.fillRect(px, py, 3, TS); }
          if (!parede(x + 1, y)) { g.fillStyle = ("rgba(0,0,0,.25)"); g.fillRect(px + TS - 3, py, 3, TS); }
        } else if (t === T.PORTA) { g.fillStyle = ("#8a5a2d"); g.fillRect(px, py + 14, TS, 4); g.fillStyle = ("#b27a3f"); g.fillRect(px, py + 15, TS, 2); }
        else if (t === T.PISO || t === T.PISO2) {
          if (parede(x, y - 1)) { const gr = g.createLinearGradient(0, py, 0, py + 10); gr.addColorStop(0, "rgba(0,0,0,.34)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = (gr); g.fillRect(px, py, TS, 10); }
          if ((x + y) % 2 === 0) { g.fillStyle = ("rgba(0,0,0,.05)"); g.fillRect(px, py, TS, TS); }
          if (r < 0.015) { g.fillStyle = ("rgba(0,0,0,.12)"); g.fillRect(px + 6, py + 12, 8, 3); }
        }
      }
      const key = `ch${cx}_${cy}`; this.textures.addCanvas(key, cv); this.add.image(cx * CH, cy * CH, key).setOrigin(0).setDepth(0);
    }
    const placas = [["SALA DAS FORJAS", 24, 5], ["ALMOXARIFADO", 58, 5], ["RECEPÇÃO", 81, 5], ["FATIAMENTO", 13, 30], ["MONTAGEM", 35, 30], ["ENFERMARIA", 54, 30], ["PROTÓTIPOS", 69, 30], ["PORTAL MEGA", 84, 30], ["PÁTIO", 48, 48]];
    for (const [t, x, y] of placas) this.add.text(x * TS, y * TS, t, { fontFamily: "Silkscreen, monospace", fontSize: "12px", color: "#ffffff" }).setOrigin(0.5).setAlpha(0.45).setDepth(1);
  }
  /* ---------- objetos soltos ---------- */
  spr(k, x, y, sc = PS, depthExtra = 0, flip = false) { const s = this.add.image(x, y, "s_" + k).setOrigin(0, 1).setScale(sc).setDepth(y + depthExtra); if (flip) s.setFlipX(true); return s; }
  sprC(k, x, y, sc = PS, depthExtra = 0) { return this.add.image(x, y, "s_" + k).setOrigin(0.5, 1).setScale(sc).setDepth(y + depthExtra); }
  criarAmbiente() {
    // agua
    const [x0, y0, x1, y1] = this.agua; const cv = document.createElement("canvas"); cv.width = (x1 - x0 + 1) * TS; cv.height = (y1 - y0 + 1) * TS; const g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    for (let y = 0; y <= y1 - y0; y++) for (let x = 0; x <= x1 - x0; x++) g.drawImage(this.tl.agua, x * TS, y * TS);
    g.strokeStyle = "#8b6f4a"; g.lineWidth = 4; g.strokeRect(2, 2, cv.width - 4, cv.height - 4); g.strokeStyle = "#cfe6f5"; g.globalAlpha = 0.5; g.lineWidth = 2; g.strokeRect(5, 5, cv.width - 10, cv.height - 10);
    this.textures.addCanvas("lagoa", cv); this.add.image(x0 * TS, y0 * TS, "lagoa").setOrigin(0).setDepth(2);
    this.brilhos = []; for (let i = 0; i < 7; i++) this.brilhos.push(this.add.rectangle(x0 * TS + 20 + i * 32, y0 * TS + 20 + (i % 3) * 28, 8, 2, 0xffffff, 0.7).setDepth(3));
    for (const h of this.hortas) this.add.image(h.x * TS + 16, h.y * TS + 28, "f_" + h.k).setOrigin(0.5, 1).setScale(2).setDepth(h.y * TS + 28);
    for (const r of this.rochas) this.add.image(r.x * TS + 16, r.y * TS + 30, "f_" + r.k).setOrigin(0.5, 1).setScale(1).setDepth(r.y * TS + 30);
    for (const a of this.arvores) { const im = this.add.image(a.x * TS + 16, (a.y + 1) * TS - 2, "f_" + a.k).setOrigin(0.5, 1).setScale(a.sc).setDepth((a.y + 1) * TS); this.add.ellipse(a.x * TS + 16, (a.y + 1) * TS - 4, 40, 12, 0x000000, 0.22).setDepth(1.5); void im; }
    // cafe: casa de fazenda
    const cf = ST.find((s) => s.tipo === "cafe"); this.add.image(cf.x * TS, (cf.y + cf.h) * TS, "f_house_0").setOrigin(0, 1).setScale(2).setDepth((cf.y + cf.h) * TS - 20);
    // luzes e decoracao de parede
    const luz = (k, x, y, a = 1) => this.add.image(x, y, "s_" + k).setOrigin(0.5, 0).setScale(PS).setDepth(8500).setAlpha(a);
    for (const [x, y] of [[14, 4], [30, 4], [37, 4], [54, 4], [64, 4], [78, 4], [88, 4], [12, 29], [34, 29], [55, 29], [70, 29], [84, 29]]) luz("lightFlourscent", x * TS, y * TS - 2, 0.95);
    for (const [k, x, y] of [["wallClock", 6, 4], ["vent", 20, 4], ["picture6", 42, 4], ["wallClock", 49, 29], ["vent", 4, 29], ["vent", 74, 29]]) this.add.image(x * TS, y * TS + 4, "s_" + k).setOrigin(0, 0).setScale(PS).setDepth(y * TS + 6);
  }
  criarEstacoes() {
    if (!this.textures.exists("espag")) { const ec = document.createElement("canvas"); ec.width = 28; ec.height = 20; const eg = ec.getContext("2d"); eg.lineWidth = 2; eg.lineCap = "round"; for (const [col, ph] of [["#ff7a45", 0], ["#ffb36b", 2], ["#d9480f", 4]]) { eg.strokeStyle = col; eg.beginPath(); eg.moveTo(3, 16); for (let i = 0; i < 6; i++) eg.quadraticCurveTo(5 + i * 4, 2 + ((i + ph) % 3) * 5, 8 + i * 3.5, 16 - ((i * 3 + ph) % 4)); eg.stroke(); } this.textures.addCanvas("espag", ec); }
    const imp = this.printerTex();
    for (const e of ST) {
      const rx = e.x * TS, ry = e.y * TS, w = e.w * TS, h = e.h * TS, B = ry + h;
      const L = (k, ox, oy, sc = PS, flip = false, dz = 0) => this.spr(k, rx + ox, ry + oy, sc, dz, flip);
      if (e.tipo === "imp") {
        const n = parseInt(e.id.slice(3), 10) % 6; e.sp = this.add.image(rx, B + 2, "imp" + n).setOrigin(0, 1).setDepth(B).setScale(2);
        e.est = { estado: Math.random() < 0.3 ? "imprimindo" : "ocioso", prog: Math.random(), t0: performance.now(), dur: 20000 + Math.random() * 20000, dono: Math.random() < 0.5 ? BOTS[(Math.random() * 5) | 0].n : null, rec: "capa", falhaEm: 2 };
        if (e.est.estado === "ocioso") e.est.dono = null; else e.est.t0 -= e.est.prog * e.est.dur;
        e.luz = this.add.rectangle(rx + w - 12, ry + 14, 6, 6, 0x888888).setDepth(B + 1); e.bar = this.add.rectangle(rx + 20, ry + 53, 0, 4, 0x4fd18b).setOrigin(0, 0.5).setDepth(B + 1);
        e.noz = this.add.rectangle(rx + 20, ry + 28, 6, 5, imp.acc[n]).setDepth(B + 1).setVisible(false);
        e.rot = this.add.text(rx + w / 2, B + 10, e.nome.slice(-3), { fontFamily: "Silkscreen, monospace", fontSize: "9px", color: "#ffffff", stroke: "#0e1117", strokeThickness: 3 }).setOrigin(0.5).setDepth(B + 1);
        e.mon = this.add.image(rx + w / 2, ry + 30, "espag").setVisible(false).setDepth(B + 2); e.visual = () => this.visualImp(e); this.visualImp(e); continue;
      }
      const cs = e.tipo;
      if (cs === "almox" && !e.npc) { for (const [k, ox] of [["shelfFull1", 0], ["shelfFull2", 54], ["shelfFull3", 108], ["shelfFull4", 162]]) L(k, ox, h); L("barrelSilver1", 218, h); L("crateGreen3", 238, h - 2, 1); L("barrelBrown1", 224, h - 6, PS, false, 1); }
      if (cs === "almox" && e.npc) { const ze = this.criarPersonagem("ze", rx + 32, ry + 44, "Zé", ZE_LOOK, false); ze.setDepth(ry + 40); ze.rot.setVisible(false); ze.estatico = true; this.ze = ze; this.add.image(rx + 32, B - 2, "s_counterGlass1").setOrigin(0.5, 1).setScale(PS).setDepth(B + 1); }
      if (cs === "quadro") { this.quadro(rx, ry, w, h, 0x7a5a36); }
      if (cs === "oraculo") { this.sprC("fortuneTeller", rx + w / 2, B - 2); }
      if (cs === "fatia") { for (const ox of [0, 82]) { this.spr("officeChairFront", rx + ox + 25, ry + 34, PS, -1); L("officeDeskFront", ox, h - 8); L("computer", ox + 10, h - 20, PS, false, 1); L("desklamp2", ox + 52, h - 20, 1, false, 1); } }
      if (cs === "bancada") { for (const ox of [0, 104]) L("tableWood", ox, h - 6); L("computerTileted", 14, h - 30, PS, false, 1); L("desklamp2", 80, h - 32, 1, false, 1); L("modelStarship", 112, h - 32, PS, false, 1); L("modelAstroid", 150, h - 32, PS, false, 1); L("crateBlue2", 186, h - 4, 1); L("barrelSilver2", 206, h - 2, 1.2); }
      if (cs === "enferm") { L("hospitalMachine1", 0, h); L("hospitalScanner", 46, h); L("hospitalMachine2", 74, h); L("hospitalIVPole", 122, h); L("trayRoll", 134, h - 2, 1); const cr = this.add.rectangle(rx + 70, ry + 8, 4, 12, 0xe0483c).setDepth(B + 3); this.add.rectangle(rx + 70, ry + 8, 12, 4, 0xe0483c).setDepth(B + 3); void cr; }
      if (cs === "proto") { L("counterGlass1", 0, h - 4); L("counterGlass2", 50, h - 4); L("hospitalScreen1", 6, h - 26, PS, false, 1); L("hospitalScreen2", 56, h - 26, PS, false, 1); L("modelStarship", 100, h - 4); L("globe", 124, h - 4); L("crateTurquoise7", 114, h + 4, 1); L("crateTurquoise6", 4, h + 4, 1); }
      if (cs === "mega") { L("shippingTerminal", 6, h + 2); L("shippingTerminal", w - 52, h + 2, PS, true); this.portal = this.add.rectangle(rx + w / 2, ry + 32, 56, 56, 0x4fd18b, 0.35).setStrokeStyle(3, 0x9bffd0).setDepth(B - 1); L("crateYellow3", 60, h, 1); L("crateYellow4", 126, h, 1); }
      if (cs === "mod") { for (const ox of [0, 82]) { this.spr("officeChairFront", rx + ox + 25, ry + 34, PS, -1); L("officeDeskFront", ox, h - 8); L("computer", ox + 10, h - 20, PS, false, 1); } L("modelStarship", 56, h - 22, PS, false, 1); L("modelAstroid", 126, h - 22, PS, false, 1); L("desklamp2", 52, h - 20, 1, false, 1); }
      if (cs === "mkt") { L("counterGlass1", 0, h - 4); L("counterGlass2", 50, h - 4); L("hospitalScreen1", 6, h - 26, PS, false, 1); L("hospitalScreen2", 56, h - 26, PS, false, 1); L("picture6", 108, h - 40, PS, false, 1); L("globe", 140, h - 4); L("plant3", 168, h + 4, 1); }
      if (cs === "cafe") { L("automat", w + 4, h); L("colaMachine1", w + 52, h); }
      if (cs === "loja") { for (const [k, ox] of [["shelfFull3", 0], ["shelfFull5", 54], ["shelfFull6", 108]]) L(k, ox, h); L("counterGlass1", 164, h + 2); L("saleBanner", 196, h + 2, 1.2); this.add.image(rx + 6, ry - 14, "s_storeSign8").setOrigin(0, 0).setScale(PS).setDepth(B + 3); }
      if (cs === "obg") { this.quadro(rx, ry, w, h, 0xc9a13a, true); L("plant5", -6, h + 4, 1.1); L("plant4", w - 20, h + 4, 1.1); }
      if (cs === "refugo") { L("barrelSilver1", 4, h); L("barrelSilver2", 30, h + 2); L("barrelBrown1", 56, h - 2); L("crateGreen4", 50, h + 6, 1.2); }
      if (!["cafe", "loja", "obg", "quadro", "oraculo", "almox"].includes(cs) || (cs === "almox" && !e.npc)) { /* nome acima */ }
      this.add.text(rx + w / 2, ry - 8, e.nome, { fontFamily: "Silkscreen, monospace", fontSize: "9px", color: "#fff", stroke: "#0e1117", strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(8200);
    }
    // enfeites do lab (plantas, caixas)
    const R = rng(11);
    for (const [k, x, y, sc] of [["plant1", 5, 27, 1.2], ["plant3", 44, 27, 1.2], ["plant2", 48, 27, 1], ["plant5", 90, 27, 1.2], ["plant1", 72, 27, 1], ["plant3", 5, 45, 1.2], ["plant5", 45, 45, 1.2], ["plant1", 62, 45, 1], ["plant2", 77, 45, 1]]) this.spr(k, x * TS - 4, y * TS + 30, sc);
    for (const [k, x, y, sc] of [["crateBlue1", 40, 24, 1.3], ["crateGreen2", 41, 20, 1.3], ["barrelSilver1", 43, 6, 1.3], ["crateYellow4", 42, 6, 1.3], ["crateTurquoise9", 72, 14, 1.2], ["crateSteel1", 86, 22, 1.2]]) this.spr(k, x * TS, y * TS, sc);
    this.realce = this.add.rectangle(0, 0, 10, 10).setStrokeStyle(2, 0xffb020).setVisible(false).setDepth(8000).setOrigin(0); void R;
  }
  quadro(rx, ry, w, h, cor, fotos) {
    const cv = document.createElement("canvas"); cv.width = w / 2; cv.height = h / 2; const g = cv.getContext("2d"); const W2 = w / 2, H2 = h / 2 - 2;
    g.fillStyle = "#212647"; g.fillRect(0, 0, W2, H2); const c = "#" + cor.toString(16).padStart(6, "0"); g.fillStyle = c; g.fillRect(1, 1, W2 - 2, H2 - 2); g.fillStyle = "#c79a64"; g.fillRect(3, 3, W2 - 6, H2 - 6); g.fillStyle = "rgba(0,0,0,.12)"; for (let i = 0; i < 40; i++) g.fillRect(4 + ((i * 37) % (W2 - 8)), 4 + ((i * 11) % (H2 - 8)), 1, 1);
    const papeis = ["#f3e9c9", "#ffd24a", "#a9e0ff", "#ffb3a8", "#cfeab0"]; let x = 6, i = 0; while (x < W2 - 16) { const ww = 12 + ((i * 5) % 6), hh = 12 + ((i * 7) % 6), yy = 5 + ((i * 3) % 5); g.fillStyle = "#212647"; g.fillRect(x - 1, yy - 1, ww + 2, hh + 2); g.fillStyle = fotos ? "#7aa7d9" : papeis[i % 5]; g.fillRect(x, yy, ww, hh); g.fillStyle = fotos ? "#e9edf4" : "#8a7a5a"; if (fotos) g.fillRect(x + 2, yy + 2, ww - 4, hh - 6); else { g.fillRect(x + 2, yy + 3, ww - 4, 1); g.fillRect(x + 2, yy + 6, ww - 6, 1); } g.fillStyle = "#e0483c"; g.fillRect(x + ww / 2 - 1, yy, 2, 2); x += ww + 4; i++; }
    g.fillStyle = "#212647"; g.fillRect(4, H2, 3, 2); g.fillRect(W2 - 7, H2, 3, 2);
    const key = "quadro_" + rx + "_" + ry; this.textures.addCanvas(key, cv); this.add.image(rx, ry + h - 2, key).setOrigin(0, 1).setScale(2).setDepth(ry + h);
  }
  printerTex() {
    const accs = [0xe0483c, 0x3a8bff, 0x4fd18b, 0xffb020, 0xb18cff, 0xff7bb5]; const OUTC = "#212647";
    accs.forEach((ac, n) => {
      const cv = document.createElement("canvas"); cv.width = 48; cv.height = 34; const g = cv.getContext("2d"); const hx = "#" + ac.toString(16).padStart(6, "0");
      const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      r(3, 31, 42, 3, "rgba(0,0,0,.28)"); r(1, 6, 46, 26, OUTC); r(2, 7, 44, 24, "#39435a"); r(2, 7, 44, 2, "#56658a"); r(2, 29, 44, 2, "#2a3248"); r(2, 7, 2, 24, "#4a5878"); r(44, 7, 2, 24, "#2a3248");
      r(4, 10, 40, 16, OUTC); r(5, 11, 38, 14, "#1b2233"); r(5, 11, 38, 2, "#2c364d");
      r(6, 13, 36, 1, "#9aa1ad"); r(6, 21, 36, 3, "#dde3ee"); r(6, 24, 36, 1, "#8a93a6");
      r(18, 17, 12, 4, hx); r(20, 14, 8, 3, "#cfd6e3"); r(22, 12, 4, 2, OUTC);
      g.fillStyle = "rgba(255,255,255,.14)"; for (let i = 0; i < 6; i++) g.fillRect(8 + i * 6, 11 + (i % 2), 3, 13); g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(6, 11, 1, 13);
      r(16, 26, 16, 4, OUTC); r(17, 27, 14, 2, "#5bb8ff"); r(34, 27, 2, 2, "#ff6b5b"); r(38, 27, 2, 2, "#4fd18b");
      r(2, 0, 11, 7, OUTC); r(3, 1, 9, 5, hx); r(5, 2, 5, 3, "#1b2233"); r(3, 1, 9, 1, "rgba(255,255,255,.35)"); r(14, 3, 12, 3, OUTC); r(15, 4, 10, 1, "#9aa1ad");
      this.textures.addCanvas("imp" + n, cv);
    });
    return { acc: accs };
  }
  decorar() {
    this.decs = this.decs || []; this.decs.forEach((o) => o.destroy()); this.decs = [];
    for (const id of S.dec) for (const [x, y] of DEC_POS[id] || []) {
      const px = x * TS, py = y * TS;
      if (id === "planta") this.decs.push(this.spr("plant1", px, py + 40, 1.2), this.spr("plant5", px + 20, py + 36, 1));
      if (id === "poster") this.decs.push(this.add.image(px, py + 40, "s_saleBanner").setOrigin(0, 1).setScale(1.6).setDepth(py + 40), this.add.text(px + 20, py + 6, "LAB", { fontFamily: "Silkscreen, monospace", fontSize: "11px", color: "#c46a00" }).setOrigin(0.5).setDepth(py + 41));
      if (id === "luzes") { for (let i = 0; i < 5; i++) this.decs.push(this.add.circle(px + i * 14, py + (i % 2) * 4, 4, [0xffb020, 0xff7bb5, 0x5bb8ff, 0x4fd18b, 0xffd96b][i]).setDepth(7000)); }
    }
  }

  /* ---------- personagens ---------- */
  criarPersonagem(id, x, y, nome, look, eu) {
    const sp = this.add.sprite(x, y, "__DEFAULT").setOrigin(0.5, 0.9).setScale(2); sp.ch = { id, look: Object.assign(LQSprites.LOOK0(), look), can: {}, dir: "d", t: 0 };
    for (const anim of ["idle", "run"]) for (const d of DIRS4) {
      const key = `c_${id}_${anim}_${d}`, c = document.createElement("canvas"); c.width = 128; c.height = 32; LQSprites.drawSheet(c, sp.ch.look, anim, d);
      const tx = this.textures.addCanvas(key, c); for (let i = 0; i < 4; i++) tx.add(i, 0, i * 32, 0, 32, 32); sp.ch.can[key] = c;
    }
    sp.setTexture(`c_${id}_idle_d`, 0);
    sp.rot = this.add.text(x, y - 56, nome, { fontFamily: "Inter, sans-serif", fontSize: "10px", fontStyle: "600", color: eu ? sp.ch.look.nameColor : "#fff", stroke: "#0e1117", strokeThickness: 3 }).setOrigin(0.5).setDepth(7500);
    sp.sub = this.add.text(x, y - 46, "", { fontFamily: "Silkscreen, monospace", fontSize: "8px", color: "#c9d3e6", stroke: "#0e1117", strokeThickness: 3 }).setOrigin(0.5).setDepth(7500);
    return sp;
  }
  refazer(sp) { for (const k in sp.ch.can) { const [, , anim, d] = k.split("_"); LQSprites.drawSheet(sp.ch.can[k], sp.ch.look, anim, d); const t = this.textures.get(k); t.source[0].update(); } }
  aplicarLook() {
    if (!this.eu) return; const L = S.look; this.eu.ch.look = L; this.refazer(this.eu);
    this.eu.rot.setColor(L.nameColor || "#ffb020").setText(S.nome); this.eu.sub.setText(L.title ? "· " + L.title + " ·" : "");
    this.atualizarPet(); this.auraCor = { none: null, amber: 0xffb020, cyan: 0x5bf0ff, pink: 0xff7bb5, violet: 0xb18cff, rainbow: "rainbow" }[L.aura] || null;
    this.aura.setVisible(!!this.auraCor);
  }
  /* ---------- pet ---------- */
  criarPet(x, y) { this.petSh = this.add.ellipse(x, y + 18, 18, 6, 0x000000, 0.25).setDepth(4999); this.pet = this.add.sprite(x, y, "dr_delivery_2").setDepth(5000); this.petTxt = this.add.text(0, -20, "", { fontFamily: "Inter, sans-serif", fontSize: "10px", color: "#e9edf4", backgroundColor: "#161b25", padding: { x: 5, y: 3 } }).setOrigin(0.5).setDepth(5001).setVisible(false); this.petKey = ""; }
  atualizarPet() {
    const L = S.look, P = PETS[L.pet] || PETS.delivery, tint = parseInt((L.petColor || "#ffffff").replace("#", ""), 16);
    if (P.tp === "drone") { this.pet.setTexture("dr_" + (L.pet) + "_2").setScale(2.6).setOrigin(0.5, 0.5).clearTint(); if (tint !== 0xffffff) this.pet.setTint(tint); }
    else if (P.tp === "cat") { this.pet.setTexture("u_cat").setScale(2).setOrigin(0.5, 0.8).clearTint(); if (tint !== 0xffffff) this.pet.setTint(tint); }
    else { this.pet.setTexture("cow", 3).setScale(1.6).setOrigin(0.5, 0.8).clearTint(); if (tint !== 0xffffff) this.pet.setTint(tint); }
    this.petNome = L.petName || "Jarvis";
  }

  /* ---------- criaturas ---------- */
  criarBichos() {
    this.bichos = [];
    const vaca = (n, x, y) => { const sp = this.add.sprite(x, y, "cow", 3).setOrigin(0.5, 0.85).setScale(2); const sh = this.add.ellipse(x, y, 44, 12, 0x000000, 0.2).setDepth(1.6); this.bichos.push({ tipo: "vaca", nome: n, sp, sh, alvo: null, espera: Math.random() * 3000, area: [19, 55, 35, 58], t: 0, v: 28 }); };
    vaca("Mimosa", 24 * TS, 56 * TS); vaca("Estrela", 30 * TS, 57 * TS); vaca("Malhada", 21 * TS, 58 * TS - 10);
    const gato = this.add.sprite(26 * TS, 52 * TS, "u_cat").setOrigin(0.5, 0.9).setScale(2); this.bichos.push({ tipo: "gato", nome: "Pixel", sp: gato, sh: this.add.ellipse(26 * TS, 52 * TS, 26, 8, 0x000000, 0.2).setDepth(1.6), alvo: null, espera: 1000, area: [16, 49, 56, 58], t: 0, v: 44 });
    this.bichos.forEach((b) => { b.sp.setDepth(b.sp.y); });
  }
  criarDrones() {
    this.drones = []; const rotas = [[[10, 10], [40, 10], [40, 22], [12, 22]], [[50, 8], [68, 8], [68, 24], [50, 24]], [[10, 36], [44, 36], [60, 36], [86, 36]], [[8, 54], [48, 52], [88, 55], [48, 57]]];
    rotas.forEach((r, i) => { const sp = this.add.image(r[0][0] * TS, r[0][1] * TS, "dr_" + (i % 2 ? "camera" : "delivery") + "_2").setScale(2.4).setDepth(8600); const sh = this.add.ellipse(sp.x, sp.y + 26, 20, 7, 0x000000, 0.2).setDepth(8590); this.drones.push({ sp, sh, r, i: 0, bob: Math.random() * 6 }); });
  }
  moverBicho(b, dt) {
    const sp = b.sp; b.t += dt; let andando = false;
    if (b.espera > 0) b.espera -= dt;
    else if (!b.alvo) { const [x0, y0, x1, y1] = b.area; for (let k = 0; k < 8; k++) { const tx = x0 + Math.random() * (x1 - x0), ty = y0 + Math.random() * (y1 - y0); if (livre[gi(Math.floor(tx), Math.floor(ty))] && !this.agua_(tx, ty)) { b.alvo = [tx * TS, ty * TS]; break; } } if (!b.alvo) b.espera = 800; }
    if (b.alvo) { const dx = b.alvo[0] - sp.x, dy = b.alvo[1] - sp.y, d = Math.hypot(dx, dy); if (d < 4) { b.alvo = null; b.espera = 1500 + Math.random() * 4000; } else { const nx = sp.x + dx / d * b.v * dt / 1000, ny = sp.y + dy / d * b.v * dt / 1000; if (livre[gi(Math.floor(nx / TS), Math.floor(ny / TS))]) { sp.x = nx; sp.y = ny; andando = true; if (Math.abs(dx) > 2) sp.setFlipX(b.tipo === "vaca" ? dx > 0 : dx > 0); } else { b.alvo = null; b.espera = 600; } } }
    if (b.tipo === "vaca") sp.setFrame(andando ? [0, 1, 2, 1][Math.floor(b.t / 170) % 4] : [3, 4][Math.floor(b.t / 900) % 2]); else if (!andando) sp.y += 0;
    sp.setDepth(sp.y); b.sh.setPosition(sp.x, sp.y - 2); b.andando = andando;
  }
  agua_(tx, ty) { const [x0, y0, x1, y1] = this.agua; return tx >= x0 - 1 && tx <= x1 + 1 && ty >= y0 - 1 && ty <= y1 + 1; }
  visualImp(e) {
    const p = e.est, c = { ocioso: 0x8a93a6, imprimindo: 0x4fd18b, pronto: 0x5bb8ff, erro: 0xff6b5b }[p.estado]; e.luz.setFillStyle(c); e.mon.setVisible(p.estado === "erro");
    e.bar.width = p.estado === "imprimindo" ? (e.w * TS - 40) * p.prog : p.estado === "pronto" ? e.w * TS - 40 : 0; e.bar.setFillStyle(p.estado === "pronto" ? 0x5bb8ff : 0x4fd18b); e.noz.setVisible(p.estado === "imprimindo");
  }
  irPara(tx, ty) { const sx = Math.floor(this.eu.x / TS), sy = Math.floor(this.eu.y / TS); const c = caminho(sx, sy, tx, ty); this.caminhoAtual = c || []; }
  vetor() {
    let x = 0, y = 0; const t = this.teclas;
    if (t.A.isDown || t.LEFT.isDown) x -= 1; if (t.D.isDown || t.RIGHT.isDown) x += 1; if (t.W.isDown || t.UP.isDown) y -= 1; if (t.S.isDown || t.DOWN.isDown) y += 1;
    if (!x && !y && window.__joy && (Math.abs(window.__joy.x) > 0.2 || Math.abs(window.__joy.y) > 0.2)) { x = window.__joy.x; y = window.__joy.y; }
    const l = Math.hypot(x, y); return l ? [x / l, y / l] : [0, 0];
  }
  mover(sp, dx, dy, dt, colide = true) {
    const v = (sp === this.eu ? velJogador() : 150) * dt / 1000, r = 9; let nx = sp.x + dx * v, ny = sp.y + dy * v;
    const ok = (x, y) => { for (const [ax, ay] of [[-r, -4], [r, -4], [-r, 6], [r, 6]]) { const tx = Math.floor((x + ax) / TS), ty = Math.floor((y + ay) / TS); if (tx < 0 || ty < 0 || tx >= W || ty >= H || !livre[gi(tx, ty)]) return false; } return true; };
    if (!colide || ok(nx, sp.y)) sp.x = nx; if (!colide || ok(sp.x, ny)) sp.y = ny;
  }
  apresentacao() { this.dicas = [["Bem-vindo! Pegue um rolo e componentes no Almoxarifado.", () => true], ["Fatie uma receita na Escrivaninha de Fatiamento.", () => !S.conq.fat], ["Leve a receita e um rolo a uma impressora ociosa.", () => !S.conq.print && tem("rec_capa") > 0], ["Peças prontas? Monte o SKU na Bancada.", () => tem("peca_capa") > 1], ["SKU montado: entregue no Portal MEGA e ganhe moedas.", () => S.inv.some((x) => ITENS[x.id].r === "e")], ["Que tal uma pausa? O café dá um bônus pequeno de XP.", () => S.entregas >= 2 && !S.conq.cafe], ["Quer mudar o visual? Aperte V para abrir o guarda-roupa.", () => S.entregas >= 1]]; }
  /* anima o boneco: direcao + corrida/parado */
  animar(sp, t, vx, vy, andando) {
    const ch = sp.ch; if (andando) { ch.dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? "l" : "r") : (vy < 0 ? "u" : "d"); }
    const anim = andando ? "run" : "idle", f = andando ? Math.floor(t / 115) % 4 : Math.floor(t / 320) % 4;
    sp.setTexture(`c_${ch.id}_${anim}_${ch.dir}`, f);
  }
  trilha(x, y, tp) {
    if (tp === "dust") { const c = this.add.circle(x + Phaser.Math.Between(-4, 4), y - 2, Phaser.Math.Between(3, 5), 0xd7cdb8, 0.55).setDepth(y - 1); this.tweens.add({ targets: c, alpha: 0, scale: 2, y: y - 10, duration: 520, onComplete: () => c.destroy() }); }
    if (tp === "sparks") { const c = this.add.rectangle(x + Phaser.Math.Between(-8, 8), y - Phaser.Math.Between(0, 10), 3, 3, [0xffd24a, 0xff8a3d, 0xffffff][Phaser.Math.Between(0, 2)]).setDepth(y + 1); this.tweens.add({ targets: c, alpha: 0, y: c.y - 16, x: c.x + Phaser.Math.Between(-6, 6), duration: 600, onComplete: () => c.destroy() }); }
    if (tp === "hearts") { const c = this.add.text(x + Phaser.Math.Between(-8, 8), y - 20, "♥", { fontSize: "12px", color: "#ff7bb5", stroke: "#0e1117", strokeThickness: 2 }).setOrigin(0.5).setDepth(y + 1); this.tweens.add({ targets: c, alpha: 0, y: c.y - 22, duration: 900, onComplete: () => c.destroy() }); }
    if (tp === "prints") { const c = this.add.ellipse(x + Phaser.Math.Between(-5, 5), y, 6, 4, 0x2b3141, 0.45).setDepth(2); this.tweens.add({ targets: c, alpha: 0, duration: 1600, onComplete: () => c.destroy() }); }
    if (tp === "filament") { const c = this.add.rectangle(x + Phaser.Math.Between(-6, 6), y - 2, 8, 2, [0xe0483c, 0x3a8bff, 0x4fd18b, 0xffb020][Phaser.Math.Between(0, 3)]).setDepth(y - 1); this.tweens.add({ targets: c, alpha: 0, angle: 30, duration: 900, onComplete: () => c.destroy() }); }
  }
  update(t, dt) {
    if (!this.eu) return; const eu = this.eu, L = S.look;
    // movimento do jogador
    let [vx, vy] = aberto || !window.__ativo ? [0, 0] : this.vetor();
    if (vx || vy) { this.caminhoAtual = []; this.mover(eu, vx, vy, dt); }
    else if (this.caminhoAtual.length && !aberto) { const [px, py] = this.caminhoAtual[0], tx = px * TS + TS / 2, ty = py * TS + TS / 2, d = Math.hypot(tx - eu.x, ty - eu.y); if (d < 5) this.caminhoAtual.shift(); else { const ux = (tx - eu.x) / d, uy = (ty - eu.y) / d; this.mover(eu, ux, uy, dt, false); vx = ux; vy = uy; } }
    const andando = !!(vx || vy); this.animar(eu, t, vx, vy, andando); eu.setDepth(eu.y + 2); eu.rot.setPosition(eu.x, eu.y - 62); eu.sub.setPosition(eu.x, eu.y - 52);
    // aura e rastro
    if (this.auraCor) { const cor = this.auraCor === "rainbow" ? Phaser.Display.Color.HSVToRGB((t / 2500) % 1, 0.6, 1).color : this.auraCor; this.aura.setPosition(eu.x, eu.y - 2).setFillStyle(cor, 0.28 + Math.sin(t / 300) * 0.08).setScale(1 + Math.sin(t / 420) * 0.08).setDepth(eu.y - 1); }
    this.trilhaT -= dt; if (andando && L.trail && L.trail !== "none" && this.trilhaT <= 0) { this.trilhaT = L.trail === "prints" ? 260 : 90; this.trilha(eu.x, eu.y, L.trail); }
    // pet
    const P = PETS[L.pet] || PETS.delivery, alvoX = eu.x - 30, alvoY = eu.y - (P.tp === "drone" ? 26 : -2);
    const px0 = this.pet.x; this.pet.x += (alvoX - this.pet.x) * 0.06; this.pet.y += (alvoY + (P.tp === "drone" ? Math.sin(t / 260) * 4 : Math.abs(Math.sin(t / 200)) * -(andando ? 3 : 0)) - this.pet.y) * 0.07; if (Math.abs(this.pet.x - px0) > 0.08) this.pet.setFlipX(P.tp === "drone" ? this.pet.x < px0 : P.tp === "cow" ? this.pet.x > px0 : this.pet.x > px0);
    if (P.tp === "cow") this.pet.setFrame(Math.abs(this.pet.x - px0) > 0.2 ? [0, 1, 2, 1][Math.floor(t / 170) % 4] : 3);
    this.pet.setDepth(P.tp === "drone" ? 7000 : this.pet.y + 4); this.petSh.setPosition(this.pet.x, (P.tp === "drone" ? eu.y + 4 : this.pet.y + 10)).setVisible(P.tp === "drone").setDepth(eu.y - 2); this.petTxt.setPosition(this.pet.x, this.pet.y - 26);
    this.dicaT += dt; if (this.dicaT > 22000 && !aberto) { const d = this.dicas.find((x, i) => !this.tipsFeitas[i] && x[1]() && (this.tipsFeitas[i] = 1)); this.dicaT = 0; if (d) { this.petTxt.setText((this.petNome || "Jarvis") + ": " + d[0]).setVisible(true); this.time.delayedCall(5200, () => this.petTxt.setVisible(false)); } }
    // impressoras
    for (const e of IMPRESSORAS) { const p = e.est; if (p.estado === "imprimindo") { p.prog = Math.min(1, (performance.now() - p.t0) / p.dur); e.noz.x = e.x * TS + 26 + (Math.sin(t / 140 + e.x) * 0.5 + 0.5) * 36; if (p.prog >= p.falhaEm && p.falhaEm <= 1) { p.estado = "erro"; p.falhaEm = 2; if (!p.dono) { S.cleanRun = 0; feed(`Falha na ${e.nome.slice(-3)}: spaghetti!`, "err"); } else this.time.delayedCall(9000, () => { if (p.estado === "erro" && p.dono) { p.estado = "ocioso"; p.dono = null; e.visual(); } }); e.visual(); } else if (p.prog >= 1) { p.estado = "pronto"; if (!p.dono) { if (S.cleanRun < 5) S.cleanRun++; feed(`${e.nome.slice(-3)} terminou: recolha as peças`, "ok"); } else this.time.delayedCall(7000, () => { if (p.estado === "pronto" && p.dono) { p.estado = "ocioso"; p.dono = null; e.visual(); } }); e.visual(); } else { e.bar.width = (e.w * TS - 40) * p.prog; } } if (p.estado === "erro") e.mon.setAlpha(0.7 + Math.sin(t / 120) * 0.3); }
    // bots
    for (const b of this.bots) { b.espera -= dt; if (!b.cam.length && b.espera <= 0) { const ro = b.bot.rota, ch = ro[b.rota++ % ro.length]; let alvo = ST.find((s) => s.key === ch || s.id === ch); if (ch === "forjas") { const livres = IMPRESSORAS.filter((e) => e.est.estado === "ocioso"); alvo = livres.length ? livres[(Math.random() * livres.length) | 0] : IMPRESSORAS[(Math.random() * 11) | 0]; } if (alvo) { const c = caminho(Math.floor(b.x / TS), Math.floor(b.y / TS), Math.floor(alvo.cx / TS), Math.floor((alvo.cy + alvo.h * TS / 2 + 12) / TS)); b.cam = c || []; b.alvo = alvo; b.acao = "indo: " + alvo.nome.replace("Impressora ", "").replace("Prateleiras do ", ""); } b.espera = 6000 + Math.random() * 6000; }
      let bx = 0, by = 0; if (b.cam.length) { const [px, py] = b.cam[0], tx = px * TS + TS / 2, ty = py * TS + TS / 2, d = Math.hypot(tx - b.x, ty - b.y); if (d < 4) { b.cam.shift(); if (!b.cam.length) this.botAgir(b); } else { bx = (tx - b.x) / d; by = (ty - b.y) / d; this.mover(b, bx, by, dt * 0.85, false); } }
      this.animar(b, t + b.ch.id.length * 37, bx, by, !!(bx || by)); b.setDepth(b.y + 2); b.rot.setPosition(b.x, b.y - 62); b.sub.setPosition(b.x, b.y - 52); }
    for (const b of this.bichos) this.moverBicho(b, dt);
    for (const d of this.drones) { const [tx, ty] = d.r[d.i % d.r.length], X = tx * TS, Y = ty * TS, dx = X - d.sp.x, dy = Y - d.sp.y, dd = Math.hypot(dx, dy); if (dd < 8) d.i++; else { d.sp.x += dx / dd * 60 * dt / 1000; d.sp.y += dy / dd * 60 * dt / 1000; d.sp.setFlipX(dx > 0); } d.sp.setY(d.sp.y + Math.sin(t / 240 + d.bob) * 0.25); d.sh.setPosition(d.sp.x, d.sp.y + 34); }
    for (let i = 0; i < this.brilhos.length; i++) this.brilhos[i].setAlpha(0.35 + 0.4 * Math.abs(Math.sin(t / 700 + i)));
    if (this.portal) this.portal.setAlpha(0.25 + 0.2 * Math.sin(t / 400));
    // interação mais próxima
    this.proxTick += dt; if (this.proxTick > 90) { this.proxTick = 0; let melhor = null, d0 = 1e9; for (const s of ST) { const dx = eu.x - s.cx, dy = eu.y - s.cy, d = Math.hypot(Math.max(0, Math.abs(dx) - s.w * TS / 2), Math.max(0, Math.abs(dy) - s.h * TS / 2)); if (d < s.range * TS && d < d0) { d0 = d; melhor = s; } }
      let bicho = null; for (const b of this.bichos) { const d = Math.hypot(eu.x - b.sp.x, eu.y - b.sp.y); if (d < 60 && d < d0) { d0 = d; bicho = b; } }
      const alvo = bicho ? { tipo: "bicho", b: bicho, nome: bicho.nome } : melhor; this.acaoAtual = alvo; const bt = $("#acao");
      if (alvo && !aberto) { bt.hidden = false; bt.textContent = bicho ? `Fazer carinho: ${bicho.nome}` : melhor.tipo === "imp" ? `${melhor.est.estado === "pronto" ? "Recolher" : melhor.est.estado === "erro" ? "Limpar falha" : melhor.est.estado === "imprimindo" ? "Ver andamento" : "Usar"}: ${melhor.nome.slice(-3)}` : `Interagir: ${melhor.nome}`;
        if (bicho) this.realce.setVisible(false); else this.realce.setVisible(true).setPosition(melhor.x * TS - 2, melhor.y * TS - 2).setSize(melhor.w * TS + 4, melhor.h * TS + 4); } else { bt.hidden = true; this.realce.setVisible(false); } }
    // noite e minimapa
    const h = new Date().getHours() + new Date().getMinutes() / 60; this.noite.setAlpha(h >= 20 || h < 5.5 ? 0.3 : h >= 18 ? 0.12 : h < 7 ? 0.1 : 0);
    this.mmT += dt; if (this.mmT > 250) { this.mmT = 0; this.mini(); this.presenca(); questHud(); }
    this.guiar(t); this.mobsTick(t);
  }
  botAgir(b) {
    const a = b.alvo; if (!a) return;
    if (a.tipo === "imp") { const p = a.est; if (p.estado === "ocioso") { p.estado = "imprimindo"; p.dono = b.bot.n; p.t0 = performance.now(); p.dur = 15000 + Math.random() * 15000; p.prog = 0; p.falhaEm = Math.random() < 0.1 ? 0.5 : 2; a.visual(); b.acao = "imprimindo na " + a.nome.slice(-3); } else b.acao = "esperando a " + a.nome.slice(-3); return; }
    b.acao = { mega: "entregando", bancada: "montando", fatia: "fatiando", almox: "no almoxarifado", cafe: "no café", loja: "na lojinha", obg: "no mural", proto: "prototipando", enferm: "na enfermaria" }[a.tipo] || "por aqui";
    if (a.tipo === "mega" && Math.random() < 0.6) { raidDano(b.bot.n, 25); if (!conectado()) feed(`${b.bot.n} entregou um SKU`, "ok"); hud(); }
    if (a.tipo === "obg" && Math.random() < 0.5) { S.obg++; if (!conectado()) feed(`${b.bot.n} agradeceu você`, "ok"); }
  }
  mini() {
    const c = this.minimapa, sx = 192 / W, sy = 128 / H; if (!this.mmBase) { const cv = document.createElement("canvas"); cv.width = 192; cv.height = 128; const x = cv.getContext("2d"); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const t = grade[gi(i, j)]; x.fillStyle = t === T.MURO ? "#2f3850" : t === T.GRAMA ? "#244b2c" : t === T.PATIO ? (this.caminhos[gi(i, j)] || this.plaza[gi(i, j)] ? "#6a6f7c" : "#2f6b3c") : "#5a6478"; x.fillRect(i * sx, j * sy, sx + 0.5, sy + 0.5); } this.mmBase = cv; }
    c.drawImage(this.mmBase, 0, 0); for (const s of ST) { c.fillStyle = s.tipo === "imp" ? (s.est.estado === "erro" ? "#ff6b5b" : s.est.estado === "imprimindo" ? "#4fd18b" : s.est.estado === "pronto" ? "#5bb8ff" : "#8a93a6") : "#ffb020"; c.fillRect(s.x * sx, s.y * sy, Math.max(2, s.w * sx), Math.max(2, s.h * sy)); }
    for (const b of this.bots) { c.fillStyle = b.bot.cor; c.fillRect(b.x / TS * sx - 1, b.y / TS * sy - 1, 3, 3); } c.fillStyle = "#fff"; c.fillRect(this.eu.x / TS * sx - 2, this.eu.y / TS * sy - 2, 5, 5);
  }
  presenca() { const el = $("#pres"); const h = `<h4>No lab agora</h4><ul><li><span class="dot" style="background:${esc(S.look.nameColor || "#ffb020")}"></span><b>${esc(S.nome)}</b> <span class="at">você</span></li>${this.bots.map((b) => `<li><span class="dot" style="background:${b.bot.cor}"></span><b style="font-weight:600">${b.bot.n}</b> <span class="at">${esc(b.acao || "chegando")}</span></li>`).join("")}</ul>`; if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; } }
}

