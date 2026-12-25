/* DESENHO 3D, TOQUE, ABAS E DIÁRIO */
import * as THREE from 'three';
import { Montador, Bx, Cy, matToon, geoCorpo, geoCabeca, geoItem, irma, CABECAS, U, QUADRIL, PESCOCO, hexRGB } from './boneco.js';
import { modelos } from './modelos.js';
import { criarSom } from './som.js';
{
const $ = id => document.getElementById(id);
const som = criarSom($('som'));
const CHAVE = 'similha-v4', PREF = 'similha-mundo';
const tela = $('tela'), rotulos = $('rotulos'), c = rotulos.getContext('2d');
let vel = 1, pausado = false, acc = 0, antes = 0;
let sel = 0, segue = false, aba = 'tudo', visto = 0, baloes = [], mirando = '';
const esc = t => String(t).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const hex = i => CORES[i][1];
const bola = i => `<i class="cor" style="background:${hex(+i)}"></i>`;
const bandeira = i => `<i class="bandeira" style="background:${hex(+i)}"></i>`;

/* ---------- cena ---------- */
const ESC = 1.7;
const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // as cores já vão prontas
const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 1, 3000);
const cru = h => new THREE.Color().setRGB(...hexRGB(h), THREE.LinearSRGBColorSpace);
cena.background = new THREE.Color();
U.uNev.value.set(500, 1400); U.uLarg.value = .03;
const mundoX = x => (x - W / 2) * ESC, mundoZ = y => (y - H / 2) * ESC;
const MAT = matToon(), MAT_CONT = matToon({ contorno: true });
const M3 = modelos(Montador, Bx, Cy, THREE);

/* ---------- chão e mar ---------- */
const ALT = [-1.3, .25, .75, .95, 1.7, -.7];
let cantos, chao;
// no continente a beirada do mapa continua a terra de dentro, até o horizonte
const dentro = (x, y) => T.mundo === 'continente' ? [clamp(x, 2, W - 3), clamp(y, 2, H - 3)] : [x, y];
const tileVis = (x, y) => { const [a, b] = dentro(x, y); return a < 0 || b < 0 || a >= W || b >= H ? 0 : T.t[b * W + a]; };
const altTile = (x, y) => { const t = tileVis(x, y); if (!t) return ALT[0]; const [a, b] = dentro(x, y); return ALT[t] + T.relevo[b * W + a]; };
function altura(x, y) {
  const ix = clamp(x | 0, 0, W - 1), iy = clamp(y | 0, 0, H - 1), fx = clamp(x - ix, 0, 1), fy = clamp(y - iy, 0, 1);
  const h = (a, b) => cantos[b * (W + 1) + a];
  return (h(ix, iy) * (1 - fx) + h(ix + 1, iy) * fx) * (1 - fy) + (h(ix, iy + 1) * (1 - fx) + h(ix + 1, iy + 1) * fx) * fy;
}
function geoChao() {
  cantos = new Float32Array((W + 1) * (H + 1));
  for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) cantos[y * (W + 1) + x] = (altTile(x - 1, y - 1) + altTile(x, y - 1) + altTile(x - 1, y) + altTile(x, y)) / 4;
  const P = [], C = [], I = [];
  const paletas = [['#d9c58c', '#f0d48a', '#8cc152', '#6aa848', '#a9a393', '#4fb3d0'], ['#d9c58c', '#f0d48a', '#e2c57a', '#cfae63', '#c09a72', '#4fb3d0'], ['#d9c58c', '#e8e2cc', '#eef3f6', '#d5e3e4', '#b9c2cc', '#8fd0e6']].map(p => p.map(hexRGB));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = tileVis(x, y);
    if (!t && ![-1, 0, 1].some(dy => [-1, 0, 1].some(dx => altTile(x + dx, y + dy) > 0))) continue;
    const [ix, iy] = dentro(x, y), cores = paletas[T.bioma[iy * W + ix]];
    const v = (a, b) => [mundoX(a), cantos[b * (W + 1) + a], mundoZ(b)];
    const sujo = 1 - ((Math.imul(y * W + x, 2654435761) >>> 24) / 255) * .1;
    for (const p of [v(x, y), v(x, y + 1), v(x + 1, y), v(x + 1, y), v(x, y + 1), v(x + 1, y + 1)]) { P.push(...p); C.push(...cores[t]); I.push(7, 0, sujo); }
  }
  if (T.mundo === 'continente') { // o resto do continente, até onde a vista alcança: a mesma terra espelhada, sem gente
    const M = 96, espelha = (v, n) => { const ini = 2, tam = n - 4, m = (((v - ini) % (2 * tam)) + 2 * tam) % (2 * tam); return ini + (m < tam ? m : 2 * tam - 1 - m); };
    for (let y = -M; y < H + M; y += 2) for (let x = -M; x < W + M; x += 2) {
      if (x >= 0 && y >= 0 && x < W && y < H) continue;
      const a = espelha(x, W), b = espelha(y, H), t = T.t[b * W + a]; if (!t) continue;
      const cor = paletas[T.bioma[b * W + a]][t], h = t === RIO ? -.2 : ALT[t] + T.relevo[b * W + a], x0 = mundoX(x), x1 = mundoX(x + 2), z0 = mundoZ(y), z1 = mundoZ(y + 2);
      for (const p of [[x0, h, z0], [x0, h, z1], [x1, h, z0], [x1, h, z0], [x0, h, z1], [x1, h, z1]]) { P.push(...p); C.push(...cor); I.push(7, 0, .96); }
    }
  }
  const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n);
  g.setAttribute('position', F(P, 3)); g.setAttribute('uv', F(new Array(P.length / 3 * 2).fill(0), 2));
  g.setAttribute('aOut', F(new Array(P.length).fill(0), 3)); g.setAttribute('aInfo', F(I, 3)); g.setAttribute('aCor', F(C, 3));
  return g;
}
function texMar() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(150,215,225,1)'; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const x = (i * 97) % 210, y = (i * 61) % 240 + 8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 7, x + 44, y); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(90, 90); t.anisotropy = 4; return t;
}
const mar = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: texMar() }));
cena.add(mar);
const chuva = (() => {
  const N = 1400, P = new Float32Array(N * 6), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xdff3ff, transparent: true, opacity: .55 })); m.frustumCulled = false; m.visible = false; cena.add(m);
  return { m, P, N, s: Array.from({ length: N }, () => [Math.random(), Math.random(), Math.random()]) };
})();

