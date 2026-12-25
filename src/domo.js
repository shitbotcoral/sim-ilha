/* DESENHO E TELA DA SIMULAÇÃO (o domo) */
import * as THREE from 'three';
import { Montador, Bx, Cy, matToon, geoCorpo, geoCabeca, irma, CABECAS, U, QUADRIL, PESCOCO, hexRGB } from './boneco.js';
import { modelos } from './modelos.js';
import { criarSom } from './som.js';
import { CFG, D, novoDomo, carregar, salvar, poder, dia, adoracao } from './domo_sim.js';

const $ = id => document.getElementById(id);
const CHAVE = 'similha-domo-v1';
const esc = t => String(t).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const som = criarSom($('som'));
const VELS = [['⏸', 0], ['1 dia', 1], ['1 semana', 7], ['1 mês', 30], ['1 ano', 365]];
let vel = 1, acc = 0, aba = 'diario', visto = 0, forteVisto = 0, sel = -1;

/* ---------- cena ---------- */
const tela = $('tela'), rot = $('rotulos'), c = rot.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 1, 600);
cena.background = new THREE.Color().setRGB(...hexRGB('#0b1f2a'), THREE.LinearSRGBColorSpace);
U.uNev.value.set(500, 1400); U.uLarg.value = .03;
const M3 = modelos(Montador, Bx, Cy, THREE), MAT = matToon(), MAT_C = matToon({ contorno: true });
const R = CFG.raioDomo;
const chapado = (geo, cor, o = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(...hexRGB(cor), THREE.LinearSRGBColorSpace), ...o })); cena.add(m); return m; };
chapado(new THREE.CircleGeometry(R + 9, 48).rotateX(-Math.PI / 2), '#22323b').position.y = -.05;
chapado(new THREE.CircleGeometry(R, 48).rotateX(-Math.PI / 2), '#8cc152');
chapado(new THREE.CircleGeometry(3.4, 24).rotateX(-Math.PI / 2), '#4fb3d0').position.set(8, .03, -6);
chapado(new THREE.RingGeometry(R - .2, R + .35, 64).rotateX(-Math.PI / 2), '#9fb4bd').position.y = .06;
// o vidro: meia esfera com armação
const vidro = new THREE.SphereGeometry(R + .1, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2);
chapado(vidro, '#bfeaff', { transparent: true, opacity: .06, depthWrite: false, side: THREE.DoubleSide });
const armacao = new THREE.LineSegments(new THREE.EdgesGeometry(vidro, 1), new THREE.LineBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: .16 })); cena.add(armacao);
const rachaduras = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffffff })); cena.add(rachaduras);
let rachaN = -1;
function desenharRacha() {
  const n = Math.min(60, Math.ceil(D.rachadura / CFG.forcaDomo * 60)); if (n === rachaN) return; rachaN = n;
  const P = [], ponto = (a, h) => [Math.cos(a) * Math.cos(h) * R, Math.sin(h) * R, Math.sin(a) * Math.cos(h) * R];
  let a = 4.2, h = .05;
  for (let i = 0; i < n; i++) { if (i % 12 === 0) { a = 4.2 + i * .012; h = .05; } const na = a + Math.sin(i * 7.3) * .09, nh = h + .03 + Math.abs(Math.sin(i * 3.1)) * .04; P.push(...ponto(a, h), ...ponto(na, nh)); a = na; h = nh; }
  rachaduras.geometry.dispose(); rachaduras.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
}

