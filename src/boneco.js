import * as THREE from 'three';
// Bonecos low poly com contorno.
const ATLAS_CORPO = {}, ATLAS_BONE = {}, BONE = {}, uvDe = () => null, facesCaixa = () => null;
const CORPO = { bermuda: {}, manga: null };

// Estilo novo (aprovado no visualizador_estilo_novo.html): low poly sujo, cor chapada,
// sombra de 3 tons e contorno preto grosso de HQ. As cores aqui são tratadas "cruas"
// (valores sRGB direto no shader), igual no visualizador.

// o boneco é modelado nas medidas do visualizador e convertido pra escala do jogo:
// quadril na origem, K = 0,75 (cabeça fica na mesma altura do boneco antigo)
export const K = 0.75, QUADRIL_V = 0.74, PESCOCO_V = 1.77;
export const QUADRIL = QUADRIL_V * K;            // altura do quadril em pé (s = 1)
export const PESCOCO = (PESCOCO_V - QUADRIL_V) * K; // pescoço acima do quadril
export const PIV_BRACO = [0.55 * K, (1.62 - QUADRIL_V) * K]; // x, y do ombro
export const PIV_PERNA = 0.19 * K;

const _s = { r: 0, g: 0, b: 0 };
export function srgb(c) { c.getRGB(_s, THREE.SRGBColorSpace); return _s; } // THREE.Color (linear) -> sRGB cru
export function hexRGB(h) { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }

// ---------- montador: junta as peças numa geometria só com os atributos do toon ----------
//  aOut  = direção pra "inchar" a peça e fazer o contorno
//  aTipo = de onde vem a cor (ver FS) · aMembro = 0 corpo · 1/2 braço (+x/-x) · 3/4 perna (+x/-x)
//          5/6 sobrancelha (-x/+x) · 7 olho · aPiv = centro da peça (pras expressões)
export class Montador {
  constructor(base, comPiv = false) { this.comPiv = comPiv; this.base = base || new THREE.Matrix4(); this.P = []; this.U = []; this.O = []; this.T = []; this.M = []; this.S = []; this.C = []; this.V = []; }
  add(geo, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.computeBoundingBox();
    const c = new THREE.Vector3(), h = new THREE.Vector3();
    const caixa = o.caixa || g.boundingBox; // caixa: pedaço recortado usa a da peça inteira, pra o contorno não abrir
    caixa.getCenter(c); caixa.getSize(h).multiplyScalar(0.5);
    const pos = g.attributes.position, uv = g.attributes.uv;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot || [0, 0, 0])));
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...(o.pos || [0, 0, 0])), q, new THREE.Vector3(...(o.esc || [1, 1, 1])));
    m.premultiply(this.base);
    const piv = new THREE.Vector3(...(o.pos || [0, 0, 0])).applyMatrix4(this.base);
    const v = new THREE.Vector3(), d = new THREE.Vector3();
    const cor = hexRGB(o.cor || '#ffffff'), sujo = o.sujo != null ? o.sujo : 0.09;
    if (o.eixo) { c.x = 0; c.z = 0; h.z = h.x; }
    const cl = (x) => Math.max(-1, Math.min(1, x));
    let fs = 1;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      if (o.contorno === false) d.set(0, 0, 0);
      else d.set(h.x > 1e-4 ? cl((v.x - c.x) / h.x) : 0, h.y > 1e-4 ? cl((v.y - c.y) / h.y) : 0, h.z > 1e-4 ? cl((v.z - c.z) / h.z) : 0).applyQuaternion(q);
      v.applyMatrix4(m);
      this.P.push(v.x, v.y, v.z); this.O.push(d.x, d.y, d.z); this.V.push(piv.x, piv.y, piv.z);
      // UV: regiao = peça inteira num retângulo · faces = caixa com 6 retângulos · grupos = cilindro [lado, topo, base]
      // (o .25 no tipo avisa o shader que ESTE vértice tem imagem; sem retângulo ele fica cor sólida)
      let r = null, temImg = false, gi = 0;
      if (uv) {
        if (o.regiao) r = o.regiao;
        else if (o.faces) r = o.faces[Math.min(5, (i / 6) | 0)];
        else if (o.grupos) { for (let k = 0; k < g.groups.length; k++) if (i >= g.groups[k].start && i < g.groups[k].start + g.groups[k].count) gi = k; r = o.grupos[gi] || null; }
      }
      if (r) {
        let u = uv.getX(i);
        if (o.gomos && gi === 0) { // cilindro de N gomos: gira a faixa pra a FRENTE cair no gomo certo
          const n = o.gomos; if (i % 3 === 0) { const a = [0, 1, 2].map((q) => uv.getX(i + q)); this._seg = Math.floor(Math.min(...a) * n + 1e-3); }
          u = (((this._seg + (o.desloc || 0)) % n) + (u * n - this._seg)) / n;
        }
        this.U.push(r[0] + u * (r[2] - r[0]), r[1] + uv.getY(i) * (r[3] - r[1])); temImg = true;
      } else this.U.push(0.5, 0.5);
      this.T.push((o.tipo != null ? o.tipo : 7) + (temImg && o.tipo ? 0.25 : 0)); this.M.push(o.membro || 0);
      if (i % 3 === 0) fs = 1 - Math.random() * sujo;
      this.S.push(fs); this.C.push(cor[0], cor[1], cor[2]);
    }
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', F(this.P, 3)); g.setAttribute('uv', F(this.U, 2)); g.setAttribute('aOut', F(this.O, 3));
    // tipo, membro e sujo juntos num atributo só (o WebGL só aceita 16 atributos por vértice)
    const info = []; for (let i = 0; i < this.T.length; i++) info.push(this.T[i], this.M[i], this.S[i]);
    g.setAttribute('aInfo', F(info, 3)); g.setAttribute('aCor', F(this.C, 3));
    if (this.comPiv) g.setAttribute('aPiv', F(this.V, 3));
    g.computeBoundingSphere(); return g;
  }
}
export const Bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const Cy = (rt, rb, h, seg, ts, aberto, tl) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, !!aberto, ts || 0, tl || Math.PI * 2);
// geometria "irmã": mesmos buffers, atributos de instância próprios
export function irma(geo) { const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.boundingSphere = geo.boundingSphere; return g; }