/* ---------- peças repetidas ---------- */
class Lote {
  constructor(geo, cap, { mat = MAT, cont = MAT_CONT, atribs = [], cor = false } = {}) {
    const g = geo.attributes.aOut ? irma(geo) : geo; this.A = {};
    for (const [k, t] of atribs) { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * t), t); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); this.A[k] = a; }
    this.m = new THREE.InstancedMesh(g, mat, cap); this.m.frustumCulled = false; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.cap = cap; this.n = 0; cena.add(this.m);
    if (cont) { this.c = new THREE.InstancedMesh(g, cont, cap); this.c.instanceMatrix = this.m.instanceMatrix; this.c.frustumCulled = false; cena.add(this.c); }
    if (cor) this.m.setColorAt(0, new THREE.Color());
  }
  por(mat, cor) { if (this.n >= this.cap) return -1; this.m.setMatrixAt(this.n, mat); if (cor) this.m.setColorAt(this.n, cor); return this.n++; }
  fechar(perto) { this.m.count = this.n; if (this.c) { this.c.count = this.n; this.c.visible = perto && this.n > 0; } this.m.visible = this.n > 0; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; for (const k in this.A) this.A[k].needsUpdate = true; }
}
const L = {};
function criarLotes() {
  const MAXG = CONFIG.popMaxima + 20, liso = o => ({ mat: new THREE.MeshBasicMaterial({ color: 0xffffff, ...o }), cont: null, cor: true });
  const corpoM = matToon({ corpo: true }), corpoC = matToon({ corpo: true, contorno: true }), cabM = matToon({ cabeca: true }), cabC = matToon({ cabeca: true, contorno: true });
  const aK = [0, 1, 2, 3, 4, 5].map(i => ['aK' + i, 4]), aCab = [['aPele', 3], ['aCabelo', 3], ['aAcess', 3], ['aAba', 3], ['aExpr', 1]];
  L.coqueiro = new Lote(M3.coqueiro, 6000); L.arvore = new Lote(M3.arvore, 9000); L.toco = new Lote(M3.toco, 3000);
  L.fruta = new Lote(M3.moita, 1200); L.pedra = new Lote(M3.rocha, 2500);
  for (const k of ['fogueira', 'palhoca', 'taipa', 'sobrado', 'estaleiro', 'forno', 'cercado', 'poco', 'mina', 'forja', 'estabulo', 'moinho', 'pas', 'muro', 'torre', 'escola', 'igreja', 'mercado', 'quartel', 'porto', 'farol', 'castelo', 'andaime']) L[k] = new Lote(M3[k], ['muro', 'torre'].includes(k) ? 500 : 200);
  L.rocado = new Lote(M3.rocado, 400, { cont: null }); L.broto = new Lote(M3.broto, 400); L.maduro = new Lote(M3.maduro, 400); L.cruz = new Lote(M3.cruz, 100); L.coroa = new Lote(M3.coroa, 12);
  for (const k of ['cavalo', 'boi', 'cabra', 'porco', 'galinha']) L[k] = new Lote(M3[k], 300);
  for (const k of ['jangada', 'canoa', 'veleiro', 'caravela']) L[k] = new Lote(M3[k], 30);
  for (const k of ['lanca', 'espada', 'arcoA', 'capacete', 'peitoral']) L[k] = new Lote(M3[k], MAXG);
  L.pau = new Lote(geoItem('taco'), MAXG);
  L.pano = new Lote(M3.pano, 500, liso({ side: THREE.DoubleSide })); L.mastro = new Lote(M3.mastro, 500);
  L.vela = new Lote(M3.vela, 30, liso({ side: THREE.DoubleSide }));
  L.fogo = new Lote(M3.chama, 500, liso()); L.luz = new Lote(M3.janela, 600, liso()); L.feixe = new Lote(M3.feixe, 8, liso({ transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }));
  L.fumaca = new Lote(M3.bola, 400, liso({ transparent: true, opacity: .4, depthWrite: false })); L.raio = new Lote(M3.raio, 8, liso()); L.nuvem = new Lote(M3.bola, 60, liso({ transparent: true, opacity: .4, depthWrite: false }));
  L.corpo = new Lote(geoCorpo(false), MAXG, { mat: corpoM, cont: corpoC, atribs: aK }); L.peito = new Lote(geoCorpo(true), MAXG, { mat: corpoM, cont: corpoC, atribs: aK });
  L.cab = CABECAS.map(v => new Lote(geoCabeca(v), MAXG, { mat: cabM, cont: cabC, atribs: aCab }));
  L.sombra = new Lote(new THREE.CircleGeometry(.6, 12).rotateX(-Math.PI / 2), MAXG + 300, { mat: new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28, depthWrite: false }), cont: null });
  L.anel = new Lote(new THREE.RingGeometry(.66, .86, 20).rotateX(-Math.PI / 2), MAXG, liso());
}
const todos = () => Object.values(L).flat();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _n = new THREE.Matrix4();
const matriz = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));
const chaoEm = (x, y) => altura(x + .5, y + .5);

function montarCena() {
  T.mundo = S.mundo.tipo;
  if (chao) { cena.remove(chao); chao.geometry.dispose(); }
  chao = new THREE.Mesh(geoChao(), MAT); chao.frustumCulled = false; cena.add(chao);
}