/* ---------- peças ---------- */
class Lote {
  constructor(geo, cap, { mat = MAT, cont = MAT_C, atribs = [], cor = false } = {}) {
    const g = geo.attributes.aOut ? irma(geo) : geo; this.A = {};
    for (const [k, t] of atribs) { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * t), t); g.setAttribute(k, a); this.A[k] = a; }
    this.m = new THREE.InstancedMesh(g, mat, cap); this.m.frustumCulled = false; this.cap = cap; this.n = 0; cena.add(this.m);
    if (cont) { this.c = new THREE.InstancedMesh(g, cont, cap); this.c.instanceMatrix = this.m.instanceMatrix; this.c.frustumCulled = false; cena.add(this.c); }
    if (cor) this.m.setColorAt(0, new THREE.Color());
  }
  por(mat, cor) { if (this.n >= this.cap) return -1; this.m.setMatrixAt(this.n, mat); if (cor) this.m.setColorAt(this.n, cor); return this.n++; }
  fechar() { this.m.count = this.n; if (this.c) this.c.count = this.n; this.m.visible = this.n > 0; if (this.c) this.c.visible = this.n > 0; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; for (const k in this.A) this.A[k].needsUpdate = true; }
}
const corpoM = matToon({ corpo: true }), corpoC = matToon({ corpo: true, contorno: true }), cabM = matToon({ cabeca: true }), cabC = matToon({ cabeca: true, contorno: true });
const aK = [0, 1, 2, 3, 4, 5].map(i => ['aK' + i, 4]), aCab = [['aPele', 3], ['aCabelo', 3], ['aAcess', 3], ['aAba', 3], ['aExpr', 1]];
const L = { arvore: new Lote(M3.arvore, 80), pedra: new Lote(M3.rocha, 30), casa: new Lote(M3.palhoca, 4), fogueira: new Lote(M3.fogueira, 2), rocado: new Lote(M3.rocado, 20, { cont: null }), broto: new Lote(M3.broto, 20), maduro: new Lote(M3.maduro, 20), cruz: new Lote(M3.cruz, 10),
  cabra: new Lote(M3.cabra, 12), porco: new Lote(M3.porco, 12), galinha: new Lote(M3.galinha, 12), boi: new Lote(M3.boi, 12),
  chama: new Lote(M3.chama, 6, { mat: new THREE.MeshBasicMaterial(), cont: null, cor: true }),
  sombra: new Lote(new THREE.CircleGeometry(.6, 12).rotateX(-Math.PI / 2), 40, { mat: new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28, depthWrite: false }), cont: null }),
  anel: new Lote(new THREE.RingGeometry(.66, .9, 20).rotateX(-Math.PI / 2), 8, { mat: new THREE.MeshBasicMaterial(), cont: null, cor: true }),
  corpo: new Lote(geoCorpo(false), 8, { mat: corpoM, cont: corpoC, atribs: aK }), cab: CABECAS.map(v => new Lote(geoCabeca(v), 8, { mat: cabM, cont: cabC, atribs: aCab })) };
const todos = () => Object.values(L).flat();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
const mz = (x, y, z, ry = 0, s = 1) => _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(s, s, s));
const cru = h => new THREE.Color().setRGB(...hexRGB(h), THREE.LinearSRGBColorSpace);
const ARVORES = Array.from({ length: 46 }, (_, i) => { const a = i * 2.399, r = R - 1.3 - (i % 4) * .9; return [Math.cos(a) * r, Math.sin(a) * r, .7 + (i % 5) * .09]; }).filter(([x, z]) => Math.hypot(x - 8, z + 6) > 4.4 && !(z > 4 && Math.abs(x) < 9));