// ---------- shaders ----------
export const U = {
  uLuz: { value: new THREE.Vector3(-0.45, 0.78, 0.6).normalize() },
  uTint: { value: new THREE.Vector3(1, 1, 1) },
  uNevCor: { value: new THREE.Vector3(0.9, 0.8, 0.7) }, uNev: { value: new THREE.Vector2(180, 520) },
  uNoite: { value: 0 }, uRef: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] },
  uLarg: { value: 0.028 }, uTinta: { value: new THREE.Vector3(0.07, 0.055, 0.045) },
};
const VS = `
attribute vec3 aOut; attribute vec3 aInfo; attribute vec3 aCor;
#ifdef CORPO
attribute vec4 aK0; attribute vec4 aK1; attribute vec4 aK2; attribute vec4 aK3; attribute vec4 aK4; attribute vec4 aK5;
#endif
#ifdef CABECA
attribute vec3 aPiv; attribute vec3 aPele; attribute vec3 aCabelo; attribute vec3 aAcess; attribute vec3 aAba; attribute float aExpr;
#endif
uniform float uLarg;
varying vec3 vMundo; varying vec2 vUv; varying vec3 vBase; varying float vTex; varying float vSujo; varying float vSum;
vec3 rx(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(v.x, v.y*c - v.z*s, v.y*s + v.z*c); }
vec3 rz(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(v.x*c - v.y*s, v.x*s + v.y*c, v.z); }
void main(){
  vec3 p = position, o = aOut, base = aCor; float tex = 0.0; float sum = 0.0; float aTipo = aInfo.x, m = aInfo.y, aSujo = aInfo.z;
  #ifdef CORPO
  vec3 aPele = aK0.xyz, aBerm = vec3(aK0.w, aK1.xy), aCanela = vec3(aK1.zw, aK2.x), aTenis = aK2.yzw, aManga = aK3.xyz, aCamisa = vec3(aK3.w, aK4.xy);
  vec4 aMemb = vec4(aK4.zw, aK5.xy); sum = aK5.z;
  if (m > 0.5 && m < 4.5) {
    float lado = (m < 1.5 || (m > 2.5 && m < 3.5)) ? 1.0 : -1.0;
    bool braco = m < 2.5;
    vec3 piv = braco ? vec3(${PIV_BRACO[0].toFixed(4)}*lado, ${PIV_BRACO[1].toFixed(4)}, 0.0) : vec3(${PIV_PERNA.toFixed(4)}*lado, 0.0, 0.0);
    float a = m < 1.5 ? aMemb.y : (m < 2.5 ? aMemb.x : (m < 3.5 ? aMemb.w : aMemb.z));
    float az = braco ? lado*0.08 : 0.0;
    if (aK5.w > 0.5) {
      float kE = mod(aK5.w, 64.0), kD = mod(floor(aK5.w / 64.0), 64.0), co = floor(aK5.w / 4096.0);
      bool coxa = aTipo > 2.5 && aTipo < 3.5;
      float dob = braco ? -co : (lado > 0.0 ? kD : kE), yj = braco ? ${((1.35 - QUADRIL_V) * K).toFixed(4)} : ${((0.46 - QUADRIL_V) * K).toFixed(4)};
      if (braco ? position.y < yj + 0.02 : !coxa) { vec3 j = vec3(piv.x, yj, 0.0); p = rx(p - j, dob * 0.036) + j; o = rx(o, dob * 0.036); }
    }
    p = rz(rx(p - piv, a), az) + piv; o = rz(rx(o, a), az);
  }
  if (aTipo < 0.5) { tex = 1.0; base = aCamisa; }
  else if (aTipo < 1.5) base = aPele;
  else if (aTipo > 2.5 && aTipo < 3.5) base = aBerm;
  else if (aTipo > 3.5 && aTipo < 4.5) base = aCanela;
  else if (aTipo > 4.5 && aTipo < 5.5) base = aTenis;
  else if (aTipo > 5.5 && aTipo < 6.5) base = aManga;
  #endif
  #ifdef CABECA
  float e = floor(aExpr + 0.001); sum = fract(aExpr);
  if (m > 4.5 && m < 6.5) { // sobrancelha (modelada brava): calma levanta o canto, nocaute fica reta
    float lado = m < 5.5 ? -1.0 : 1.0;
    float da = (e < 0.5 || e > 2.5) ? -lado*0.55 : (e < 1.5 ? 0.0 : -lado*0.32);
    vec3 q = rz(p - aPiv, da); if (e < 0.5 || e > 2.5) q.y += 0.015; p = aPiv + q;
  }
  if (m > 6.5 && m < 7.5 && e > 1.5) { p.y = aPiv.y + (p.y - aPiv.y) * 0.18; }
  if (aTipo > 0.5 && aTipo < 1.5) base = aPele;
  else if (aTipo > 1.5 && aTipo < 2.5) base = aCabelo;
  else if (aTipo > 7.5 && aTipo < 8.5) base = aAcess;
  else if (aTipo > 8.5 && aTipo < 9.5) base = aAba;
  #endif
  vec4 w = vec4(p, 1.0), oo = vec4(o, 0.0);
  #ifdef USE_INSTANCING
  w = instanceMatrix * w; oo = instanceMatrix * oo;
  #endif
  w = modelMatrix * w; oo = modelMatrix * oo;
  #ifdef CONTORNO
  float dist = length(cameraPosition - w.xyz);
  // contorno engrossa até ~70 m e depois afina: de longe não vira borrão preto
  w.xyz += oo.xyz * uLarg * (0.55 + min(dist, 70.0) * 0.06) * (1.0 - smoothstep(90.0, 240.0, dist) * 0.75);
  #endif
  if (fract(aTipo) > 0.1) tex = 1.0; // peça com imagem (manga, bermuda, boné)
  vMundo = w.xyz; vUv = uv; vBase = base; vTex = tex; vSujo = aSujo; vSum = sum;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FS = `