/* ---------- gente ---------- */
const PELES = ['#e5b48f', '#cf9670', '#b47a55', '#94603d', '#76472a', '#f3cfae'].map(hexRGB);
const CABELOS = ['#1b1410', '#2e1f14', '#4a3020', '#6b4a2b', '#a87b47', '#111111'].map(hexRGB);
const PALHA = hexRGB('#c7a667'), PALHA2 = hexRGB('#9c7c42'), GRISALHO = hexRGB('#c9c5bd'), FERRO = hexRGB('#b9c2c9'), BOTA = hexRGB('#2b2420');
const visual = new Map();
const _b = new THREE.Matrix4(), _l = new THREE.Matrix4(), _r = new THREE.Matrix4(), _r2 = new THREE.Matrix4(), PK = new Float32Array(24);
const bracoM = ang => _l.makeTranslation(.41, .66, 0).multiply(_r.makeRotationZ(.08)).multiply(_r2.makeRotationX(ang)).multiply(_r.makeTranslation(-.41, -.66, 0));
// desenha uma pessoa em qualquer lugar; devolve a altura da cabeça
function corpo(p, povo, wx, chaoY, wz, face, pose, s) {
  const { be = 0, bd = 0, pE = 0, pD = 0, incl = 0, deita = 0, expr = 0, pulo = 0 } = pose;
  _b.makeRotationY(face);
  _b.premultiply(_r.makeTranslation(wx, chaoY + (deita ? .28 : QUADRIL * s + pulo), wz));
  _b.multiply(_r.makeRotationX(deita ? -Math.PI / 2 : incl)); _b.multiply(_r.makeScale(s, s, s));
  const pele = PELES[p.id % PELES.length], cor = hexRGB(hex(p.cor)), veste = p.roupa;
  const soldado = p.soldado && povo, ferro = soldado && sabe(povo, 'armadura');
  const camisa = ferro ? FERRO : veste ? cor : PALHA, berm = veste ? (povo && sabe(povo, 'forja') ? hexRGB(hex(povo.cor)).map(q => q * .5 + .05) : cor.map(q => q * .55 + .04)) : PALHA2;
  const lote = veste || p.sexo === 'F' ? L.corpo : L.peito;
  let o = 0; for (const q of [pele, berm, pele, veste ? BOTA : pele, camisa, camisa]) { PK[o++] = q[0]; PK[o++] = q[1]; PK[o++] = q[2]; }
  PK[18] = be; PK[19] = bd; PK[20] = pE; PK[21] = pD; PK[22] = 0; PK[23] = 0;
  const i = lote.por(_b); if (i < 0) return;
  for (let q = 0; q < 6; q++) lote.A['aK' + q].array.set(PK.subarray(q * 4, q * 4 + 4), i * 4);
  const estilo = p.sexo === 'F' ? [5, 5, 2, 5][p.id % 4] : [1, 0, 2, 1][p.id % 4];
  _n.copy(_b).multiply(_l.makeTranslation(0, PESCOCO, 0));
  const cab = L.cab[estilo], j = cab.por(_n);
  if (j >= 0) {
    cab.A.aPele.array.set(pele, j * 3); cab.A.aCabelo.array.set(idade(p) > 52 ? GRISALHO : CABELOS[(p.id * 7) % CABELOS.length], j * 3);
    cab.A.aAcess.array.set(cor, j * 3); cab.A.aAba.array.set(cor, j * 3); cab.A.aExpr.array[j] = expr;
  }
  if (soldado) {
    if (ferro) { L.peitoral.por(_b); _n.copy(_b).multiply(_l.makeTranslation(0, PESCOCO + .42, 0)); L.capacete.por(_n); }
    _n.copy(_b).multiply(bracoM(bd));
    (sabe(povo, 'espada') && p.id % 3 ? L.espada : sabe(povo, 'arco') && p.id % 4 === 0 ? L.arcoA : sabe(povo, 'forja') ? L.lanca : L.pau).por(_n);
  }
}
function boneco(p, povo, x, y, t, dt) {
  let v = visual.get(p.id); if (!v) visual.set(p.id, v = { face: (p.id * 2.4) % 6.28, fase: p.id, anda: 0 });
  const dx = p.x - p.ax, dy = p.y - p.ay, move = !pausado && Math.hypot(dx, dy) > .15 && p.tarefa, k = p.tarefa, parado = k && !move;
  let alvo = v.face;
  if (move) alvo = Math.atan2(dx, dy); else if (parado && k.alvo && vivo(k.alvo)) { const o = vivo(k.alvo); alvo = Math.atan2(o.x - p.x, o.y - p.y); }
  let d = alvo - v.face; d = Math.atan2(Math.sin(d), Math.cos(d)); v.face += d * Math.min(1, dt * 12);
  v.anda += ((move ? 1 : 0) - v.anda) * Math.min(1, dt * 10);
  if (!pausado) v.fase += dt * (v.anda > .3 ? 6 + Math.min(vel, 6) * 1.6 : 0);
  const anos = idade(p), s = anos < 13 ? .48 + anos / 30 : anos < 18 ? .92 : 1;
  const sw = Math.sin(v.fase) * .8 * v.anda, tipo = parado ? k.tipo : '', bate = Math.max(0, Math.sin(t * 7 + p.id));
  const P = { be: -sw * .9, bd: sw * .9, pE: sw, pD: -sw, incl: v.anda * .07, deita: 0, pulo: Math.abs(Math.sin(v.fase)) * .06 * v.anda };
  if (tipo === 'lenhar' || tipo === 'minerar' || tipo === 'ferro' || tipo === 'construir') { P.bd = -2.4 + bate * 1.9; P.incl = bate * .2; }
  else if (['plantar', 'colher', 'coletar', 'replantar'].includes(tipo)) { P.incl = .55 + bate * .15; P.be = P.bd = -.9 - bate * .4; }
  else if (tipo === 'pescar') P.be = P.bd = -1.15 + Math.sin(t * 2 + p.id) * .08;
  else if (tipo === 'roupa' || tipo === 'aquecer') { P.be = -1 - bate * .3; P.bd = -1.3 + bate * .3; }
  else if (tipo === 'conversar') P.bd = -.6 - Math.abs(Math.sin(t * 3 + p.id)) * .7;
  else if (tipo === 'lutar') { if (Math.sin(t * 8 + p.id) > 0) P.bd = -2.1 * bate; else P.be = -1.75 * Math.max(0, Math.sin(t * 8 + p.id + 3.14)); P.incl = .2; }
  else if (tipo === 'brincar') { P.be = -2.6 + Math.sin(t * 9 + p.id) * .5; P.bd = -2.6 - Math.sin(t * 9 + p.id) * .5; P.pulo = Math.abs(Math.sin(t * 6 + p.id)) * .35; }
  else if (tipo === 'dormir') P.deita = 1;
  P.expr = P.deita ? 2 : tipo === 'lutar' || p.soldado || p.saude < 35 ? 1 : (t * .7 + p.id * .37) % 3.2 < .12 ? 3 : 0;
  const wx = mundoX(x + .5), wz = mundoZ(y + .5);
  let chaoY = Math.max(altura(x + .5, y + .5), -.2);
  const montado = p.soldado && povo && sabe(povo, 'cavalo') && obrasCache.get(povo.id)?.has('estabulo') && p.id % 3 === 0;
  if (montado) { L.cavalo.por(matriz(wx, chaoY + Math.abs(Math.sin(v.fase)) * .12, wz, v.face, 1.15)); P.pE = P.pD = -.5; L.sombra.por(matriz(wx, chaoY + .06, wz, 0, 1.6)); chaoY += .75; }
  corpo(p, povo, wx, chaoY, wz, v.face, P, s);
  const lider = povo && povo.lider === p.id;
  if (lider && !P.deita) L.coroa.por(matriz(wx, chaoY + 2.12 * s, wz, v.face));
  if (!montado) L.sombra.por(matriz(wx, chaoY + .06, wz, 0, s));
  L.anel.por(matriz(wx, chaoY + .09, wz, 0, p.id === sel ? s * 1.5 : s), cru(p.id === sel ? '#ffffff' : povo ? hex(povo.cor) : '#fff'));
  v.topo = chaoY + (P.deita ? .9 : 2.2 * s + .2); v.wx = wx; v.wz = wz;
}

/* ---------- construções ---------- */
const obrasCache = new Map();
const flag = (x, y, z, cor, s = 1) => { L.mastro.por(matriz(x, y, z, 0, s)); L.pano.por(matriz(x, y + 2.2 * s, z, Math.sin(relogio * 2 + x) * .35, s), cru(cor)); };
const rumoMar = (x, y) => { for (let r = 1; r < 8; r++) for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (!terra(x + dx * r, y + dy * r)) return Math.atan2(dx, dy); return 0; };
function muralha(b, povo, cor) {
  const R = 8.5, N = 30;
  for (let k = 0; k < N; k++) {
    const a = k / N * 6.283, x = b.x + Math.cos(a) * R, y = b.y + Math.sin(a) * R;
    if (!terra(x, y) || T.ocupado.has((y | 0) * W + (x | 0))) continue;
    const wx = mundoX(x + .5), wz = mundoZ(y + .5), h = chaoEm(x, y);
    if (k % 6 === 0) { L.torre.por(matriz(wx, h, wz)); flag(wx, h + 3.4, wz, cor, .7); }
    else if (k % 15 !== 7) L.muro.por(matriz(wx, h, wz, -a + Math.PI / 2, 1.08, 1, 1));
  }
}
function construcoes(noite) {
  obrasCache.clear();
  for (const b of S.predios) {
    (obrasCache.get(b.povo) || obrasCache.set(b.povo, new Set()).get(b.povo)).add(b.tipo);
    const povo = povoDe(b.povo), cor = hex(povo ? povo.cor : b.cor), tam = OBRAS[b.tipo][6], meio = tam % 2 ? 0 : .5;
    const x = b.x + meio, y = b.y + meio, wx = mundoX(x + .5), wz = mundoZ(y + .5), h = chaoEm(x, y) - .08;
    if (b.tipo === 'muralha') { muralha(b, povo, cor); continue; }
    const gira = b.tipo === 'porto' || b.tipo === 'estaleiro' ? rumoMar(b.x, b.y) : 0;
    L[b.tipo].por(matriz(wx, h, wz, gira));
    if (b.tipo === 'fogueira') { for (let k = 0; k < 3; k++) L.fogo.por(matriz(wx + Math.sin(k * 2.1) * .25, h + .2, wz + Math.cos(k * 2.1) * .25, 0, .8, .8 + Math.sin(relogio * 9 + k * 2 + b.id) * .25, .8), cru(k ? '#ff8a1e' : '#ffd23a')); fumaca(wx, h + 1.2, wz, b.id); }
    else if (b.tipo === 'moinho') L.pas.por(matriz(wx, h + 3.6, wz + 1.45, 0, 1, 1, 1, 0, relogio * (S.clima.tipo === 'tempestade' ? 5 : 1.3) + b.id));
    else if (b.tipo === 'forja' || b.tipo === 'forno') fumaca(wx + .7, h + 2, wz, b.id);
    else if (b.tipo === 'farol' && noite > .4) { L.luz.por(matriz(wx, h + 7.1, wz, 0, 2.2), cru('#fff3a0')); L.feixe.por(matriz(wx, h + 7.1, wz, relogio * .8), cru('#fff3a0')); }
    else if (b.tipo === 'castelo') { for (const [ax, az] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) flag(wx + ax, h + 6.6, wz + az, cor); flag(wx, h + 8.4, wz, cor, 1.4); }
    if (['taipa', 'sobrado', 'igreja', 'mercado', 'quartel', 'porto', 'escola'].includes(b.tipo)) flag(wx + tam * .75, h, wz + tam * .6, cor, .8);
    if (b.tipo === 'palhoca') L.pano.por(matriz(wx - .2, h + 2.9, wz, 0, .45), cru(cor));
    if (noite > .4 && ['palhoca', 'taipa', 'sobrado', 'castelo'].includes(b.tipo)) { const z = { palhoca: .83, taipa: .99, sobrado: 1.63, castelo: 4.6 }[b.tipo]; L.luz.por(matriz(wx - .5, h + .9, wz + z), cru('#ffd36a')); L.luz.por(matriz(wx + .5, h + .9, wz + z), cru('#ffd36a')); }
  }
  for (const v of S.povos) {
    const o = v.obra; if (!o || !OBRAS[o.tipo]) continue;
    const wx = mundoX(o.x + .5), wz = mundoZ(o.y + .5), h = chaoEm(o.x, o.y) - .08, p = clamp(o.feito / OBRAS[o.tipo][5], .08, 1);
    L.andaime.por(matriz(wx, h, wz, 0, OBRAS[o.tipo][6] * .7));
    if (o.tipo !== 'muralha') L[o.tipo].por(matriz(wx, h, wz, 0, 1, p, 1));
  }
  for (const v of S.povos) { const wx = mundoX(v.x + .5), wz = mundoZ(v.y + .5); flag(wx, chaoEm(v.x, v.y), wz, hex(v.cor), 2); }
}
function fumaca(x, y, z, id) { for (let k = 0; k < 3; k++) { const f = (relogio * .35 + k / 3 + id * .13) % 1; L.fumaca.por(matriz(x + f * 1.2, y + f * 3, z, 0, .25 + f * .5), cru('#d8d4cc')); } }