// o teu raio
const raio = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 9 }, (_, i) => new THREE.Vector3(i % 2 ? .5 : -.3, 14 - i * 1.6, 0))), new THREE.LineBasicMaterial({ color: 0xfff6b0 })); raio.visible = false; cena.add(raio);
let raioVisto = 0, raioAte = 0;
/* ---------- gente ---------- */
const PELES = ['#e5b48f', '#cf9670', '#b47a55', '#94603d', '#76472a'].map(hexRGB), CABELOS = ['#1b1410', '#2e1f14', '#4a3020', '#6b4a2b', '#a87b47'].map(hexRGB);
const CASA = [-1, -9], FOGO = [1.5, -5.5], ALTAR = [4, 2];
const corpos = new Map();
const _b = new THREE.Matrix4(), _r = new THREE.Matrix4(), _n = new THREE.Matrix4(), PK = new Float32Array(24);
function destino(p) {
  const lado = (p.id - 2) * 1.1;
  if (p.onde === 'altar') return [ALTAR[0] + lado * .9, ALTAR[1] + 2.2 + (p.id % 2) * .9];
  if (p.onde === 'casa') return [CASA[0] + lado, CASA[1] + 2.4];
  if (p.onde === 'parede') return [Math.cos(4.2 + lado * .09) * (R - .9), Math.sin(4.2 + lado * .09) * (R - .9)];
  if (p.onde === 'canteiro') { const k = D.canteiros[p.alvo] || D.canteiros[0]; if (k) return [k.x + .2, k.z + .9]; }
  if (p.onde === 'ponto' && p.alvo) return p.alvo;
  if (p.onde === 'canto') return [-11 + p.id * .4, 4];
  if (p.onde === 'pessoa') { const o = corpos.get(p.alvo); if (o) return [o.x + (p.id < p.alvo ? -1.1 : 1.1), o.z]; }
  return [FOGO[0] + Math.cos(p.id * 1.256) * 3.2, FOGO[1] + Math.sin(p.id * 1.256) * 2.6 + 2.5];
}
function pessoa(p, t, dt) {
  let v = corpos.get(p.id); if (!v) corpos.set(p.id, v = { x: Math.cos(p.id * 1.26) * 3, z: Math.sin(p.id * 1.26) * 3, face: 0, fase: p.id, troca: 0, dx: 0, dz: 0, faz: '' });
  // no tempo rápido as ordens mudam mil vezes por segundo: o boneco só troca de rumo de vez em quando
  if (t > v.troca) { v.troca = t + (vel > 7 ? 1.6 : .9); [v.dx, v.dz] = destino(p); v.faz = p.faz; }
  let dx = v.dx - v.x, dz = v.dz - v.z, d = Math.hypot(dx, dz);
  const anda = vel > 0 && d > .25;
  if (anda) { const passo = Math.min(d, dt * (vel > 7 ? 6 : 3)); v.x += dx / d * passo; v.z += dz / d * passo; v.fase += dt * 9; }
  for (const [id, o] of corpos) if (id !== p.id && !D.gente[id].fora) { const ex = v.x - o.x, ez = v.z - o.z, e = Math.hypot(ex, ez); if (e < .9 && e > .001) { v.x += ex / e * (.9 - e) * .5; v.z += ez / e * (.9 - e) * .5; } }
  const fora = Math.hypot(v.x, v.z); if (fora > R - .6) { v.x *= (R - .6) / fora; v.z *= (R - .6) / fora; }
  let alvo = v.face; if (anda) alvo = Math.atan2(dx, dz); else if (p.onde === 'pessoa' && corpos.get(p.alvo)) { const o = corpos.get(p.alvo); alvo = Math.atan2(o.x - v.x, o.z - v.z); } else if (p.onde === 'parede') alvo = Math.atan2(v.x, v.z); else if (p.onde === 'altar') alvo = Math.atan2(ALTAR[0] - v.x, ALTAR[1] - v.z); else alvo = 0;
  let g = alvo - v.face; g = Math.atan2(Math.sin(g), Math.cos(g)); v.face += g * Math.min(1, dt * 10);
  const sw = anda ? Math.sin(v.fase) * .8 : 0, bate = Math.max(0, Math.sin(t * 7 + p.id)), P = { be: -sw * .9, bd: sw * .9, pE: sw, pD: -sw, incl: anda ? .07 : 0 };
  const joelhos = !anda && /adorando|implorando|ajoelhad/.test(v.faz);
  if (joelhos) { const sobe = Math.sin(t * 2 + p.id); P.pE = P.pD = 1.5; P.incl = .35 + sobe * .25; P.be = P.bd = -2.3 - sobe * .5; }
  else if (!anda) {
    if (/brigando|batendo|caçando/.test(v.faz)) { P.bd = -2.2 * bate; P.be = -1.5 * Math.max(0, Math.sin(t * 7 + p.id + 3.1)); P.incl = .2; }
    else if (/plant|colh|roub/.test(v.faz)) { P.incl = .55; P.be = P.bd = -.9 - bate * .4; }
    else if (/convers|escondid/.test(v.faz)) P.bd = -.6 - Math.abs(Math.sin(t * 3 + p.id)) * .7;
  }
  _b.makeRotationY(v.face); _b.premultiply(_r.makeTranslation(v.x, QUADRIL * (joelhos ? .55 : 1) + (anda ? Math.abs(Math.sin(v.fase)) * .06 : 0), v.z)); _b.multiply(_r.makeRotationX(P.incl));
  const pele = PELES[p.id], cor = hexRGB(p.cor); let o = 0; for (const q of [pele, cor.map(x => x * .55 + .04), pele, hexRGB('#2b2420'), cor, cor]) { PK[o++] = q[0]; PK[o++] = q[1]; PK[o++] = q[2]; }
  PK[18] = P.be; PK[19] = P.bd; PK[20] = P.pE; PK[21] = P.pD; PK[22] = 0; PK[23] = 0;
  const i = L.corpo.por(_b); for (let q = 0; q < 6; q++) L.corpo.A['aK' + q].array.set(PK.subarray(q * 4, q * 4 + 4), i * 4);
  const cab = L.cab[p.sexo === 'F' ? [5, 5, 2, 5, 5][p.id] : [1, 0, 2, 1, 0][p.id]], j = cab.por(_n.copy(_b).multiply(_r.makeTranslation(0, PESCOCO, 0)));
  cab.A.aPele.array.set(pele, j * 3); cab.A.aCabelo.array.set(p.idade > 52 ? hexRGB('#c9c5bd') : CABELOS[p.id], j * 3); cab.A.aAcess.array.set(cor, j * 3); cab.A.aAba.array.set(cor, j * 3);
  cab.A.aExpr.array[j] = /brig|matar|tramando/.test(v.faz) || p.raiva > 50 || p.saude < 35 ? 1 : (t * .7 + p.id * .37) % 3.2 < .12 ? 3 : 0;
  L.sombra.por(mz(v.x, .07, v.z)); L.anel.por(mz(v.x, .09, v.z, 0, p.id === sel ? 1.4 : 1), cru(p.id === sel ? '#ffffff' : p.cor));
}