uniform sampler2D map; uniform float uTem; uniform vec3 uLuz; uniform vec3 uTint; uniform vec3 uNevCor; uniform vec2 uNev; uniform vec3 uTinta; uniform float uOpac; uniform float uNoite; uniform vec4 uRef[4];
varying vec3 vMundo; varying vec2 vUv; varying vec3 vBase; varying float vTex; varying float vSujo; varying float vSum;
void main(){
  float nev = max(smoothstep(uNev.x, uNev.y, length(vMundo - cameraPosition)), vSum);
  #ifdef CONTORNO
  float dC = length(vMundo - cameraPosition);
  gl_FragColor = vec4(mix(uTinta * uTint, uNevCor, max(nev, smoothstep(110.0, 300.0, dC) * 0.5)), uOpac);
  #else
  vec3 b0 = vBase;
  if (vTex > 0.5 && uTem > 0.5) { vec4 tx = texture2D(map, vUv); b0 = vBase * (1.0 - tx.a) + tx.rgb; } // imagem com transparência deixa a cor sólida aparecer
  vec3 b = b0;
  b = mix(vec3(0.13, 0.12, 0.11), vec3(1.0), b) * vSujo;            // preto de tinta, não preto absoluto
  vec3 n = normalize(cross(dFdx(vMundo), dFdy(vMundo)));              // face chapada (low poly)
  float d = dot(n, uLuz);
  float tom = d > 0.42 ? 1.0 : (d > -0.08 ? 0.76 : 0.54);              // 3 tons, sem degradê
  vec3 luz = b * tom * uTint;
  if (uNoite > 0.5) {
    // refletores do estádio: banho de luz quente em volta de cada torre
    float lit = 0.0;
    for (int i = 0; i < 4; i++) { if (uRef[i].w > 1.0) { float dd = length(vMundo - uRef[i].xyz); lit += smoothstep(uRef[i].w, 0.0, dd); } }

    luz = mix(luz, b * tom * vec3(0.98, 0.97, 0.93) * 0.95, min(lit, 1.0) * 0.75);
    // janelas acesas (prédios e casas): ~55% das janelas
    bool jan = b0.b < 0.32 && b0.b > b0.r * 1.3 && b0.g > b0.r * 1.1;
    #ifdef CABECA
    jan = false;
    #endif
    #ifdef CORPO
    jan = false;
    #endif
    if (jan) {
      vec2 cel = vec2(floor(vMundo.y / 3.1), floor((vMundo.x + vMundo.z) / 2.9));
      float h = fract(sin(dot(cel, vec2(12.9898, 78.233))) * 43758.5453);
      if (h < 0.55) luz = vec3(1.0, 0.82 + h * 0.2, 0.46) * 1.05;
    }
  }
  gl_FragColor = vec4(mix(luz, uNevCor, nev), uOpac);
  #endif
}`;
export function matToon(op = {}) {
  const defines = {}; if (op.corpo) defines.CORPO = ''; if (op.cabeca) defines.CABECA = ''; if (op.contorno) defines.CONTORNO = '';
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: op.map || null }, uTem: { value: op.map ? 1 : 0 }, uOpac: { value: 1 }, ...U },
    vertexShader: VS, fragmentShader: FS, defines, side: op.contorno ? THREE.BackSide : (op.lados ? THREE.DoubleSide : THREE.FrontSide),
  });
}
// luz do horário (manhã/tarde/noite) e névoa da cidade
export function ajustarLuz(H, fog) {
  if (H) {
    const sp = new THREE.Vector3(...H.solPos).normalize(); sp.y = Math.max(sp.y, 0.55); U.uLuz.value.copy(sp.normalize());
    U.uNoite.value = H.noite ? 1 : 0; if (!H.noite) U.uRef.value.forEach((v) => v.set(0, 0, 0, 0));
    U.uTint.value.set(...(H.noite ? [0.72, 0.78, 0.95] : H.solPos[0] < 0 ? [1.0, 0.95, 0.88] : [1, 1, 1]));
  }
  if (fog) { const c = srgb(fog.color); U.uNevCor.value.set(c.r, c.g, c.b); U.uNev.value.set(fog.near, fog.far); }
}

// ---------- modelos ----------
const PELE = { tipo: 1 }, CAB = { tipo: 2 };
const TH = Math.PI + Math.PI / 6;

// por cima do ombro, nada saltando. Larguras (meia-largura em x) por altura, nas medidas do modelo:
const DECOTE_F = [[1.46, 0], [1.56, 0.1], [1.78, 0.12]], DECOTE_C = [[1.6, 0], [1.7, 0.12], [1.78, 0.12]]; // dentro disso é pele
const CAVA = [[1.32, 0.46], [1.5, 0.31], [1.7, 0.265], [1.78, 0.265]];                                      // fora disso é pele
const naAltura = (t, y) => { if (y < t[0][0]) return null; let i = 1; while (i < t.length - 1 && y > t[i][0]) i++; const [a, va] = t[i - 1], [b, vb] = t[i]; return va + (vb - va) * (y - a) / (b - a); };
function partir(pol, f) { // corta um polígono convexo pela reta f = 0 e devolve os dois lados
  const mais = [], menos = [];
  for (let i = 0; i < pol.length; i++) {
    const a = pol[i], b = pol[(i + 1) % pol.length], fa = f(a), fb = f(b);
    if (fa >= -1e-9) mais.push(a); if (fa <= 1e-9) menos.push(a);
    if ((fa > 1e-9 && fb < -1e-9) || (fa < -1e-9 && fb > 1e-9)) { const k = fa / (fa - fb), m = a.map((v, j) => v + (b[j] - v) * k); mais.push(m); menos.push(m); }
  }
  return [mais, menos].filter((q) => q.length > 2);
}
function recorteRegata(M, geo, y0, alca) {
  const g = geo.toNonIndexed(); g.translate(0, y0, 0); g.computeBoundingBox();
  const P = g.attributes.position, T = g.attributes.uv, pano = [[], []], pele = [[], []];
  const alturas = [...new Set([...DECOTE_F, ...DECOTE_C, ...CAVA].map((k) => k[0]))];
  for (let i = 0; i < P.count; i += 3) {
    const tri = [0, 1, 2].map((k) => [P.getX(i + k), P.getY(i + k), P.getZ(i + k), T.getX(i + k), T.getY(i + k)]);
    if (alca) { // ombro: a alça repete a fileira de cima do pano; no disco de cima o u vem do ângulo
      const disco = Math.abs(tri[0][1] - tri[1][1]) < 1e-6 && Math.abs(tri[0][1] - tri[2][1]) < 1e-6;
      for (const v of tri) { if (disco) v[3] = 0.5 + Math.atan2(v[0], Math.abs(v[2])) / Math.PI / 6; v[4] = 0.97; }
    }
    let pedacos = [tri];
    for (const f of [(p) => p[0], (p) => p[2], ...alturas.map((y) => (p) => p[1] - y)]) pedacos = pedacos.flatMap((q) => partir(q, f));
    for (const q of pedacos) {
      const meio = (j) => q.reduce((a, p) => a + p[j], 0) / q.length, sx = meio(0) < 0 ? -1 : 1, ym = meio(1), dec = meio(2) > 0 ? DECOTE_F : DECOTE_C;
      let partes = [q];
      for (const t of [dec, CAVA]) if (naAltura(t, ym) != null) partes = partes.flatMap((r) => partir(r, (p) => sx * p[0] - (naAltura(t, p[1]) ?? naAltura(t, t[0][0]))));
      for (const r of partes) {
        const x = Math.abs(r.reduce((a, p) => a + p[0], 0) / r.length), y = r.reduce((a, p) => a + p[1], 0) / r.length, nu = (naAltura(dec, y) != null && x < naAltura(dec, y)) || (naAltura(CAVA, y) != null && x > naAltura(CAVA, y));
        const [pos, uv] = nu ? pele : pano;
        for (let k = 1; k < r.length - 1; k++) for (const v of [r[0], r[k], r[k + 1]]) { pos.push(v[0], v[1], v[2]); uv.push(v[3], v[4]); }
      }
    }
  }
  for (const [[pos, uv], op] of [[pano, { tipo: 0, regiao: [0.004, 0.5, 0.996, 1.0] }], [pele, PELE]]) {
    if (!pos.length) continue;
    const peca = new THREE.BufferGeometry(); peca.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); peca.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    M.add(peca, { ...op, caixa: g.boundingBox });
  }
}
const baseCorpo = () => new THREE.Matrix4().makeScale(K, K, K).multiply(new THREE.Matrix4().makeTranslation(0, -QUADRIL_V, 0));
// corpo: pernas, bermuda, tronco, braços (os membros giram no shader)
export function geoCorpo(semCamisa = false, regata = false) {
  const nu = semCamisa || regata; // braço de fora (sem manga): braço fino + cava e ombro na cor da pele
  const M = new Montador(baseCorpo());
  for (const [lado, mb] of [[1, 3], [-1, 4]]) {
    const x = 0.19 * lado;
    M.add(Bx(0.31, 0.32, 0.33), { pos: [x, 0.6, 0], tipo: 3, membro: mb, faces: facesCaixa(CORPO.bermuda.perna, ATLAS_CORPO, lado) });
    M.add(Bx(0.21, 0.34, 0.21), { pos: [x, 0.3, 0], tipo: 4, membro: mb });
    M.add(Bx(0.27, 0.16, 0.43), { pos: [x, 0.135, 0.06], tipo: 5, membro: mb });
    M.add(Bx(0.29, 0.07, 0.46), { pos: [x, 0.035, 0.065], cor: '#e8e4da', membro: mb });
    M.add(Bx(0.15, 0.03, 0.12), { pos: [x, 0.22, 0.18], cor: '#e8e4da', membro: mb, contorno: false });
  }
  M.add(Bx(0.66, 0.24, 0.37), { pos: [0, 0.8, 0], tipo: 3, faces: facesCaixa(CORPO.bermuda.quadril, ATLAS_CORPO) });
  if (semCamisa) { // puxador: sem camisa, camisa amarrada na cintura
    M.add(Cy(0.44, 0.35, 0.8, 6, TH, true), { pos: [0, 1.3, 0], ...PELE });
    M.add(Cy(0.3, 0.445, 0.08, 6, TH), { pos: [0, 1.74, 0], ...PELE });
    for (const lado of [1, -1]) M.add(Bx(0.27, 0.2, 0.07), { pos: [0.16 * lado, 1.5, 0.37], ...PELE }); // peitoral
    for (const y of [1.25, 1.08]) for (const lado of [1, -1]) M.add(Bx(0.15, 0.13, 0.06), { pos: [0.1 * lado, y, 0.365], ...PELE }); // abdômen
    M.add(Cy(0.39, 0.375, 0.17, 6, TH), { pos: [0, 0.99, 0], tipo: 0, regiao: [0.004, 0.65, 0.996, 0.775] }); // faixa da camisa amarrada (parte de baixo da camisa, na metade de cima do atlas)
    M.add(Bx(0.2, 0.15, 0.12), { pos: [0.14, 0.95, 0.37], tipo: 6 });
    M.add(Bx(0.11, 0.32, 0.07), { pos: [0.08, 0.77, 0.38], rot: [0, 0, 0.28], tipo: 6 });
    M.add(Bx(0.11, 0.3, 0.07), { pos: [0.22, 0.78, 0.37], rot: [0, 0, -0.22], tipo: 6 });
  } else if (regata) {
    recorteRegata(M, Cy(0.44, 0.35, 0.8, 6, TH, true), 1.3);
    recorteRegata(M, Cy(0.3, 0.445, 0.08, 6, TH), 1.74, true);
  } else {
    M.add(Cy(0.44, 0.35, 0.8, 6, TH, true), { pos: [0, 1.3, 0], tipo: 0, regiao: [0.004, 0.5, 0.996, 1.0] }); // camisa = metade de cima do atlas (512x256)
    M.add(Cy(0.3, 0.445, 0.08, 6, TH), { pos: [0, 1.74, 0], tipo: 6 });
  }
  for (const [lado, mb] of [[1, 1], [-1, 2]]) {
    const x = 0.56 * lado;
    if (nu) { M.add(Bx(0.2, 0.36, 0.2), { pos: [x, 1.5, 0], membro: mb, ...PELE }); M.add(Bx(0.11, 0.07, 0.2), { pos: [0.48 * lado, 1.69, 0], ...PELE }); }
    else M.add(Bx(0.26, 0.33, 0.26), { pos: [x, 1.5, 0], membro: mb, tipo: 6, faces: facesCaixa(CORPO.manga, ATLAS_CORPO, lado) });
    M.add(Bx(0.2, 0.4, 0.2), { pos: [x, 1.15, 0], membro: mb, ...PELE });
    M.add(Bx(0.23, 0.18, 0.23), { pos: [x, 0.87, 0.01], membro: mb, ...PELE });
  }
  M.add(Cy(0.16, 0.19, 0.16, 6), { pos: [0, 1.77, 0], ...PELE });
  return M.geo();
}
// cabeça (origem no pescoço): careca, curto, cacheado, bone, bandana
export const CABECAS = ['careca', 'curto', 'cacheado', 'bone', 'bandana', 'longo'];
export function geoCabeca(variante) {
  const M = new Montador(new THREE.Matrix4().makeScale(K, K, K).multiply(new THREE.Matrix4().makeTranslation(0, -PESCOCO_V, 0)), true);
  const Ts = Math.PI / 8;
  M.add(Cy(0.41, 0.35, 0.68, 8, Ts), { pos: [0, 2.12, 0], ...PELE });
  for (const ex of [-0.14, 0.14]) {
    M.add(Bx(0.075, 0.13, 0.04), { pos: [ex, 2.16, 0.36], cor: '#141414', contorno: false, membro: 7 });
    M.add(Bx(0.18, 0.055, 0.05), { pos: [ex, 2.29, 0.365], rot: [0, 0, ex < 0 ? -0.32 : 0.32], cor: '#141414', contorno: false, membro: ex < 0 ? 5 : 6 });
    M.add(Bx(0.08, 0.17, 0.13), { pos: [ex < 0 ? -0.4 : 0.4, 2.12, 0], ...PELE });
  }
  M.add(Bx(0.11, 0.14, 0.1), { pos: [0, 2.07, 0.39], ...PELE, contorno: false });
  M.add(Bx(0.17, 0.035, 0.03), { pos: [0, 1.93, 0.345], cor: '#141414', contorno: false });
  const rCab = (y) => 0.35 + 0.06 * (y - 1.78) / 0.68 + 0.014;
  const casca = (y0, y1) => M.add(Cy(rCab(y1), rCab(y0), y1 - y0, 8, Ts + Math.PI / 4, true, Math.PI * 5 / 4), { pos: [0, (y0 + y1) / 2, 0], eixo: true, ...CAB });
  if (variante === 'careca') M.add(Cy(0.25, 0.41, 0.15, 8, Ts), { pos: [0, 2.535, 0], ...PELE });
  if (variante === 'curto' || variante === 'cacheado') {
    if (variante === 'cacheado') M.add(Cy(0.3, 0.45, 0.3, 8, Ts), { pos: [0, 2.6, 0], ...CAB });
    else M.add(Cy(0.27, 0.425, 0.17, 8, Ts), { pos: [0, 2.545, 0], ...CAB });
    casca(1.98, 2.465);
    M.add(Cy(rCab(2.465), rCab(2.37), 0.095, 8, Ts - Math.PI / 2, true, Math.PI * 3 / 4), { pos: [0, 2.4175, 0], eixo: true, ...CAB });
  }
  if (variante === 'bone') {
    M.add(Cy(0.3, 0.45, 0.31, 8, Ts), { pos: [0, 2.58, 0], tipo: 8, grupos: [uvDe(BONE.cupula, ATLAS_BONE), uvDe(BONE.topo, ATLAS_BONE), null], gomos: 8, desloc: BONE.deslocGomos });
    M.add(Bx(0.1, 0.06, 0.1), { pos: [0, 2.765, 0], tipo: 9, contorno: false });
    M.add(Bx(0.58, 0.065, 0.4), { pos: [0, 2.46, 0.5], rot: [0.13, 0, 0], tipo: 9, faces: facesCaixa(BONE.aba, ATLAS_BONE) });
    casca(2.0, 2.44);
  }
  if (variante === 'longo') {
    M.add(Cy(0.3, 0.45, 0.24, 8, Ts), { pos: [0, 2.57, 0], ...CAB });
    casca(1.9, 2.46);
    M.add(Bx(0.72, 0.8, 0.2), { pos: [0, 1.98, -0.34], ...CAB });
    for (const lx of [-0.4, 0.4]) M.add(Bx(0.13, 0.62, 0.3), { pos: [lx, 2.08, -0.08], ...CAB });
  }
  if (variante === 'bandana') {
    M.add(Cy(0.445, 0.445, 0.17, 8, Ts), { pos: [0, 2.35, 0], tipo: 8, grupos: [uvDe(BONE.bandanaFaixa, ATLAS_BONE), null, null], gomos: 8, desloc: BONE.deslocGomos });
    M.add(Cy(0.28, 0.445, 0.24, 8, Ts), { pos: [0, 2.55, 0], tipo: 8, grupos: [uvDe(BONE.bandanaCone, ATLAS_BONE), uvDe(BONE.topo, ATLAS_BONE), null], gomos: 8, desloc: BONE.deslocGomos });
    M.add(Bx(0.16, 0.16, 0.13), { pos: [0, 2.36, -0.47], tipo: 9 });
    M.add(Bx(0.09, 0.3, 0.05), { pos: [-0.07, 2.2, -0.5], rot: [0, 0, -0.35], tipo: 9 });
    M.add(Bx(0.09, 0.3, 0.05), { pos: [0.07, 2.2, -0.5], rot: [0, 0, 0.35], tipo: 9 });
    casca(2.0, 2.27);
  }
  return M.geo();
}
// equipamentos (no espaço do corpo; os da mão vão com a matriz do braço)
export function geoItem(nome) {
  const M = new Montador(baseCorpo());
  if (nome === 'taco') {
    M.add(Cy(0.075, 0.04, 0.98, 6), { pos: [0.56, 0.69, 0.38], rot: [2.04, 0, 0], cor: '#a8743c' });
    M.add(Cy(0.05, 0.05, 0.16, 6), { pos: [0.56, 0.83, 0.12], rot: [2.04, 0, 0], cor: '#151515' });
  }
  if (nome === 'rojao') {
    M.add(Cy(0.075, 0.075, 0.75, 6), { pos: [0.6, 1.2, 0.28], rot: [0.5, 0, 0], cor: '#c8332a' });
    M.add(Cy(0.08, 0.08, 0.08, 6), { pos: [0.6, 1.5, 0.45], rot: [0.5, 0, 0], cor: '#f2c200' });
  }
  if (nome === 'mochila') {
    M.add(Bx(0.54, 0.62, 0.26), { pos: [0, 1.32, -0.5], cor: '#3f4a33' });
    M.add(Bx(0.4, 0.2, 0.1), { pos: [0, 1.12, -0.66], cor: '#3f4a33' });
    for (const dx of [-0.15, 0, 0.15]) {
      M.add(Cy(0.055, 0.055, 0.42, 6), { pos: [dx, 1.78, -0.5], cor: '#c8332a' });
      M.add(Cy(0.06, 0.06, 0.06, 6), { pos: [dx, 2.0, -0.5], cor: '#f2c200' });
    }
  }
  if (nome === 'pedra') M.add(new THREE.IcosahedronGeometry(0.15, 0), { pos: [0.58, 0.76, 0.12], cor: '#8d8a84' });
  if (nome === 'bolsa') {
    M.add(Bx(0.3, 0.28, 0.17), { pos: [-0.2, 0.86, 0.3], cor: '#7a5230' });
    M.add(new THREE.IcosahedronGeometry(0.08, 0), { pos: [-0.26, 1.02, 0.3], cor: '#8d8a84' });
    M.add(new THREE.IcosahedronGeometry(0.07, 0), { pos: [-0.13, 1.01, 0.31], cor: '#8d8a84' });
  }
  if (nome === 'megafone') {
    M.add(Cy(0.17, 0.06, 0.42, 8), { pos: [-0.66, 0.9, 0.22], rot: [Math.PI / 2, 0, 0.75], cor: '#f4f1ea' });
    M.add(Cy(0.18, 0.18, 0.05, 8), { pos: [-0.8, 0.9, 0.36], rot: [Math.PI / 2, 0, 0.75], cor: '#c8332a' });
    M.add(Bx(0.07, 0.16, 0.07), { pos: [-0.6, 0.8, 0.16], cor: '#141414' });
  }
  if (nome === 'escopeta') { // PM de bala de borracha
    M.add(Bx(0.09, 0.1, 0.95), { pos: [0.58, 0.86, 0.5], cor: '#1c1c1e' });
    M.add(Bx(0.1, 0.15, 0.28), { pos: [0.58, 0.8, 0.0], cor: '#6b4a2e' });
  }
  if (nome === 'escudo') M.add(Bx(0.95, 1.4, 0.08), { pos: [-0.25, 1.1, 0.5], cor: '#9fc3e6', sujo: 0.03 });
  if (nome === 'mastro') M.add(Cy(0.055, 0.055, 3.7, 6), { pos: [-0.73, 2.47, 0.33], cor: '#e6e2d8' });
  return M.geo();
}