/* ---------- natureza, barcos ---------- */
const hash = i => Math.imul(i, 2654435761) >>> 0;
function natureza(quem) {
  for (let i = 0; i < W * H; i++) {
    const a = T.arv[i];
    if (!a) continue;
    const x = i % W, y = i / W | 0, h = hash(i);
    const some = segue && quem && Math.abs(x - quem.x) < 5 && y - quem.y > -3 && y - quem.y < 8;
    const s = (some ? .3 : .8) * (.25 + a * .15) * (.85 + (h >>> 8) % 35 / 100);
    (T.t[i] === MATO ? L.arvore : L.coqueiro).por(matriz(mundoX(x + .5 + ((h >>> 4) % 50 - 25) / 100), altura(x + .5, y + .5) - .05, mundoZ(y + .5 + ((h >>> 12) % 50 - 25) / 100), (h % 628) / 100, s));
  }
  for (const i of S.cortadas) if (!T.arv[i]) L.toco.por(matriz(mundoX(i % W + .5), altura(i % W + .5, (i / W | 0) + .5), mundoZ((i / W | 0) + .5)));
  for (const i of T.fruta) if (!T.ocupado.has(i) && !T.arv[i]) L.fruta.por(matriz(mundoX(i % W + .5), altura(i % W + .5, (i / W | 0) + .5) - .05, mundoZ((i / W | 0) + .5), hash(i) % 6, (S.frutas[i] || 0) > S.passo ? .55 : 1));
  for (let i = 0; i < W * H; i++) if (T.rocha0[i] && !T.ocupado.has(i)) { const q = S.rochas[i] ?? T.rocha0[i]; if (q > 0) L.pedra.por(matriz(mundoX(i % W + .5), altura(i % W + .5, (i / W | 0) + .5) - .05, mundoZ((i / W | 0) + .5), hash(i) % 6, .5 + q / 10)); }
  for (const r of S.rocas) { const wx = mundoX(r.x + .5), wz = mundoZ(r.y + .5), h = chaoEm(r.x, r.y); L.rocado.por(matriz(wx, h, wz)); if (r.pronta) L.maduro.por(matriz(wx, h, wz)); else L.broto.por(matriz(wx, h, wz, 0, .25 + Math.min(r.t, 130) / 190)); }
  for (const g of S.covas) L.cruz.por(matriz(mundoX(g.x + .5), chaoEm(g.x, g.y), mundoZ(g.y + .5)));
}
function animais(f, t) {
  for (const b of S.bichos) {
    const x = b.ax + (b.x - b.ax) * f, y = b.ay + (b.y - b.ay) * f, mx = b.x - b.ax, my = b.y - b.ay;
    if (Math.hypot(mx, my) > .02) b.face = Math.atan2(mx, my);
    const wx = mundoX(x + .5), wz = mundoZ(y + .5), h = chaoEm(x, y);
    L[b.t].por(matriz(wx, h + (Math.hypot(mx, my) > .02 ? Math.abs(Math.sin(t * 9 + b.id)) * .08 : 0), wz, b.face ?? b.id));
    L.sombra.por(matriz(wx, h + .05, wz, 0, b.t === 'galinha' ? .4 : 1));
  }
}
function barcos(f, t) {
  for (const vg of S.viagens) {
    const k = clamp((vg.t + f) / vg.dur, 0, 1), x = vg.x0 + (vg.x1 - vg.x0) * k, y = vg.y0 + (vg.y1 - vg.y0) * k;
    const face = Math.atan2(vg.x1 - vg.x0, vg.y1 - vg.y0), wx = mundoX(x + .5), wz = mundoZ(y + .5), h = -.1 + Math.sin(t * 2 + vg.id) * .12;
    const tipo = ['jangada', 'jangada', 'canoa', 'veleiro', 'caravela'][vg.tipo === 'x' ? 0 : vg.nv === 1 ? 1 : vg.nv === 2 ? 3 : 4];
    L[tipo].por(matriz(wx, h, wz, face, 1, 1, 1, 0, Math.sin(t * 1.7 + vg.id) * .04));
    const corVela = hex(vg.cor);
    if (tipo === 'veleiro') L.vela.por(matriz(wx, h + 2.8, wz, face, 1), cru(corVela));
    else if (tipo === 'caravela') { L.vela.por(matriz(wx, h + 4.4, wz, face, 1.6), cru(corVela)); L.vela.por(matriz(wx + Math.sin(face) * 2.4, h + 3.4, wz + Math.cos(face) * 2.4, face, 1), cru('#f4f1ea')); }
    else flag(wx, h + .3, wz, corVela, .9);
    const povo = povoDe(vg.povo), deque = tipo === 'caravela' ? 1.3 : .35;
    vg.gente.slice(0, 8).forEach((id, n) => {
      const p = vivo(id); if (!p) return;
      const lado = n % 2 ? .55 : -.55, frente = (n >> 1) * .9 - 1.4;
      corpo(p, povo, wx + Math.cos(face) * lado + Math.sin(face) * frente, h + deque, wz - Math.sin(face) * lado + Math.cos(face) * frente, face, { be: -.8 + Math.sin(t * 3 + n) * .4, bd: -.8 - Math.sin(t * 3 + n) * .4 }, .85);
    });
  }
}