/* ---------- câmera ---------- */
let giro = 0, incl = .82, dist = 39;
function ajustar() { const d = Math.min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.25 : 1.5), w = tela.clientWidth || 1, h = tela.clientHeight || 1; renderer.setPixelRatio(d); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); rot.width = w * d; rot.height = h * d; }
const dedos = new Map(); let andou = 0;
tela.addEventListener('pointerdown', e => { tela.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.offsetX, e.offsetY]); if (dedos.size === 1) andou = 0; });
tela.addEventListener('pointermove', e => {
  const a = dedos.get(e.pointerId); if (!a) return; const b = [e.offsetX, e.offsetY];
  if (dedos.size === 1) { giro -= (b[0] - a[0]) * .008; incl = Math.min(1.45, Math.max(.25, incl + (b[1] - a[1]) * .006)); andou += Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); }
  else { const o = [...dedos].find(d => d[0] !== e.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(b[0] - o[0], b[1] - o[1]); if (d0 > 10) dist = Math.min(90, Math.max(14, dist * d0 / d1)); andou = 99; }
  dedos.set(e.pointerId, b);
});
const naTela = (x, y, z) => { _v.set(x, y, z).project(camera); return [(_v.x + 1) / 2 * tela.clientWidth, (1 - _v.y) / 2 * tela.clientHeight]; };
const solta = e => {
  if (e.type === 'pointerup' && andou < 8 && dedos.size === 1) { let m = -1, md = 36; for (const p of D.gente) { const v = corpos.get(p.id); if (p.fora || !v) continue; const q = naTela(v.x, 1.1, v.z), d = Math.hypot(q[0] - e.offsetX, q[1] - e.offsetY); if (d < md) { md = d; m = p.id; } } sel = m; if (m >= 0) { mudarAba('pessoas'); document.body.classList.remove('dobrado'); } pintar(true); }
  dedos.delete(e.pointerId);
};
tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
tela.addEventListener('wheel', e => { e.preventDefault(); dist = Math.min(90, Math.max(14, dist * (e.deltaY < 0 ? .88 : 1.14))); }, { passive: false });

