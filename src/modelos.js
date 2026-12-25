/* MODELOS 3D de tudo que os povos inventam */
export function modelos(Montador, Bx, Cy, THREE) {
  const peca = fn => { const M = new Montador(); fn((g, cor, pos, o = {}) => M.add(g, { cor, pos, ...o })); return M.geo(); };
  const Ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), Do = r => new THREE.DodecahedronGeometry(r, 0);
  const cone = (r, h, n) => Cy(0, r, h, n), Q = Math.PI / 4;
  const MADEIRA = '#8a5a2b', MADEIRA2 = '#b98a54', PALHA = '#d9b45a', BARRO = '#c4572f', CAL = '#efe0bd', PEDRA = '#a9a393', PEDRA2 = '#8b867a', FERRO = '#b9c2c9', ESCURO = '#2e2a28';
  const telhado = (a, r, h, y, cor, x = 0, z = 0) => a(cone(r, h, 4), cor, [x, y, z], { rot: [0, Q, 0] });
  const ameias = (a, r, y, n = 8) => { for (let i = 0; i < n; i++) { const t = i / n * 6.283; a(Bx(.3, .34, .3), PEDRA2, [Math.cos(t) * r, y, Math.sin(t) * r]); } };
  const quadrupede = (a, cor, c, alt, comp, larg, extra) => {
    a(Bx(larg, larg, comp), cor, [0, alt, 0]);
    for (const x of [-1, 1]) for (const z of [-1, 1]) a(Bx(.13, alt - larg / 2 + .1, .13), c, [x * (larg / 2 - .08), (alt - larg / 2) / 2, z * (comp / 2 - .12)]);
    extra(a, alt, comp, larg);
  };
  const casco = (a, comp, larg, cor) => { a(Bx(larg, .5, comp), cor, [0, .2, 0]); a(cone(larg * .71, 1.2, 4), cor, [0, .2, comp / 2 + .55], { rot: [Math.PI / 2, Q, 0], esc: [1, 1, .5] }); a(Bx(larg + .14, .14, comp), ESCURO, [0, .48, 0], { contorno: false }); };
  return {
    coqueiro: peca(a => {
      a(Cy(.17, .24, 1.3, 5), MADEIRA, [0, .65, 0], { rot: [0, 0, .08] }); a(Cy(.13, .17, 1.2, 5), '#9a6932', [-.18, 1.85, 0], { rot: [0, 0, .2] });
      for (let i = 0; i < 5; i++) { const t = i * 1.2566; a(Bx(1.4, .07, .5), i % 2 ? '#2f9a46' : '#1f7a3a', [-.3 + Math.cos(t) * .65, 2.38, Math.sin(t) * .65], { rot: [0, -t, -.28] }); }
      a(Ico(.2), '#6b4020', [-.25, 2.28, .05]);
    }),
    arvore: peca(a => { a(Cy(.2, .3, 1.3, 5), MADEIRA, [0, .65, 0]); a(Ico(1), '#3f8f3f', [0, 1.95, 0]); a(Ico(.65), '#54a64a', [.5, 2.5, .2]); a(Ico(.6), '#2f7a36', [-.55, 1.7, -.2]); }),
    toco: peca(a => { a(Cy(.24, .3, .35, 6), MADEIRA, [0, .15, 0]); a(Cy(.2, .2, .05, 6), '#d9b98a', [0, .35, 0], { contorno: false }); }),
    moita: peca(a => { a(Ico(.42), '#3c8f41', [0, .3, 0]); a(Ico(.3), '#4aa34a', [.36, .22, .14]); for (const p of [[.1, .66, .12], [-.3, .42, .26], [.45, .42, .3]]) a(Ico(.09), '#ff4b3e', p, { contorno: false }); }),
    rocha: peca(a => { a(Do(.55), '#9a968a', [0, .25, 0], { esc: [1.2, .75, 1] }); a(Do(.3), '#827e74', [.6, .1, .3]); }),
    fogueira: peca(a => { for (let i = 0; i < 7; i++) { const t = i * .9; a(Do(.18), PEDRA2, [Math.cos(t) * .65, .08, Math.sin(t) * .65]); } a(Cy(.09, .09, 1, 5), MADEIRA, [0, .14, 0], { rot: [0, .6, Math.PI / 2] }); a(Cy(.09, .09, 1, 5), MADEIRA, [0, .14, 0], { rot: [0, -.9, Math.PI / 2] }); }),
    palhoca: peca(a => { a(Bx(1.8, 1.1, 1.6), MADEIRA2, [0, .55, 0]); telhado(a, 1.75, 1.3, 1.72, PALHA); a(Bx(.5, .8, .06), ESCURO, [0, .4, .81]); }),
    taipa: peca(a => { a(Bx(3, 1.6, 2), CAL, [0, .8, 0]); a(cone(1.7, 1.2, 4), BARRO, [0, 2.2, 0], { rot: [0, Q, 0], esc: [1.55, 1, 1.05] }); a(Bx(.6, 1, .06), MADEIRA, [0, .5, 1.01]); for (const x of [-1, 1]) a(Bx(.45, .45, .06), '#3d4f66', [x, .95, 1.01]); }),
    sobrado: peca(a => {
      a(Bx(4.4, 1.7, 3.2), PEDRA, [0, .85, 0]); a(Bx(4.2, 1.4, 3), CAL, [0, 2.4, 0]); a(cone(2.6, 1.6, 4), BARRO, [0, 3.9, 0], { rot: [0, Q, 0], esc: [1.25, 1, .95] });
      a(Bx(.8, 1.2, .06), MADEIRA, [0, .6, 1.62]); for (const x of [-1.5, -.5, .5, 1.5]) a(Bx(.45, .55, .06), '#3d4f66', [x, 2.4, 1.52]); a(Bx(.35, 1, .35), PEDRA2, [1.2, 4, 0]);
    }),
    estaleiro: peca(a => { for (const x of [-1.6, 1.6]) for (const z of [-1, 1]) a(Cy(.1, .1, 1.8, 5), MADEIRA, [x, .9, z]); a(Bx(3.8, .16, 2.6), PALHA, [0, 1.9, 0]); casco(a, 1.8, .7, MADEIRA2); for (let i = 0; i < 3; i++) a(Cy(.12, .12, 1.8, 5), MADEIRA, [1.9, .12 + i * .2, .2], { rot: [Math.PI / 2, 0, 0] }); }),
    forno: peca(a => { a(Bx(1.4, .35, 1.4), PEDRA2, [0, .17, 0]); a(new THREE.SphereGeometry(.7, 7, 5), BARRO, [0, .55, 0]); a(Bx(.4, .4, .1), ESCURO, [0, .55, .68]); a(Cy(.14, .18, .7, 6), BARRO, [.2, 1.3, 0]); for (const x of [-.8, .9]) a(Cy(.18, .26, .5, 7), '#b5693c', [x, .25, .8]); }),
    cercado: peca(a => {
      for (let i = -3; i <= 3; i++) for (const s of [-3, 3]) { a(Bx(.16, .9, .16), MADEIRA, [i, .45, s]); a(Bx(.16, .9, .16), MADEIRA, [s, .45, i]); }
      for (const s of [-3, 3]) for (const y of [.4, .75]) { if (s < 0 || y > .5) a(Bx(6, .1, .08), MADEIRA2, [0, y, s]); a(Bx(.08, .1, 6), MADEIRA2, [s, y, 0]); }
      a(Bx(1.4, .3, .5), MADEIRA, [-1.8, .2, -2.2]); a(Bx(1.2, .12, .34), PALHA, [-1.8, .36, -2.2], { contorno: false });
    }),
    poco: peca(a => { a(Cy(.8, .85, .7, 9), PEDRA, [0, .35, 0]); a(Cy(.6, .6, .06, 9), '#1f5a70', [0, .72, 0], { contorno: false }); for (const x of [-.75, .75]) a(Bx(.14, 1.6, .14), MADEIRA, [x, 1.1, 0]); telhado(a, 1.2, .7, 2.25, BARRO); a(Cy(.14, .17, .3, 7), MADEIRA2, [0, 1.25, 0]); }),
    mina: peca(a => { a(Do(1.6), PEDRA2, [0, .5, -.6], { esc: [1.2, .9, 1] }); a(Bx(1.2, 1.3, .5), '#141210', [0, .65, .65]); for (const x of [-.7, .7]) a(Bx(.2, 1.5, .25), MADEIRA, [x, .75, .9]); a(Bx(1.8, .22, .3), MADEIRA, [0, 1.55, .9]); a(Bx(.8, .4, .6), MADEIRA2, [1.4, .4, 1.1]); a(Ico(.3), '#7b6a60', [1.4, .7, 1.1]); }),
    forja: peca(a => { a(Bx(2.6, 1.6, 2), PEDRA2, [0, .8, 0]); telhado(a, 2.1, 1, 2.1, ESCURO); a(Bx(.6, 2.2, .6), BARRO, [.7, 2.2, -.3]); a(Bx(.8, .7, .06), '#ff7a1a', [-.5, .55, 1.02], { contorno: false }); a(Bx(.7, .2, .35), ESCURO, [.7, .65, 1.5]); a(Bx(.25, .5, .25), MADEIRA, [.7, .25, 1.5]); }),
    estabulo: peca(a => { a(Bx(3.6, 1.5, 2), MADEIRA2, [0, .75, -.4]); a(cone(2.3, 1.3, 4), '#a8402c', [0, 2.15, -.4], { rot: [0, Q, 0], esc: [1.25, 1, .85] }); for (const x of [-1, 0, 1]) a(Bx(.7, 1, .06), ESCURO, [x, .5, .62]); a(Cy(.4, .4, .7, 8), PALHA, [2.3, .4, .4], { rot: [Math.PI / 2, 0, 0] }); }),
    moinho: peca(a => { a(Cy(.95, 1.35, 3.8, 8), CAL, [0, 1.9, 0]); a(cone(1.25, 1.2, 8), BARRO, [0, 4.4, 0]); a(Bx(.6, 1, .1), MADEIRA, [0, .5, 1.3]); a(Bx(.4, .4, .3), '#3d4f66', [0, 2.4, 1.1]); a(Cy(.14, .14, .7, 6), ESCURO, [0, 3.6, 1.15], { rot: [Math.PI / 2, 0, 0] }); }),
    pas: peca(a => { for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2; a(Bx(.12, 2.6, .08), MADEIRA, [-Math.sin(t) * 1.3, Math.cos(t) * 1.3, 0], { rot: [0, 0, t] }); a(Bx(.62, 1.8, .04), '#f4f1ea', [-Math.sin(t) * 1.6 + Math.cos(t) * .3, Math.cos(t) * 1.6 + Math.sin(t) * .3, .02], { rot: [0, 0, t] }); } a(Ico(.25), ESCURO, [0, 0, 0]); }),
    muro: peca(a => { a(Bx(3.1, 1.7, .7), PEDRA, [0, .85, 0]); for (const x of [-1.1, 0, 1.1]) a(Bx(.55, .4, .72), PEDRA2, [x, 1.9, 0]); }),
    torre: peca(a => { a(Cy(1, 1.15, 3, 8), PEDRA, [0, 1.5, 0]); ameias(a, .95, 3.2); a(Bx(.25, .6, .1), ESCURO, [0, 2, 1.1]); }),
    escola: peca(a => { a(Bx(3.6, 1.7, 2.4), CAL, [0, .85, 0]); a(cone(2.1, 1.1, 4), '#3d6a8e', [0, 2.25, 0], { rot: [0, Q, 0], esc: [1.45, 1, 1] }); a(Bx(.7, 1.1, .06), MADEIRA, [0, .55, 1.21]); for (const x of [-1.2, 1.2]) a(Bx(.6, .6, .06), '#3d4f66', [x, 1, 1.21]); a(Ico(.3), '#ffd21c', [0, 3.1, 0]); }),
    igreja: peca(a => {
      a(Bx(3, 2.6, 5), '#f4f1ea', [0, 1.3, -.4]); a(cone(2.3, 1.6, 4), BARRO, [0, 3.4, -.4], { rot: [0, Q, 0], esc: [1, 1, 1.6] });
      a(Bx(1.6, 4.8, 1.6), '#f4f1ea', [0, 2.4, 2.4]); telhado(a, 1.3, 1.8, 5.7, BARRO, 0, 2.4); a(Bx(.12, .9, .12), '#ffd21c', [0, 6.9, 2.4]); a(Bx(.55, .12, .12), '#ffd21c', [0, 7.05, 2.4]);
      a(Bx(.7, 1.3, .06), MADEIRA, [0, .65, 3.22]); a(Ico(.3), '#3d4f66', [0, 3.3, 3.2], { esc: [1, 1, .3] });
    }),
    mercado: peca(a => { for (const [x, z, cor] of [[-1.3, -1, '#e0261f'], [1.3, -.4, '#1f5fe0'], [-.2, 1.3, '#ffd21c']]) { for (const dx of [-.7, .7]) a(Bx(.1, 1.3, .1), MADEIRA, [x + dx, .65, z]); a(Bx(1.7, .14, 1.2), cor, [x, 1.4, z], { rot: [.2, 0, 0] }); a(Bx(1.4, .55, .7), MADEIRA2, [x, .3, z]); for (let i = 0; i < 3; i++) a(Ico(.17), ['#ff8412', '#2f9e44', '#c9b45a'][i], [x - .4 + i * .4, .7, z]); } }),
    quartel: peca(a => { a(Bx(4, 2, 3.4), PEDRA, [0, 1, 0]); for (const x of [-2, 2]) for (const z of [-1.7, 1.7]) { a(Cy(.55, .6, 2.8, 7), PEDRA2, [x, 1.4, z]); a(cone(.75, .9, 7), '#7d1630', [x, 3.25, z]); } a(Bx(1, 1.4, .1), ESCURO, [0, .7, 1.72]); for (const x of [-1.2, 1.2]) { a(Bx(.08, 1.6, .08), MADEIRA, [x, .9, 2.1]); a(cone(.14, .35, 4), FERRO, [x, 1.85, 2.1]); } }),
    porto: peca(a => { a(Bx(2, .18, 6), MADEIRA2, [0, .35, 2.5]); for (let z = 0; z <= 5; z += 1.6) for (const x of [-.9, .9]) a(Cy(.14, .14, 1.6, 5), MADEIRA, [x, -.1, z]); a(Bx(2.2, 1.4, 1.6), CAL, [-1.8, .7, -.6]); telhado(a, 1.8, .9, 1.85, BARRO, -1.8, -.6); for (const [x, z] of [[.5, 1], [-.5, 3.2], [1.6, -.4]]) a(Cy(.3, .3, .6, 7), MADEIRA, [x, .75, z]); }),
    farol: peca(a => { a(Cy(1.2, 1.4, .6, 9), PEDRA2, [0, .3, 0]); for (let i = 0; i < 4; i++) a(Cy(.95 - (i + 1) * .1, .95 - i * .1, 1.5, 9), i % 2 ? '#e0261f' : '#f4f1ea', [0, 1.35 + i * 1.5, 0]); a(Cy(.8, .8, .18, 9), ESCURO, [0, 6.65, 0]); a(Cy(.45, .45, .8, 8), '#ffe98a', [0, 7.1, 0]); a(cone(.75, .7, 8), '#e0261f', [0, 7.85, 0]); }),
    castelo: peca(a => {
      for (const [x, z, w, d] of [[0, -4, 8, .8], [-4, 0, .8, 8], [4, 0, .8, 8], [-2.6, 4, 2.8, .8], [2.6, 4, 2.8, .8]]) { a(Bx(w, 2.8, d), PEDRA, [x, 1.4, z]); const n = Math.round(Math.max(w, d) / 1.2); for (let i = 0; i < n; i++) a(Bx(.5, .45, .5), PEDRA2, [x + (w > d ? -w / 2 + .6 + i * 1.2 : 0), 3.02, z + (d > w ? -d / 2 + .6 + i * 1.2 : 0)]); }
      for (const x of [-4, 4]) for (const z of [-4, 4]) { a(Cy(1.25, 1.4, 5, 9), PEDRA, [x, 2.5, z]); a(cone(1.65, 2, 9), '#3d4f66', [x, 6, z]); a(Bx(.3, .7, .15), ESCURO, [x, 3.4, z + 1.3]); }
      a(Bx(4, 6, 3.6), '#bdb7a6', [0, 3, -.8]); ameias(a, 2, 6.2, 10); a(cone(2.2, 2, 4), '#7d1630', [0, 7.2, -.8], { rot: [0, Q, 0] });
      for (const x of [-1.2, 1.2]) for (const y of [2.6, 4.4]) a(Bx(.5, .8, .08), ESCURO, [x, y, 1.02]);
      a(Bx(1.6, 2, .2), '#4a2e17', [0, 1, 3.9]); a(Bx(2.4, .5, .9), PEDRA2, [0, 2.6, 4]);
    }),
    andaime: peca(a => { for (const x of [-.8, .8]) for (const z of [-.8, .8]) a(Bx(.1, 2.2, .1), MADEIRA, [x, 1.1, z]); for (const z of [-.8, .8]) a(Bx(1.7, .08, .08), MADEIRA2, [0, 1.5, z]); a(Bx(.6, .3, .4), PEDRA, [1.2, .15, .4]); a(Cy(.1, .1, 1.2, 5), MADEIRA, [-1.2, .1, .2], { rot: [Math.PI / 2, 0, 0] }); }),
    rocado: peca(a => { a(Bx(1.55, .12, 1.55), '#7a4a22', [0, .02, 0], { contorno: false }); for (const x of [-.45, 0, .45]) a(Bx(.2, .1, 1.4), '#5f3818', [x, .1, 0], { contorno: false }); }),
    broto: peca(a => { for (const x of [-.45, 0, .45]) for (const z of [-.45, .45]) a(cone(.2, .7, 4), '#62c545', [x, .35, z]); }),
    maduro: peca(a => { for (const x of [-.45, 0, .45]) for (const z of [-.45, .45]) { a(Cy(.05, .05, .6, 4), '#62c545', [x, .3, z], { contorno: false }); a(Ico(.17), '#ffd21c', [x, .65, z]); } }),
    cruz: peca(a => { a(Bx(.14, .95, .14), '#c9c3b6', [0, .47, 0]); a(Bx(.55, .14, .14), '#c9c3b6', [0, .68, 0]); }),
    coroa: peca(a => { a(Cy(.34, .3, .18, 8), '#ffd21c', [0, .09, 0]); for (let i = 0; i < 5; i++) { const t = i * 1.2566; a(cone(.09, .24, 4), '#ffd21c', [Math.cos(t) * .27, .27, Math.sin(t) * .27]); } }),
    cavalo: peca(a => quadrupede(a, '#8a5530', '#5c3820', .95, 1.3, .46, a => {
      a(Bx(.26, .9, .34), '#8a5530', [0, 1.45, .68], { rot: [.5, 0, 0] }); a(Bx(.28, .3, .72), '#9a6238', [0, 1.86, 1.08], { rot: [.3, 0, 0] });
      for (const x of [-.09, .09]) a(cone(.06, .22, 4), '#5c3820', [x, 2.12, .9]);
      a(Bx(.1, .85, .2), ESCURO, [0, 1.62, .48], { rot: [.5, 0, 0] }); a(Bx(.16, .8, .14), ESCURO, [0, .9, -.74], { rot: [-.4, 0, 0] });
      a(Bx(.5, .08, .55), '#a8332a', [0, 1.21, 0]);
    })),
    boi: peca(a => quadrupede(a, '#e8e0d0', '#5a4636', .78, 1.35, .72, a => { a(Bx(.45, .42, .45), '#d8cdb8', [0, .98, .85]); for (const x of [-.3, .3]) a(cone(.08, .36, 4), '#f4efe0', [x, 1.28, .85], { rot: [0, 0, -x * 2] }); a(Bx(.74, .3, .4), '#5a4636', [0, .98, -.2]); })),
    cabra: peca(a => quadrupede(a, '#c9c3b6', '#6e675c', .6, .8, .38, a => { a(Bx(.25, .28, .34), '#c9c3b6', [0, .92, .48]); for (const x of [-.1, .1]) a(cone(.05, .25, 4), MADEIRA, [x, 1.16, .42], { rot: [-.6, 0, 0] }); a(Bx(.06, .16, .06), '#f4f1ea', [0, .72, .62]); })),
    porco: peca(a => quadrupede(a, '#e99a9a', '#c77474', .46, .85, .52, a => { a(Bx(.34, .32, .28), '#e99a9a', [0, .56, .52]); a(Bx(.2, .16, .1), '#c77474', [0, .52, .71]); })),
    galinha: peca(a => { a(Ico(.24), '#f4f1ea', [0, .34, 0], { esc: [1, .9, 1.25] }); a(Ico(.13), '#f4f1ea', [0, .58, .22]); a(cone(.05, .14, 4), '#ffac14', [0, .57, .38], { rot: [Math.PI / 2, 0, 0] }); a(Bx(.04, .12, .1), '#e0261f', [0, .72, .22]); for (const x of [-.08, .08]) a(Bx(.04, .2, .04), '#ffac14', [x, .1, 0], { contorno: false }); }),
    jangada: peca(a => { for (let i = -2; i <= 2; i++) a(Cy(.22, .22, 4, 6), i % 2 ? MADEIRA : MADEIRA2, [i * .42, .1, 0], { rot: [Math.PI / 2, 0, 0] }); for (const z of [-1.3, 1.3]) a(Bx(2.3, .12, .2), ESCURO, [0, .32, z]); }),
    canoa: peca(a => casco(a, 3.6, 1.1, MADEIRA)),
    veleiro: peca(a => { casco(a, 4.2, 1.8, MADEIRA2); a(Cy(.1, .14, 4.2, 6), MADEIRA, [0, 2.3, 0]); a(Bx(2.8, .1, .1), MADEIRA, [0, 3.95, 0]); }),
    caravela: peca(a => { a(Bx(2.6, 1.3, 6), '#6b4526', [0, .55, 0]); a(cone(1.85, 2.2, 4), '#6b4526', [0, .55, 4], { rot: [Math.PI / 2, Q, 0], esc: [1, 1, .5] }); a(Bx(2.6, 1, 1.7), MADEIRA, [0, 1.6, -2.3]); a(Bx(2.8, .18, 6.2), ESCURO, [0, 1.25, 0], { contorno: false }); a(Cy(.14, .18, 6.4, 7), MADEIRA, [0, 4, 0]); a(Cy(.1, .12, 4.6, 6), MADEIRA, [0, 3.3, 2.4]); a(Bx(4, .12, .12), MADEIRA, [0, 6.4, 0]); a(Bx(2.8, .12, .12), MADEIRA, [0, 4.8, 2.4]); }),
    // armas na mão direita (mesmo encaixe do item na mão) e armadura
    lanca: peca(a => { a(Cy(.035, .035, 2.1, 5), MADEIRA, [.42, .42, .2], { rot: [.6, 0, 0] }); a(cone(.09, .3, 4), FERRO, [.42, 1.4, .87], { rot: [.6, 0, 0] }); }),
    espada: peca(a => { a(Bx(.09, .04, .85), FERRO, [.43, .18, .55]); a(Bx(.3, .07, .07), '#ffd21c', [.43, .18, .12]); a(Bx(.07, .07, .22), ESCURO, [.43, .18, -.02]); }),
    arcoA: peca(a => { a(new THREE.TorusGeometry(.6, .035, 4, 10, Math.PI), MADEIRA, [.43, .25, .12], { rot: [0, Math.PI / 2, -Math.PI / 2] }); a(Bx(.012, 1.2, .012), '#f4f1ea', [.43, .25, .12], { contorno: false }); }),
    capacete: peca(a => { a(Cy(.14, .38, .3, 8), FERRO, [0, .06, 0]); a(Cy(.42, .42, .06, 8), '#8f989f', [0, -.1, 0]); a(cone(.07, .2, 4), '#ffd21c', [0, .3, 0]); }),
    peitoral: peca(a => { a(Bx(.62, .6, .46), FERRO, [0, .44, 0]); a(Bx(.3, .08, .48), '#ffd21c', [0, .56, 0], { contorno: false }); for (const x of [-.4, .4]) a(Ico(.17), '#8f989f', [x, .7, 0]); }),
    mastro: peca(a => a(Cy(.06, .06, 2.6, 5), MADEIRA, [0, 1.3, 0])),
    pano: new THREE.PlaneGeometry(1.2, .72).translate(.62, 0, 0).toNonIndexed(),
    vela: new THREE.PlaneGeometry(2.6, 2.1, 4, 3).toNonIndexed(),
    chama: new THREE.ConeGeometry(.22, .8, 5).translate(0, .3, 0).toNonIndexed(),
    janela: new THREE.BoxGeometry(.34, .34, .06).toNonIndexed(),
    feixe: new THREE.ConeGeometry(2.2, 22, 10, 1, true).rotateZ(Math.PI / 2).translate(11, 0, 0).toNonIndexed(),
    bola: new THREE.IcosahedronGeometry(1, 0),
    raio: (() => { const g = new THREE.CylinderGeometry(.25, .05, 30, 4, 6).translate(0, 15, 0).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = Math.round(p.getY(i) / 5); p.setX(i, p.getX(i) + (k % 2 ? 1.1 : -.6) * (k ? 1 : 0)); } return g; })(),
  };
}