/* ---------- céu e tempo ---------- */
let relogio = 0, flash = 0;
const mistura = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function ceu(dt) {
  // um dia e uma noite a cada 80 segundos de 1x
  const fase = (relogio / 80 + .15) % 1, noite = clamp((Math.cos(fase * 6.283) * -1 - .25) * 1.6, 0, 1), tarde = clamp(1 - Math.abs(noite - .4) * 2.6, 0, 1);
  const cl = S.clima.tipo;
  let tint = [1, 1, 1], ceuC = hexRGB('#8fd3e8'), marC = hexRGB('#2f9cb4');
  if (cl === 'chuva') { tint = [.82, .86, .92]; ceuC = hexRGB('#8ea4b4'); marC = hexRGB('#3c7b90'); }
  if (cl === 'tempestade') { tint = [.56, .6, .72]; ceuC = hexRGB('#4a5566'); marC = hexRGB('#28505f'); }
  if (cl === 'seca') { tint = [1.14, 1, .74]; ceuC = hexRGB('#f0d9a0'); marC = hexRGB('#4fa0a0'); }
  if (cl === 'frio') { tint = [.86, .95, 1.14]; ceuC = hexRGB('#cbdbe8'); marC = hexRGB('#4c8fae'); }
  tint = mistura(mistura(tint, [1.08, .82, .66], tarde * .55), [.56, .62, .9], noite);
  ceuC = mistura(mistura(ceuC, hexRGB('#f2a26b'), tarde * .6), hexRGB('#0e1a3a'), noite);
  marC = mistura(marC, hexRGB('#0d2b4a'), noite);
  if (cl === 'tempestade' && !pausado && Math.random() < dt * .25) flash = .18;
  flash = Math.max(0, flash - dt);
  if (flash > 0) { tint = [1.5, 1.5, 1.6]; ceuC = [.85, .88, .95]; }
  U.uTint.value.set(...tint); U.uNevCor.value.set(...ceuC);
  cena.background.setRGB(...ceuC, THREE.LinearSRGBColorSpace); mar.material.color.setRGB(...marC, THREE.LinearSRGBColorSpace);
  mar.material.map.offset.set(relogio * .006 % 1, Math.sin(relogio * .3) * .004); mar.position.y = -.25 + Math.sin(relogio * 1.3) * (cl === 'tempestade' ? .14 : .04);
  const molha = cl === 'chuva' || cl === 'tempestade'; chuva.m.visible = molha;
  if (molha) {
    const R = clamp(cam.d * .8, 20, 200), Hc = R * .7, vento = cl === 'tempestade' ? .45 : .12;
    for (let i = 0; i < chuva.N; i++) {
      const s = chuva.s[i], y = (s[1] - relogio * (cl === 'tempestade' ? 1.4 : .8)) % 1, yy = (y < 0 ? y + 1 : y) * Hc, x = cam.x + (s[0] - .5) * R * 2, z = cam.z + (s[2] - .5) * R * 2, len = Hc * .045;
      chuva.P.set([x, yy, z, x + len * vento, yy + len, z], i * 6);
    }
    chuva.m.geometry.attributes.position.needsUpdate = true;
    for (let k = 0; k < (cam.d < 260 ? 26 : 0); k++) { const x = ((k * 97 + relogio * 3) % 360) - 180, z = ((k * 53) % 260) - 130; L.nuvem.por(matriz(x, 60 + k % 5 * 3, z, k, 6 + k % 4 * 2, 1.6, 5 + k % 3 * 2), cru(cl === 'tempestade' ? '#59606e' : '#cfd6dd')); }
  }
  return noite;
}

/* ---------- câmera ---------- */
const cam = { x: 0, z: 0, d: 40, giro: 0, incl: .85 };
function ajustar() { const d = Math.min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.25 : 1.5), w = tela.clientWidth || 1, h = tela.clientHeight || 1; renderer.setPixelRatio(d); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); rotulos.width = w * d; rotulos.height = h * d; }
function posCamera() {
  const h = Math.cos(cam.incl) * cam.d, treme = S.tremor > S.passo ? .5 : 0;
  camera.position.set(cam.x + Math.sin(cam.giro) * h + (Math.random() - .5) * treme, Math.sin(cam.incl) * cam.d, cam.z + Math.cos(cam.giro) * h + (Math.random() - .5) * treme);
  camera.lookAt(cam.x, 1, cam.z); camera.updateMatrixWorld();
}
function verTudo() {
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (const il of T.ilhas) for (const i of il.terra) { const x = i % W, y = i / W | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  cam.x = mundoX((x0 + x1 + 1) / 2); cam.z = mundoZ((y0 + y1 + 1) / 2); cam.giro = 0; cam.incl = 1.1;
  cam.d = Math.max((x1 - x0) * ESC / camera.aspect, (y1 - y0) * ESC * 1.1) * 1.22;
}
function irPara(x, y, d = 34) { cam.x = mundoX(x + .5); cam.z = mundoZ(y + .5); cam.d = d; cam.incl = .8; }
const zoom = f => cam.d = clamp(cam.d / f, 9, 800);
function mover(dx, dy) {
  const k = cam.d * .77 / (tela.clientHeight || 1), s = Math.sin(cam.giro), co = Math.cos(cam.giro);
  cam.x -= (dx * co + dy * s / Math.sin(cam.incl)) * k; cam.z -= (-dx * s + dy * co / Math.sin(cam.incl)) * k;
  cam.x = clamp(cam.x, mundoX(0), mundoX(W)); cam.z = clamp(cam.z, mundoZ(0), mundoZ(H));
}
function naTela(x, y, z) { _v.set(x, y, z).project(camera); return _v.z > 1 ? null : [(_v.x + 1) / 2 * tela.clientWidth, (1 - _v.y) / 2 * tela.clientHeight]; }
function noChao(px, py) { // de um ponto da tela pro quadradinho da ilha
  const r = new THREE.Raycaster(); r.setFromCamera({ x: px / tela.clientWidth * 2 - 1, y: 1 - py / tela.clientHeight * 2 }, camera);
  const k = (.7 - r.ray.origin.y) / r.ray.direction.y, p = r.ray.at(k, new THREE.Vector3());
  return [p.x / ESC + W / 2 - .5, p.z / ESC + H / 2 - .5];
}
const dedos = new Map(); let andou = 0;
tela.addEventListener('pointerdown', e => { tela.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.offsetX, e.offsetY]); if (dedos.size === 1) andou = 0; });
tela.addEventListener('contextmenu', e => e.preventDefault());
tela.addEventListener('pointermove', e => {
  const a = dedos.get(e.pointerId); if (!a) return;
  const b = [e.offsetX, e.offsetY], mx = b[0] - a[0], my = b[1] - a[1];
  if (dedos.size === 1) {
    andou += Math.abs(mx) + Math.abs(my);
    if (e.buttons & 2 || e.shiftKey) { cam.giro -= mx * .008; cam.incl = clamp(cam.incl + my * .006, .25, 1.4); }
    else { mover(mx, my); if (andou > 8) segue = false; }
  } else {
    const o = [...dedos].find(d => d[0] !== e.pointerId)[1];
    const d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(b[0] - o[0], b[1] - o[1]); if (d0 > 10) zoom(d1 / d0);
    let g = Math.atan2(b[1] - o[1], b[0] - o[0]) - Math.atan2(a[1] - o[1], a[0] - o[0]); g = Math.atan2(Math.sin(g), Math.cos(g)); cam.giro += g;
    cam.incl = clamp(cam.incl + my * .003, .25, 1.4); andou = 99;
  }
  dedos.set(e.pointerId, b);
});
const solta = e => {
  if (e.type === 'pointerup' && dedos.size === 1 && andou < 8 && e.button === 0) {
    if (mirando) { poder(mirando, ...noChao(e.offsetX, e.offsetY)); mirar(''); }
    else {
      let m = null, md = 30;
      for (const p of S.gente) { const v = visual.get(p.id); if (p.viagem || !v || v.wx === undefined) continue; const q = naTela(v.wx, v.topo - .9, v.wz); if (!q) continue; const d = Math.hypot(q[0] - e.offsetX, q[1] - e.offsetY); if (d < md) { md = d; m = p; } }
      escolher(m ? m.id : 0);
    }
  }
  dedos.delete(e.pointerId);
};
tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
tela.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
$('mais').onclick = () => zoom(1.35); $('menos').onclick = () => zoom(1 / 1.35); $('tudo').onclick = () => { segue = false; verTudo(); };
$('girar').onclick = () => cam.giro += Math.PI / 4;