/* ---------- textos e painéis ---------- */
const nome = id => { const p = D.gente[id]; return `<b data-id="${+p.id}"><i class="cor" style="background:${p.cor}"></i>${esc(p.nome)}</b>`; };
const frase = e => esc(e.x).replace(/\{(\d)\}/g, (_, i) => e.q[i] === undefined ? '' : nome(e.q[i]));
let baloes = [];
function diario() {
  if (D.nlog === visto) return;
  const novas = D.log.filter(e => e.n > visto); visto = D.nlog;
  const l = $('linhas'), noFim = l.scrollHeight - l.scrollTop - l.clientHeight < 40;
  for (const e of novas.slice(-60)) { const el = document.createElement('p'); el.className = e.t; el.innerHTML = `<small>${esc(e.d)}</small>${frase(e)}`; l.append(el); }
  while (l.children.length > 200) l.firstChild.remove();
  if (noFim) l.scrollTop = l.scrollHeight;
  for (const e of novas) {
    if (e.t === 'f') { baloes = baloes.filter(b => b.id !== e.q[0]); baloes.push({ id: e.q[0], x: e.x.replace('{0}: ', ''), ate: performance.now() + 3500 }); if (baloes.length > 3) baloes.shift(); }
    if (/matou|morreu|não resistiu|condenad/.test(e.x)) som.tocar('guerra', .7, 3);
    else if (/TU DEU|te cultuam|profeta|ajoelharam/.test(e.x)) som.tocar('paz', 1, 2);
    else if (/são um casal|comida é de todo/.test(e.x)) som.tocar('nasceu', 1, 2);
    else if (/partiu pra cima|tentou matar/.test(e.x)) som.tocar('espada', 1, .5);
    else if (/QUEBROU|vidro rachou/.test(e.x)) som.tocar('trovao', 1, 1);
    else if (/traindo|roubando/.test(e.x)) som.tocar('marco', .7, 2);
  }
}
const barra = (rotulo, v, ruim) => `<div class="barra"><span>${rotulo}</span><i><u style="width:${Math.round(v)}%;background:${ruim ? '#ff5a48' : '#ffd774'}"></u></i></div>`;
const laco = v => v > 50 ? 'confia muito' : v > 18 ? 'gosta' : v > -18 ? 'tanto faz' : v > -50 ? 'não confia' : 'odeia';
let dedoAte = 0;
for (const ev of ['pointerdown', 'scroll']) $('pessoas').addEventListener(ev, () => dedoAte = performance.now() + 900, { passive: true, capture: true });
function cartoes() {
  $('pessoas').innerHTML = [...D.gente].sort((a, b) => (b.id === sel) - (a.id === sel)).map(p => `<article class="${p.fora ? 'fora' : ''}"><h3><i class="cor" style="background:${p.cor}"></i>${esc(p.nome)}, ${p.idade}</h3>
    <p>${esc(p.jeito)}${p.mortes ? '. Já matou ' + p.mortes : ''}</p>
    ${p.fora ? `<p><b>${p.fora === 'saiu' ? 'Saiu do domo' : 'Morreu'}</b></p>` : `<p>Agora: <b>${esc(p.faz)}</b>${p.par !== null ? '. Junto com ' + esc(D.gente[p.par].nome) : ''}</p>
    ${barra('Fé em ti', p.fe)}${barra('Fome', p.fome, p.fome > 50)}${barra('Saúde', p.saude, p.saude < 40)}${barra('Esperança', p.esp, p.esp < 35)}${barra('Raiva', Math.min(100, p.raiva), p.raiva > 50)}
    <p>Comida guardada: ${Math.floor(p.comida)}</p>
    <p class="lacos">${D.gente.filter(q => q !== p && !q.fora).map(q => `<span class="${p.conf[q.id] > 18 ? 'bom' : p.conf[q.id] < -18 ? 'ruim' : ''}">${esc(q.nome)}: ${laco(p.conf[q.id])}</span>`).join('')}</p>`}</article>`).join('');
}
function pintar(forca) {
  $('data').innerHTML = `Ano <b>${Math.floor(D.dia / 365) + 1}</b>, dia ${D.dia % 365 + 1}`;
  $('estado').textContent = `Adoração ${Math.round(adoracao())}% · ${D.gente.filter(p => !p.fora).length} no domo · sementes ${D.sementes} · canteiros ${D.canteiros.length} · animais ${D.bichos.length}${D.rachadura > 0 ? ' · rachadura ' + Math.floor(D.rachadura / CFG.forcaDomo * 100) + '%' : ''}`;
  $('fim').hidden = !D.fim;
  if (aba === 'pessoas' && (forca || performance.now() > dedoAte)) cartoes();
}
function mudarAba(a) { aba = a; document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.a === a)); $('linhas').hidden = a !== 'diario'; $('pessoas').hidden = a !== 'pessoas'; pintar(true); }
function marcaVel() { document.querySelectorAll('[data-d]').forEach(b => b.classList.toggle('on', +b.dataset.d === vel)); }
$('vels').innerHTML = VELS.map(([n, v]) => `<button data-d="${v}">${n}</button>`).join('');
$('vels').onclick = e => { const b = e.target.closest('button'); if (b) { vel = +b.dataset.d; acc = 0; forteVisto = D.forte; marcaVel(); } };
$('poderes').onclick = e => { const b = e.target.closest('button'); if (b) { poder(b.dataset.p, sel); for (const v of corpos.values()) v.troca = 0; diario(); pintar(true); } };
document.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (b) { document.body.classList.remove('dobrado'); $('dobra').textContent = '▼ Minimizar painel'; mudarAba(b.dataset.a); } };
$('linhas').onclick = e => { const b = e.target.closest('b[data-id]'); if (b) { sel = +b.dataset.id; mudarAba('pessoas'); } };
$('dobra').onclick = () => { const d = document.body.classList.toggle('dobrado'); $('dobra').textContent = d ? '▲ Abrir painel' : '▼ Minimizar painel'; };
const guardar = () => { try { localStorage.setItem(CHAVE, salvar()); } catch { } };
function comecar(novo) {
  let ok = false;
  if (!novo) try { const t = localStorage.getItem(CHAVE); ok = !!t && carregar(t); } catch { }
  if (!ok) novoDomo();
  corpos.clear(); baloes = []; visto = 0; forteVisto = D.forte; sel = -1; raioVisto = D.raioNum; acc = 0; rachaN = -1; $('linhas').textContent = ''; diario(); pintar(true);
}
let armado = 0;
$('recomecar').onclick = () => { if (!armado) { $('recomecar').textContent = 'Apagar este domo?'; armado = setTimeout(() => { armado = 0; $('recomecar').textContent = 'Recomeçar'; }, 3000); return; } clearTimeout(armado); armado = 0; $('recomecar').textContent = 'Recomeçar'; comecar(true); };
$('outra').onclick = () => comecar(true);

/* ---------- laço ---------- */
let antes = 0, t = 0, ultimoPainel = 0, ultimoSave = 0;
function quadro(agora) {
  const dt = Math.min(.1, (agora - antes) / 1000 || 0); antes = agora;
  if (vel && !document.hidden && !D.fim) {
    t += dt; acc += dt * vel;
    for (; acc >= 1; acc--) {
      dia();
      // momento forte: o tempo freia pra dar pra ver
      if (D.forte > forteVisto) { forteVisto = D.forte; if (vel > 1 && $('freia').checked) { vel = 1; acc = 0; marcaVel(); break; } }
      if (D.fim) break;
    }
  }
  const h = Math.cos(incl) * dist, longe = Math.max(1, 1.02 / camera.aspect);
  camera.position.set(Math.sin(giro) * h * longe, Math.sin(incl) * dist * longe, Math.cos(giro) * h * longe); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
  for (const l of todos()) l.n = 0;
  const chove = D.dia < D.chuva; U.uTint.value.set(...(chove ? [.82, .86, .92] : [1, 1, 1])); U.uNevCor.value.set(.3, .5, .6);
  for (const [x, z, s] of ARVORES) L.arvore.por(mz(x, 0, z, x, s));
  for (let i = 0; i < 7; i++) L.pedra.por(mz(10 - i * .7, 0, 3 + (i % 3) * .9, i, .8));
  L.casa.por(mz(CASA[0], 0, CASA[1], 0, 1.3)); L.fogueira.por(mz(FOGO[0], 0, FOGO[1]));
  for (let k = 0; k < 3; k++) L.chama.por(mz(FOGO[0] + Math.sin(k * 2.1) * .25, .2, FOGO[1] + Math.cos(k * 2.1) * .25, 0, .8 + Math.sin(t * 9 + k * 2) * .2), cru(k ? '#ff8a1e' : '#ffd23a'));
  for (const k of D.canteiros) { L.rocado.por(mz(k.x, .04, k.z)); if (k.pronto) L.maduro.por(mz(k.x, .04, k.z)); else L.broto.por(mz(k.x, .04, k.z, 0, .25 + Math.min(k.idade, 45) / 65)); }
  for (const b of D.bichos) { const y = Math.abs(Math.sin(t * 3 + b.id)) * .06; L[b.t].por(mz(b.x + Math.sin(t * .4 + b.id) * .8, y, b.z + Math.cos(t * .3 + b.id) * .8, t * .4 + b.id + Math.PI / 2)); }
  for (const g of D.covas) L.cruz.por(mz(g.x, 0, g.z));
  if (D.altar) { L.pedra.por(mz(ALTAR[0], 0, ALTAR[1], 0, 1.7)); L.pedra.por(mz(ALTAR[0], .7, ALTAR[1], 2, 1.1)); L.chama.por(mz(ALTAR[0], 1.35, ALTAR[1], 0, 1 + Math.sin(agora / 120) * .2), cru('#ffe27a')); }
  for (const p of D.gente) if (!p.fora) pessoa(p, t, dt);
  if (D.raioNum !== raioVisto) { raioVisto = D.raioNum; const v = corpos.get(D.raioEm); if (v) { raio.position.set(v.x, 0, v.z); raioAte = agora + 450; som.tocar('trovao', 1, .3); } }
  raio.visible = agora < raioAte;
  for (const l of todos()) l.fechar();
  desenharRacha();
  renderer.render(cena, camera);
  const d = renderer.getPixelRatio(), vw = tela.clientWidth; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, vw, tela.clientHeight); c.textAlign = 'center';
  baloes = baloes.filter(b => b.ate > agora && !D.gente[b.id].fora);
  for (const p of D.gente) {
    const v = corpos.get(p.id); if (p.fora || !v) continue;
    const q = naTela(v.x, 2.5, v.z);
    c.font = '900 12px Nunito,sans-serif'; c.lineWidth = 3.5; c.strokeStyle = '#04202b'; c.strokeText(p.nome, q[0], q[1]); c.fillStyle = '#fff'; c.fillText(p.nome, q[0], q[1]);
    const b = baloes.find(b => b.id === p.id); if (!b) continue;
    c.font = '700 13px Nunito,sans-serif';
    const w = Math.min(vw - 8, c.measureText(b.x).width + 16), x = Math.min(Math.max(q[0] - w / 2, 4), vw - w - 4);
    c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(x, q[1] - 40, w, 24, 9); c.fill(); c.fillStyle = '#1b120c'; c.fillText(b.x, x + w / 2, q[1] - 23, w - 12);
  }
  som.fundo(chove ? 'chuva' : 'sol', 1);
  if (vel && Math.random() < dt * .25) som.tocar(D.bichos.length && Math.random() < .6 ? D.bichos[0].t : 'passaro', .7, 2);
  diario();
  if (agora - ultimoPainel > 400) { ultimoPainel = agora; pintar(); }
  if (agora - ultimoSave > 10000) { ultimoSave = agora; guardar(); }
  requestAnimationFrame(quadro);
}
new ResizeObserver(ajustar).observe($('mapa'));
addEventListener('visibilitychange', () => { if (document.hidden) guardar(); }); addEventListener('pagehide', guardar);
ajustar(); comecar(false); mudarAba('diario'); marcaVel(); requestAnimationFrame(quadro);