/* ---------- desenho ---------- */
let ultimo = 0, mataEm = -1e9, MATA;
function desenhar(agora) {
  const dt = Math.min(.1, (agora - ultimo) / 1000 || 0); ultimo = agora; if (!pausado) relogio += dt * Math.min(2, Math.sqrt(vel));
  const t = relogio, f = pausado ? 1 : clamp(acc, 0, 1);
  const quem = sel && vivo(sel);
  if (segue && quem && !quem.viagem) { const k = Math.min(1, dt * 5); cam.x += (mundoX(quem.x + .5) - cam.x) * k; cam.z += (mundoZ(quem.y + .5) - cam.z) * k; }
  posCamera();
  // mata e pedra mudam devagar: refaz só 3 vezes por segundo (o celular agradece)
  const refazMata = agora - mataEm > 330;
  for (const l of todos()) if (refazMata || !MATA.has(l)) l.n = 0;
  const noite = ceu(dt);
  if (refazMata) { mataEm = agora; natureza(quem); }
  construcoes(noite); animais(f, t);
  const povos = new Map(S.povos.map(v => [v.id, v]));
  for (const p of S.gente) if (!p.viagem) boneco(p, povos.get(p.povo), p.ax + (p.x - p.ax) * f, p.ay + (p.y - p.ay) * f, t, dt);
  barcos(f, t);
  for (const q of S.fogo) { const wx = mundoX(q.x + .5), wz = mundoZ(q.y + .5), h = chaoEm(q.x, q.y); for (let k = 0; k < 3; k++) L.fogo.por(matriz(wx + Math.sin(k * 2.1 + q.x) * .5, h + .3, wz + Math.cos(k * 2.1 + q.y) * .5, 0, 1.7, 2 + Math.sin(t * 11 + k * 2 + q.x) * .7, 1.7), cru(k ? '#ff6a1a' : '#ffd23a')); fumaca(wx, h + 2, wz, q.x * 7 + q.y); }
  for (const r of S.raios) L.raio.por(matriz(mundoX(r.x + .5), 0, mundoZ(r.y + .5), r.t, 1), cru('#fffbe0'));
  const perto = cam.d < 75;
  for (const l of todos()) if (refazMata || !MATA.has(l)) l.fechar(perto); else if (l.c) l.c.visible = perto && l.n > 0;
  renderer.render(cena, camera);
  nomes(t, agora);
  sonoplastia(dt, noite);
}
function nomes(t, agora) {
  const d = renderer.getPixelRatio(), vw = tela.clientWidth;
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, vw, tela.clientHeight); c.textAlign = 'center';
  const texto = (s, x, y, cor, tam) => { c.font = `900 ${tam}px Nunito,sans-serif`; c.lineWidth = 3.5; c.strokeStyle = '#04202b'; c.strokeText(s, x, y); c.fillStyle = cor; c.fillText(s, x, y); };
  if (cam.d > 55) {
    for (const v of S.povos) { const q = naTela(mundoX(v.x + .5), chaoEm(v.x, v.y) + 6, mundoZ(v.y + .5)); if (q) { texto((v.guerra ? '⚔ ' : '') + v.nome + ' (' + (v.qtd || 1) + ')', q[0], q[1], '#fff', 14); c.fillStyle = hex(v.cor); c.fillRect(q[0] - 18, q[1] + 4, 36, 5); } }
  }
  for (const p of S.gente) {
    const v = visual.get(p.id), k = p.tarefa, marca = k && !p.viagem && { amar: ['♥', '#ff6b81'], lutar: ['✕', '#ff5a48'], dormir: ['z', '#d6ecff'] }[k.tipo];
    const nome = p.id === sel || (cam.d < 34 && S.gente.length <= 60);
    if (!v || v.wx === undefined || (!marca && !nome) || (cam.d > 110 && p.id !== sel)) continue;
    const q = naTela(v.wx, v.topo, v.wz); if (!q) continue;
    if (nome) texto(p.nome, q[0], q[1], '#fff', 12);
    if (marca) texto(marca[0], q[0], q[1] - (nome ? 14 : 2), marca[1], 16);
  }
  baloes = baloes.filter(b => b.ate > agora && vivo(b.id));
  if (cam.d < 90) for (const b of baloes) {
    const v = visual.get(b.id), q = v && v.wx !== undefined && naTela(v.wx, v.topo, v.wz); if (!q) continue;
    c.font = '700 13px Nunito,sans-serif';
    const w = c.measureText(b.x).width + 16, x = q[0], y = q[1] - 18, bx = clamp(x - w / 2, 4, Math.max(4, vw - w - 4));
    c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(bx, y - 26, w, 24, 9); c.fill(); c.beginPath(); c.moveTo(x - 5, y - 3); c.lineTo(x + 5, y - 3); c.lineTo(x, y + 4); c.fill();
    c.fillStyle = '#1b120c'; c.fillText(b.x, bx + w / 2, y - 9);
  }
}

/* ---------- o que se ouve: depende de onde a câmera está olhando ---------- */
const SOM_TAREFA = { lenhar: 'lenha', minerar: 'pedra', ferro: 'pedra', construir: 'martelo', pescar: 'agua', lutar: 'espada' };
let flashAntes = 0;
function sonoplastia(dt, noite) {
  const alcance = 14 + cam.d * .7, perto = clamp(1.3 - cam.d / 110, 0, 1);
  const vol = (x, y) => clamp(1 - Math.hypot(mundoX(x) - cam.x, mundoZ(y) - cam.z) / alcance, 0, 1) * perto;
  let chamas = 0; for (const f of S.fogo) if (vol(f.x, f.y) > .2) chamas++;
  som.fundo(S.clima.tipo, chamas);
  if (flash > flashAntes) som.tocar('trovao', 1, 1.5);
  flashAntes = flash;
  if (pausado) return;
  if (perto > 0) {
    for (const p of S.gente) { const n = p.tarefa && SOM_TAREFA[p.tarefa.tipo]; if (n && !p.viagem && Math.random() < dt * .9 && Math.hypot(p.x - p.ax, p.y - p.ay) < .15) som.tocar(n, vol(p.x, p.y), n === 'espada' ? .12 : .3); }
    for (const b of S.bichos) if (Math.random() < dt * .03) som.tocar(b.t, vol(b.x, b.y), 2.5);
  }
  if (S.clima.tipo === 'sol' && Math.random() < dt * .35) som.tocar(noite > .4 ? 'grilo' : 'passaro', .25 + perto * .75, .6);
}
function sonsDoDiario(novas) {
  for (const e of novas) {
    if (e.x.startsWith('GUERRA')) som.tocar('guerra', 1, 4);
    else if (/aliança\.|assinaram a paz/.test(e.x)) som.tocar('paz', 1, 5);
    else if (e.x.startsWith('Nasceu')) som.tocar('nasceu', 1, 3);
    else if (e.t === 'g') som.tocar('marco', 1, 4);
    else if (e.x.startsWith('Um raio')) som.tocar('trovao', 1, 1);
  }
}

/* ---------- diário ---------- */
function frase(e) {
  return esc(e.x).replace(/\{(P?)(\d)\}/g, (_, povo, i) => {
    const q = povo ? e.v[i] : e.q[i]; if (!q) return '';
    return povo ? `<b data-povo="${+q[0]}">${bandeira(q[2])}${esc(q[1])}</b>` : `<b data-id="${+q[0]}">${bola(q[2])}${esc(q[1])}</b>`;
  });
}
function linha(e) { const p = document.createElement('p'); p.className = e.t; p.innerHTML = `<small>${esc(e.d)}</small>${frase(e)}`; return p; }
const serve = e => aba === 'tudo' || (aba === 'guerra' && e.t === 'd') || (aba === 'marcos' && e.t === 'g') || (aba === 'um' && e.q.some(q => q[0] === sel));
const fonte = () => aba === 'marcos' ? S.marcos : aba === 'guerra' ? S.diplo : S.log;
function refazerDiario() {
  const l = $('linhas'); l.textContent = '';
  for (const e of fonte().filter(serve).slice(-150)) l.append(linha(e));
  l.scrollTop = l.scrollHeight; visto = S.nlog;
}
function atualizarDiario(agora) {
  if (S.nlog === visto) return;
  const novas = S.log.filter(e => e.n > visto); visto = S.nlog;
  sonsDoDiario(novas);
  if (vel <= 5) for (const e of novas) if (e.t === 'f') { const m = e.x.match(/“.*”/); if (m && e.q[0]) { baloes = baloes.filter(b => b.id !== e.q[0][0]); baloes.push({ id: e.q[0][0], x: m[0], ate: agora + 3500 }); if (baloes.length > 4) baloes.shift(); } }
  if (aba === 'povos' || aba === 'poderes') return;
  const l = $('linhas'), noFim = l.scrollHeight - l.scrollTop - l.clientHeight < 40;
  let lista = novas.filter(serve);
  const importa = e => e.t === 'g' || e.t === 'd' || e.t === 'c';
  if (vel > 5 && aba === 'tudo') { const resto = lista.filter(e => !importa(e)).slice(-1); lista = lista.filter(e => importa(e) || resto.includes(e)); }
  for (const e of lista) l.append(linha(e));
  if (noFim) { while (l.children.length > 150) l.firstChild.remove(); l.scrollTop = l.scrollHeight; }
  else while (l.children.length > 600) l.firstChild.remove();
}
function mudarAba(a) {
  aba = a; document.querySelectorAll('nav button[data-a]').forEach(b => b.classList.toggle('on', b.dataset.a === a));
  $('povos').hidden = a !== 'povos'; $('poderes').hidden = a !== 'poderes'; $('linhas').hidden = a === 'povos' || a === 'poderes';
  if (a === 'povos') povosPainel(); else if (a !== 'poderes') refazerDiario();
}
document.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (!b || !b.dataset.a) return; mudarAba(b.dataset.a); };
function verPessoa(id) { const p = vivo(id); if (!p) return; escolher(id); if (!p.viagem) { segue = true; cam.d = Math.min(cam.d, 24); cam.incl = .65; } }
function verPovo(id) { const v = povoDe(id); if (v) { segue = false; irPara(v.x, v.y, 46); } }
$('linhas').onclick = e => { const b = e.target.closest('b'); if (!b) return; if (b.dataset.povo) verPovo(+b.dataset.povo); else verPessoa(+b.dataset.id); };
$('povos').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.povo) verPovo(+b.dataset.povo); else verPessoa(+b.dataset.id); };
let povosAntes = '';
function povosPainel() {
  const nomesObra = { fogueira: 'fogueira', palhoca: 'cabana', taipa: 'casa de barro', sobrado: 'sobrado', estaleiro: 'estaleiro', forno: 'forno', cercado: 'cercado', poco: 'poço', mina: 'mina', forja: 'forja', estabulo: 'estábulo', moinho: 'moinho', muralha: 'muralha', escola: 'escola', igreja: 'igreja', mercado: 'mercado', quartel: 'quartel', porto: 'porto', farol: 'farol', castelo: 'castelo' };
  const html = [...S.povos].sort((a, b) => (b.qtd || 0) - (a.qtd || 0)).map(v => {
    const cont = {}; for (const b of obras(v)) cont[b.tipo] = (cont[b.tipo] || 0) + 1;
    const rel = S.povos.filter(o => o !== v).map(o => { const t = v.trato[o.id], r = v.rel[o.id] || 0; const s = t || (r > 30 ? 'amigos' : r < -20 ? 'rixa' : 'indiferentes'); return `<span class="trato ${t === 'guerra' ? 'ruim' : t ? 'bom' : r < -20 ? 'ruim' : ''}">${bandeira(o.cor)}${esc(o.nome)}: ${s}</span>`; }).join('');
    const l = vivo(v.lider);
    return `<article><button data-povo="${+v.id}">${bandeira(v.cor)}${esc(v.nome)}</button>
      <p>${v.qtd || 1} pessoas, ${era(v.n)}${v.guerra ? ', <b class="ruim">em guerra</b>' : ''}</p>
      ${l ? `<p>Líder: <button class="nomezinho" data-id="${+l.id}">${bola(l.cor)}${esc(l.nome)}</button></p>` : ''}
      <p>Comida ${v.comida | 0}, madeira ${v.madeira | 0}, pedra ${v.pedra | 0}, ferro ${v.ferro | 0}, árvores por perto ${v.arvores ?? '?'}</p>
      <p>Inventou: ${v.n ? esc(TECNICAS[v.n - 1][1]) : 'nada ainda'} (${v.n} de ${TECNICAS.length})</p>
      <p>Construiu: ${Object.entries(cont).map(([k, q]) => (q > 1 ? q + ' ' : '') + nomesObra[k]).join(', ') || 'nada ainda'}${v.obra ? '. Fazendo: ' + nomesObra[v.obra.tipo] : ''}</p>
      <p>${rel || 'Sem vizinhos ainda.'}</p></article>`;
  }).join('') || '<p>Ninguém.</p>';
  if (html !== povosAntes || !$('povos').firstChild) $('povos').innerHTML = povosAntes = html;
}
const PODERES = [['sol', 'Abrir o sol'], ['chuva', 'Chover'], ['tempestade', 'Tempestade'], ['seca', 'Seca'], ['frio', 'Frio'], ['raio', 'Raio (toque no mapa)'], ['incendio', 'Incêndio (toque no mapa)'], ['terremoto', 'Terremoto'], ['praga', 'Praga'], ['discordia', 'Plantar discórdia'], ['uniao', 'Forçar a paz'], ['fartura', 'Fartura'], ['floresta', 'Brotar floresta'], ['bichos', 'Soltar bichos'], ['naufragos', 'Mandar náufragos'], ['ideia', 'Dar uma ideia']];
$('poderes').innerHTML = PODERES.map(([k, n]) => `<button data-p="${k}">${n}</button>`).join('');
function mirar(p) { mirando = p; $('mira').hidden = !p; }
$('poderes').onclick = e => { const b = e.target.closest('button'); if (!b) return; const p = b.dataset.p; if (p === 'raio' || p === 'incendio') mirar(mirando === p ? '' : p); else poder(p); };
$('mira').onclick = () => mirar('');

/* ---------- ficha ---------- */
function escolher(id) {
  sel = id; segue = false; const p = id && vivo(id);
  $('abaUm').hidden = !p; if (p) $('abaUm').textContent = 'Só ' + p.nome;
  if (aba === 'um') mudarAba(p ? 'um' : 'tudo');
  $('ficha').hidden = !p;
  if (p) { $('ficha').innerHTML = '<button id="fechar" aria-label="Fechar">✕</button><div id="corpo"></div>'; $('fechar').onclick = () => escolher(0); ficha(); }
}
function ficha() {
  if (!sel) return; const p = vivo(sel); if (!p) return escolher(0);
  const quem = i => i && S.reg[i] ? bola(S.reg[i].c) + esc(S.reg[i].n) + (vivo(i) ? '' : ' †') : '?';
  const fem = p.sexo === 'F', v = povoDe(p.povo);
  const jeito = [p.bom > .65 ? 'gentil' : p.bom < .3 ? (fem ? 'maldosa' : 'maldoso') : '', p.brabo > .65 ? (fem ? 'brava' : 'bravo') : p.brabo < .3 ? 'da paz' : '', p.ambicao > .65 ? 'quer mandar' : '', p.coragem > .7 ? 'sem medo' : p.coragem < .25 ? (fem ? 'medrosa' : 'medroso') : ''].filter(Boolean).join(', ') || 'na dela';
  $('corpo').innerHTML = `<h2>${bola(p.cor)}${esc(p.nome)}</h2>
  <p>Família ${CORES[p.cor][0]}, ${Math.floor(idade(p))} anos${p.gravida ? ', grávida' : ''}</p>
  <p>${v ? (v.lider === p.id ? 'Lidera ' : 'De ') + bandeira(v.cor) + esc(v.nome) : ''}</p>
  <p>Agora: <b>${esc(p.viagem ? 'no mar' : p.fazendo)}</b></p>
  <div class="barra"><span>Saúde</span><i><u style="width:${clamp(p.saude, 0, 100) | 0}%"></u></i></div>
  <p>Jeito: ${jeito}</p>
  <p>${p.mae ? 'Nasceu de ' + quem(p.mae) + ' + ' + quem(p.pai) : 'Chegou pelo mar'}</p>
  ${adulto(p) ? `<p>${vivo(p.par) ? 'Junto com ' + quem(p.par) : fem ? 'Solteira' : 'Solteiro'}, ${p.filhos} filho(s)${p.mortes ? ', já matou ' + p.mortes : ''}</p>` : ''}`;
}

/* ---------- tempo, salvar, começar ---------- */
function marcaVel() {
  $('velTxt').textContent = vel + 'x'; $('vel').value = vel; $('pausa').textContent = pausado ? 'Continuar' : 'Pausar'; $('pausa').classList.toggle('on', pausado);
  document.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', +b.dataset.v === vel));
}
$('vel').oninput = e => { vel = +e.target.value; marcaVel(); };
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { vel = +b.dataset.v; pausado = false; marcaVel(); });
$('pausa').onclick = () => { pausado = !pausado; marcaVel(); };
addEventListener('keydown', e => { if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('pausa').click(); } });
const guardar = () => { try { localStorage.setItem(CHAVE, salvar()); } catch { } };
function comecar(nova, escolha) {
  let ok = false;
  if (!nova) try { const t = localStorage.getItem(CHAVE); ok = !!t && carregar(t); } catch { }
  if (!ok) novaIlha(0, escolha);
  montarCena(); mataEm = -1e9; visual.clear(); baloes = []; acc = 0; povosAntes = ''; mirar(''); escolher(0); mudarAba('tudo'); $('fim').hidden = true; ajustar();
  const v = S.povos[0];
  if (v && S.gente.length <= 12) { irPara(v.x, v.y, clamp(30 / Math.min(1, camera.aspect * .75), 30, 60)); cam.z += 3; } else verTudo();
  if (nova) guardar();
  return ok;
}
/* ---------- escolher o mundo antes de começar ---------- */
const escolha = { tipo: 'aleatorio', ilhas: 5, rios: 'aleatorio' };
try { Object.assign(escolha, JSON.parse(localStorage.getItem(PREF) || '{}')); } catch { }
function marcaEscolha() {
  $('novo').querySelectorAll('[data-tipo]').forEach(b => b.classList.toggle('on', b.dataset.tipo === escolha.tipo));
  $('novo').querySelectorAll('[data-rios]').forEach(b => b.classList.toggle('on', b.dataset.rios === String(escolha.rios)));
  $('quantas').hidden = escolha.tipo !== 'ilhas'; $('nIlhas').textContent = escolha.ilhas;
  $('dicaIlhas').textContent = escolha.ilhas === 1 ? 'Uma ilha gigante, do tamanho do mapa.' : escolha.ilhas + ' ilhas separadas pelo mar.';
}
let pausaAntes = false;
function abrirNovo(primeira) { pausaAntes = pausado; pausado = true; marcaVel(); $('fim').hidden = true; $('cancelar').hidden = !!primeira; $('novo').hidden = false; marcaEscolha(); }
function fecharNovo(volta) { $('novo').hidden = true; pausado = volta; marcaVel(); }
$('novo').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tipo) escolha.tipo = b.dataset.tipo;
  if (b.dataset.rios) escolha.rios = b.dataset.rios === 'aleatorio' ? 'aleatorio' : b.dataset.rios === 'true';
  if (b.dataset.n) escolha.ilhas = clamp(escolha.ilhas + +b.dataset.n, 1, 9);
  if (b.id === 'cancelar') return fecharNovo(pausaAntes);
  if (b.id === 'criar') { try { localStorage.setItem(PREF, JSON.stringify(escolha)); } catch { } comecar(true, escolha); return fecharNovo(false); }
  marcaEscolha();
};
$('nova').onclick = () => abrirNovo(false);
$('modosBt').onclick = () => { guardar(); pausado = true; marcaVel(); $('modos').hidden = false; };
$('outra').onclick = () => abrirNovo(false);
// enquanto o dedo tá no painel, ele não é redesenhado (senão o toque se perde no celular)
let dedoAte = 0;
for (const id of ['povos', 'ficha']) { $(id).addEventListener('pointerdown', () => dedoAte = Infinity, { passive: true }); $(id).addEventListener('scroll', () => dedoAte = performance.now() + 700, { passive: true, capture: true }); }
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { if (dedoAte) dedoAte = performance.now() + 500; }, { passive: true });
function painel() {
  $('data').innerHTML = `Ano <b>${ano()}</b>, ${ESTACOES[estacao()].toLowerCase()}`; $('pop').textContent = S.gente.length;
  $('clima').textContent = CLIMAS[S.clima.tipo]; $('npovos').textContent = S.povos.length + (S.povos.length > 1 ? ' povos' : ' povo');
  const maior = Math.max(0, ...S.povos.map(v => v.n)); $('tec').textContent = era(maior);
  if (performance.now() > dedoAte) { ficha(); if (aba === 'povos') povosPainel(); }
  if (!S.gente.length) { $('fim').hidden = false; $('resumo').textContent = `Durou ${ano()} anos, teve ${S.total} pessoas e chegou a ${S.pico} ao mesmo tempo.`; }
}
let ultimoPainel = 0, ultimoSave = 0;
function quadro(agora) {
  const dt = Math.min(.1, (agora - antes) / 1000 || 0); antes = agora;
  if (!pausado && !document.hidden) {
    acc += dt * vel * CONFIG.passosPorSegundo;
    const limite = performance.now() + 22;
    for (; acc >= 1 && performance.now() < limite; acc--) passo();
    if (acc > 1) acc = 1;
  }
  atualizarDiario(agora); desenhar(agora);
  if (agora - ultimoPainel > 400) { ultimoPainel = agora; painel(); }
  if (agora - ultimoSave > 15000) { ultimoSave = agora; guardar(); }
  requestAnimationFrame(quadro);
}
criarLotes();
MATA = new Set(['coqueiro', 'arvore', 'toco', 'fruta', 'pedra', 'rocado', 'broto', 'maduro', 'cruz'].map(k => L[k]));
const dobrar = d => { document.body.classList.toggle('dobrado', d); $('dobra').textContent = d ? '▲ Abrir painel' : '▼ Minimizar painel'; };
$('dobra').onclick = e => { e.stopPropagation(); dobrar(!document.body.classList.contains('dobrado')); };
$('limpo').onclick = () => { const l = document.body.classList.toggle('limpo'); $('limpo').textContent = l ? '✕ Voltar' : '⛶ Só o mapa'; };
if (document.documentElement.requestFullscreen) { $('cheia').hidden = false; $('cheia').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => { }); }; }
new ResizeObserver(ajustar).observe($('mapa'));
addEventListener('visibilitychange', () => { if (document.hidden) guardar(); });
addEventListener('pagehide', guardar);
ajustar(); const tinha = comecar(false); marcaVel();
// porta de entrada: escolhe o modo. O Sim Ilha espera parado até a escolha.
const entrarIlha = () => { $('modos').hidden = true; pausado = false; marcaVel(); if (!tinha) abrirNovo(true); };
pausado = true; marcaVel(); $('modos').hidden = false;
$('modoIlha').onclick = entrarIlha;
$('modoDomo').onclick = () => { guardar(); location.href = 'domo.html'; };
requestAnimationFrame(quadro);
}
