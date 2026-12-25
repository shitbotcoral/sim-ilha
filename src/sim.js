/* REGRAS DO ARQUIPÉLAGO (sem desenho). Mexe nos números do CONFIG à vontade. */
const CONFIG = {
  passosPorSegundo: 2.5,   // quantos passos o mundo anda por segundo no 1x
  passosPorMes: 32,        // 32 passos = 1 mês
  popMaxima: 240,          // gente no mundo inteiro
  idadeAdulta: 18,         // casamento, voto e guerra só a partir daqui
  chanceGravidez: 0.085,   // por casal, por mês, quando tem comida e casa
  velhice: 58,
  ritmoSaber: 1.3,         // 2 = inventam tudo duas vezes mais rápido
  chanceGuerra: 1.0,       // 0 = paz eterna
  chanceDivisao: 1.0,      // povos que racham
  chanceClima: 1.0,        // seca, tempestade, frio
  velArvore: 1.0,          // crescimento das árvores
};
const W = 192, H = 144;
const AGUA = 0, AREIA = 1, GRAMA = 2, MATO = 3, PEDRA = 4;
const MES = () => CONFIG.passosPorMes, ANO = () => CONFIG.passosPorMes * 12;

/* ---------- cores de família: [vermelho, amarelo, azul, branco, preto] ---------- */
const CORES = [
  ['Vermelho','#e0261f',[1,0,0,0,0]],['Amarelo','#ffd21c',[0,1,0,0,0]],['Azul','#1f5fe0',[0,0,1,0,0]],
  ['Branco','#f7f5ee',[0,0,0,1,0]],['Preto','#23201f',[0,0,0,0,1]],
  ['Laranja','#ff8412',[.5,.5,0,0,0]],['Roxo','#7b35b8',[.5,0,.5,0,0]],['Verde','#2f9e44',[0,.5,.5,0,0]],
  ['Rosa','#ff7fae',[.5,0,0,.5,0]],['Vinho','#7d1630',[.5,0,0,0,.5]],['Creme','#ffeaa0',[0,.5,0,.5,0]],
  ['Oliva','#8a7d12',[0,.5,0,0,.5]],['Celeste','#86c3ff',[0,0,.5,.5,0]],['Marinho','#152a66',[0,0,.5,0,.5]],
  ['Cinza','#8d8d92',[0,0,0,.5,.5]],['Marrom','#7a4a22',[.34,.33,.33,0,0]],
  ['Abóbora','#f4581a',[.75,.25,0,0,0]],['Âmbar','#ffac14',[.25,.75,0,0,0]],['Limão','#a5cf1f',[0,.75,.25,0,0]],
  ['Turquesa','#12b3a6',[0,.25,.6,.15,0]],['Anil','#4a3fc4',[.25,0,.75,0,0]],['Carmim','#c01768',[.75,0,.25,0,0]],
  ['Coral','#ff6b57',[.5,.25,0,.25,0]],['Salmão','#ffa184',[.25,.25,0,.5,0]],['Lilás','#c09ae8',[.25,0,.25,.5,0]],
  ['Menta','#93dfb6',[0,.25,.25,.5,0]],['Caramelo','#b56b24',[.3,.45,0,0,.25]],['Bordô','#5c1f52',[.25,0,.25,0,.5]],
  ['Musgo','#3d5a2a',[0,.25,.25,0,.5]],['Bege','#d8c29a',[.17,.17,.16,.5,0]],['Café','#43291a',[.17,.17,.16,0,.5]],
  ['Rosê','#c97f8d',[.4,0,0,.35,.25]],['Chumbo','#4d5668',[0,0,.3,.25,.45]],['Areia','#c9b45a',[0,.45,0,.3,.25]],
];
const nomeCor = g => {
  let best = 0, bd = 9;
  CORES.forEach((c, i) => { let d = 0; for (let k = 0; k < 5; k++) d += (c[2][k] - g[k]) ** 2; if (d < bd) { bd = d; best = i; } });
  return best;
};

const NOMES_F = 'Maria Ana Joana Severina Luana Jéssica Tainá Bruna Camila Francisca Rosa Iara Juliana Kelly Larissa Aline Cida Bia Duda Raíssa Yasmin Clarice Marta Socorro Graça Lurdes Vanessa Thaís Nanda Rita Célia Débora Priscila Gabi Heloísa Manu Lia Jandira Moema Keila Sandra Vitória Alice Flora Isadora Lorena Mirela Suelen Zezé'.split(' ');
const NOMES_M = 'João José Severino Zé Cícero Raimundo Lucas Mateus Pedro Tiago Bruno Rafael Caio Davi Arthur Heitor Biu Tonho Neto Junior Wesley Washington Edson Genival Ariano Lampião Chico Nando Vavá Damião Cosme Murilo Otávio Ramon Igor Danilo Fábio Juca Zeca Manoel Sebastião Valdir Jurandir Everaldo Rivaldo Grafite Givanildo Luciano Alceu Reginaldo'.split(' ');
const LUGARES = ['do Arruda', 'de Olinda', 'da Boa Viagem', 'de Casa Amarela', 'dos Afogados', 'da Várzea', 'do Ibura', 'da Torre', 'da Encruzilhada', 'de Água Fria', 'do Beberibe', 'de Jaboatão', 'da Mustardinha', 'do Pina', 'de Santo Amaro', 'da Macaxeira', 'do Cordeiro', 'de Peixinhos', 'da Imbiribeira', 'do Totó', 'de Caruaru', 'de Gravatá', 'do Janga', 'de Paulista'];
const NOMES_ILHAS = ['Ilha Grande', 'Itamaracá', 'Noronha', 'Coroa do Avião', 'Santo Aleixo', 'Itapessoca', 'Ilha do Retiro', 'Ilha do Leite', 'Ilha Joana Bezerra'];

/* ---------- invenções: do nada até 1500 ---------- */
const TECNICAS = [ // [chave, nome, custo de saber, o que muda]
  ['fogo', 'o fogo', 14, 'fogueira: o frio castiga menos'],
  ['pedra', 'as ferramentas de pedra', 24, 'machado e picareta: trabalho rende mais'],
  ['roca', 'a roça', 38, 'já dá pra plantar comida'],
  ['reflorestar', 'o viveiro de mudas', 50, 'agora replantam as árvores que derrubam'],
  ['jangada', 'a jangada', 70, 'já dá pra chegar nas outras ilhas'],
  ['ceramica', 'a panela de barro', 95, 'a comida estraga menos'],
  ['cercado', 'a criação de bicho', 125, 'cercado com cabra, boi e galinha'],
  ['taipa', 'a casa de taipa', 165, 'casas pra mais gente'],
  ['poco', 'o poço', 210, 'a seca castiga menos'],
  ['mina', 'a mineração', 270, 'escavam pedra e ferro'],
  ['alvenaria', 'a casa de pedra', 340, 'sobrados grandes e firmes'],
  ['forja', 'a forja', 420, 'ferramenta de ferro e lança'],
  ['cavalo', 'a montaria', 500, 'estábulo e cavalaria'],
  ['moinho', 'o moinho', 590, 'a roça rende o dobro'],
  ['muralha', 'a muralha', 690, 'torres e muro em volta da vila'],
  ['escrita', 'a escrita', 800, 'escola: o saber voa'],
  ['arco', 'o arco longo', 900, 'guerra de longe'],
  ['templo', 'a igreja', 1000, 'o povo se une e racha menos'],
  ['mercado', 'o mercado', 1100, 'comércio rende mais'],
  ['espada', 'a espada', 1250, 'quartel e soldados de espada'],
  ['vela', 'o barco a vela', 1400, 'porto e viagens rápidas'],
  ['armadura', 'a armadura', 1600, 'soldado de ferro dos pés à cabeça'],
  ['farol', 'o farol', 1750, 'guia os barcos e chama gente de fora'],
  ['castelo', 'o castelo', 2000, 'fortaleza quase impossível de tomar'],
  ['caravela', 'a caravela', 2300, 'o ano 1500 chegou'],
];
const ERAS = [[0, 'Começo de tudo'], [2, 'Idade da Pedra'], [6, 'Idade do Barro'], [10, 'Idade do Ferro'], [14, 'Idade Média'], [20, 'Alta Idade Média'], [25, 'Ano 1500']];
const era = n => ERAS.filter(e => n >= e[0]).pop()[1];

/* ---------- construções: custo (madeira, pedra, ferro), trabalho, tamanho ---------- */
const OBRAS = {
  fogueira: ['a fogueira', 'fogo', 4, 0, 0, 10, 1], palhoca: ['uma palhoça', null, 10, 0, 0, 24, 2, 5],
  taipa: ['uma casa de taipa', 'taipa', 20, 6, 0, 40, 2, 9], sobrado: ['um sobrado de pedra', 'alvenaria', 24, 26, 0, 60, 3, 16],
  estaleiro: ['o estaleiro', 'jangada', 20, 0, 0, 36, 3], forno: ['o forno de barro', 'ceramica', 8, 8, 0, 20, 2],
  cercado: ['um cercado', 'cercado', 18, 0, 0, 26, 4], poco: ['o poço', 'poco', 6, 14, 0, 30, 2],
  mina: ['a mina', 'mina', 18, 6, 0, 40, 3], forja: ['a forja', 'forja', 20, 24, 0, 50, 3],
  estabulo: ['o estábulo', 'cavalo', 34, 8, 0, 44, 3], moinho: ['o moinho', 'moinho', 36, 24, 2, 70, 3],
  muralha: ['a muralha', 'muralha', 20, 90, 4, 160, 1], escola: ['a escola', 'escrita', 30, 30, 2, 60, 3],
  igreja: ['a igreja', 'templo', 34, 50, 4, 90, 4], mercado: ['o mercado', 'mercado', 36, 14, 2, 50, 3],
  quartel: ['o quartel', 'espada', 34, 40, 10, 70, 4], porto: ['o porto', 'vela', 50, 24, 6, 70, 3],
  farol: ['o farol', 'farol', 20, 60, 8, 90, 2], castelo: ['o CASTELO', 'castelo', 80, 180, 30, 260, 6],
};
const CASAS = ['palhoca', 'taipa', 'sobrado'];
const ANIMAIS = { cavalo: 'cavalo', boi: 'boi', cabra: 'cabra', porco: 'porco', galinha: 'galinha' };

/* ---------- utilidades ---------- */
let S = null, T = null;           // S = estado salvo, T = terreno (recriado pela semente)
const rnd = () => Math.random();
const ri = n => Math.floor(rnd() * n);
const pick = a => a[ri(a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const idade = p => (S.passo - p.nasc) / ANO();
const adulto = p => idade(p) >= CONFIG.idadeAdulta;
const vivo = id => S.porId.get(id);
const povoDe = id => S.povos.find(v => v.id === id);
const sabe = (povo, chave) => povo.n > TI[chave];
const TI = Object.fromEntries(TECNICAS.map((t, i) => [t[0], i]));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ano = () => Math.floor(S.passo / ANO()) + 1;
const mes = () => Math.floor(S.passo / MES()) % 12 + 1;
const ESTACOES = ['Chuvas', 'Colheita', 'Seca', 'Frio'];
const estacao = () => Math.floor((mes() - 1) / 3);
const membros = v => S.gente.filter(p => p.povo === v.id);
const obras = (v, tipo) => S.predios.filter(b => b.povo === v.id && (!tipo || b.tipo === tipo));
const tem = (v, tipo) => S.predios.some(b => b.povo === v.id && b.tipo === tipo);

/* log: 'a' ação, 'f' fala, 'g' marco, 'd' diplomacia e guerra, 'c' clima. {0},{1} viram nomes; {P0},{P1} viram povos */
function log(tipo, texto, gente = [], povos = []) {
  const e = { n: ++S.nlog, t: tipo, x: texto, q: gente.map(p => [p.id, p.nome, p.cor]), v: povos.map(v => [v.id, v.nome, v.cor]), d: `Ano ${ano()}, mês ${mes()}` };
  S.log.push(e); if (S.log.length > 500) S.log.splice(0, S.log.length - 500);
  if (tipo === 'g' || tipo === 'd') { const l = tipo === 'g' ? S.marcos : S.diplo; l.push(e); if (l.length > 200) l.shift(); }
}

/* ---------- arquipélago ---------- */
function gerarTerreno(semente) {
  let s = semente >>> 0 || 1;
  const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const ruido = esc => {
    const g = []; for (let i = 0; i < 400; i++) g.push(r());
    return (x, y) => {
      const fx = x / esc, fy = y / esc, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
      const v = (a, b) => g[((a * 37 + b * 101) % 400 + 400) % 400], m = t => t * t * (3 - 2 * t), l = (a, b, t) => a + (b - a) * t;
      return l(l(v(ix, iy), v(ix + 1, iy), m(tx)), l(v(ix, iy + 1), v(ix + 1, iy + 1), m(tx)), m(ty));
    };
  };
  const n1 = ruido(12), n2 = ruido(5), n3 = ruido(8), n4 = ruido(5);
  const formas = [[96, 72, 30, 23]];
  const giro = r() * 6.28;
  for (let k = 0; k < 6; k++) { const a = giro + k * 1.047 + (r() - .5) * .25; formas.push([96 + Math.cos(a) * 68, 72 + Math.sin(a) * 49, 14 + r() * 7, 11 + r() * 6]); }
  const t = new Uint8Array(W * H);
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    let alt = -9;
    for (const [cx, cy, rx, ry] of formas) alt = Math.max(alt, 1.08 - Math.hypot((x - cx) / rx, (y - cy) / ry));
    alt += (n1(x, y) - .5) * .5 + (n2(x, y) - .5) * .26;
    let v = alt < .1 ? AGUA : alt < .22 ? AREIA : GRAMA;
    if (v === GRAMA && n3(x, y) > .52) v = MATO;
    if (v >= GRAMA && n4(x + 50, y + 9) > .74) v = PEDRA;
    t[y * W + x] = v;
  }
  // separa cada ilha e joga fora os caquinhos
  const ilhaDe = new Int8Array(W * H).fill(-1), ilhas = [];
  for (let i = 0; i < W * H; i++) if (t[i] && ilhaDe[i] < 0) {
    const fila = [i], meus = []; ilhaDe[i] = 99;
    while (fila.length) { const c = fila.pop(); meus.push(c); for (const d of [-1, 1, -W, W]) { const j = c + d; if (t[j] && ilhaDe[j] < 0) { ilhaDe[j] = 99; fila.push(j); } } }
    if (meus.length < 140 || ilhas.length > 8) { for (const c of meus) { t[c] = AGUA; ilhaDe[c] = -1; } continue; }
    ilhas.push(meus);
  }
  ilhas.sort((a, b) => b.length - a.length);
  const lista = ilhas.map((tiles, k) => {
    const il = { id: k, nome: NOMES_ILHAS[k], tiles, praia: [], terra: tiles, mato: [], grama: [], pedra: [], cx: 0, cy: 0 };
    for (const i of tiles) {
      ilhaDe[i] = k; il.cx += i % W; il.cy += i / W | 0;
      if (t[i] === AREIA && (!t[i - 1] || !t[i + 1] || !t[i - W] || !t[i + W])) il.praia.push(i);
      if (t[i] === MATO) il.mato.push(i); if (t[i] === GRAMA) il.grama.push(i); if (t[i] === PEDRA) il.pedra.push(i);
    }
    il.cx /= tiles.length; il.cy /= tiles.length; return il;
  });
  const arv0 = new Uint8Array(W * H), fruta = [], rocha0 = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const v = t[i], z = r();
    if (!v) continue;
    if (v === MATO && z < .42) arv0[i] = 5;
    else if (v === GRAMA && z < .035) arv0[i] = 5;
    else if (v === PEDRA && z < .55) rocha0[i] = 6;
    else if ((v === GRAMA && z > .95) || (v === AREIA && z > .955)) fruta.push(i);
  }
  return { t, ilhaDe, ilhas: lista, fruta, arv0, rocha0 };
}
const terra = (x, y) => x >= 0 && y >= 0 && x < W && y < H && T.t[(y | 0) * W + (x | 0)] !== AGUA;
const ilhaEm = (x, y) => T.ilhaDe[(y | 0) * W + (x | 0)];

/* ---------- gente ---------- */
function novoNome(sexo) {
  const base = pick(sexo === 'F' ? NOMES_F : NOMES_M);
  const n = (S.nomes[base] = (S.nomes[base] || 0) + 1);
  const rom = ['', '', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'];
  return base + (n < rom.length ? rom[n] : ' ' + n + 'º');
}
function criar(sexo, genes, povo, x, y, anos, mae, pai) {
  const herda = k => clamp(mae && pai ? (mae[k] + pai[k]) / 2 + (rnd() - .5) * .45 : rnd(), 0, 1);
  const p = {
    id: ++S.ids, nome: novoNome(sexo), sexo, g: genes, cor: nomeCor(genes), povo: povo.id, x, y, ax: x, ay: y,
    nasc: S.passo - Math.round(anos * ANO()),
    bom: herda('bom'), brabo: herda('brabo'), ambicao: herda('ambicao'), coragem: herda('coragem'),
    saude: 100, roupa: false, par: 0, mae: mae ? mae.id : 0, pai: pai ? pai.id : 0, filhos: 0, mortes: 0,
    tarefa: null, fazendo: 'chegando', soldado: 0, viagem: 0, gravida: null,
  };
  const av = id => id && S.reg[id] ? [S.reg[id].m, S.reg[id].f] : [];
  p.anc = [...new Set([p.mae, p.pai, ...av(p.mae), ...av(p.pai)].filter(Boolean))];
  S.reg[p.id] = { n: p.nome, c: p.cor, m: p.mae, f: p.pai };
  S.gente.push(p); S.porId.set(p.id, p); S.total++;
  return p;
}
/* às vezes puxa a mãe, às vezes o pai, às vezes mistura (senão o mundo todo vira marrom) */
function herdarCor(a, b) {
  const z = rnd(); if (z < .28) return a.slice(); if (z < .56) return b.slice();
  const m = a.map((q, i) => ((q + b[i]) / 2) ** 1.5), soma = m.reduce((x, y) => x + y, 0);
  return m.map(q => q / soma);
}
/* parente próximo (pais, avós, irmãos, meio-irmãos, tios, primos) nunca vira casal */
const parente = (a, b) => a.anc.includes(b.id) || b.anc.includes(a.id) || a.anc.some(i => b.anc.includes(i));
function morrer(p, causa, mostra = true) {
  if (!vivo(p.id)) return;
  S.porId.delete(p.id); S.gente.splice(S.gente.indexOf(p), 1); S.mortos++;
  if (!p.viagem) { S.covas.push({ x: p.x, y: p.y }); if (S.covas.length > 90) S.covas.shift(); }
  const v = povoDe(p.povo), lider = v && v.lider === p.id;
  if (mostra && causa) log(lider ? 'g' : 'a', (lider ? 'Líder ' : '') + '{0} ' + causa + ', aos ' + Math.floor(idade(p)) + ' anos.', [p]);
  const par = vivo(p.par); if (par) par.par = 0;
}

/* ---------- povos ---------- */
function novoPovo(ilha, x, y, pai) {
  const usados = new Set(S.povos.map(v => v.lugar)), livres = LUGARES.filter(l => !usados.has(l));
  const lugar = livres.length ? pick(livres) : pick(LUGARES);
  const v = { id: ++S.ids, lugar, nome: '', ilha, x, y, cor: null, n: pai ? pai.n : 0, saber: pai ? pai.saber * .5 : 0, lider: 0, rel: {}, trato: {}, obra: null,
    comida: 14, madeira: 0, pedra: 0, ferro: 0, fome: 0, moral: 70, nasceu: ano(), guerra: null, ultimaViagem: S.passo, armas: 0 };
  if (pai) for (const o of S.povos) if (o !== pai) { v.rel[o.id] = o.rel[pai.id] || 0; o.rel[v.id] = o.rel[pai.id] || 0; }
  S.povos.push(v); batizar(v); return v;
}
function batizar(v) {
  const n = membros(v).length, t = tem(v, 'castelo') ? 'Reino' : n >= 45 ? 'Cidade' : n >= 20 ? 'Vila' : n >= 9 ? 'Aldeia' : 'Bando';
  v.nome = t + ' ' + v.lugar;
}
function escolherLider(v, motivo) {
  const ad = membros(v).filter(adulto); if (!ad.length) { v.lider = 0; return; }
  const c = ad.reduce((m, p) => p.ambicao + p.coragem * .5 + rnd() * .4 > m.ambicao + m.coragem * .5 + .2 ? p : m, ad[0]);
  v.lider = c.id;
  if (v.cor === null) { // cada povo tem a sua bandeira, diferente dos outros
    const usadas = new Set(S.povos.filter(o => o !== v).map(o => o.cor)), vivas = [0, 2, 1, 7, 6, 5, 3, 4, 8, 20, 9, 12].filter(k => !usadas.has(k));
    v.cor = usadas.has(c.cor) ? vivas[0] : c.cor;
  }
  batizar(v);
  if (motivo && ad.length > 4) log('g', '{0} virou líder de {P0}' + motivo + '.', [c], [v]);
}
const mexe = (a, b, q) => { if (a === b) return; a.rel[b.id] = clamp((a.rel[b.id] || 0) + q, -100, 100); b.rel[a.id] = clamp((b.rel[a.id] || 0) + q, -100, 100); };
const trato = (a, b, t) => { if (t) { a.trato[b.id] = t; b.trato[a.id] = t; } else { delete a.trato[b.id]; delete b.trato[a.id]; } };

/* ---------- começo ---------- */
function novaIlha(semente) {
  S = { v: 3, semente: semente || (Math.random() * 1e9) | 0, passo: 0, ids: 0, nlog: 0, total: 0, mortos: 0, nomes: {}, reg: {},
    gente: [], povos: [], predios: [], rocas: [], covas: [], bichos: [], viagens: [], mudas: {}, cortadas: [], rochas: {}, frutas: {}, log: [], marcos: [], diplo: [], pico: 5,
    clima: { tipo: 'sol', ate: 0 }, fogo: [], raios: [], maxN: 0 };
  S.porId = new Map(); prepararTerreno();
  const il = T.ilhas[0];
  const praia = il.praia.reduce((m, i) => (i / W | 0) > (m / W | 0) ? i : m, il.praia[0]);
  const bx = praia % W, by = (praia / W | 0) - 3;
  const v = novoPovo(0, bx, by - 4);
  const sexos = ['F', 'F', 'M', 'M', 'M'], cores = [0, 1, 2, 3, 4].sort(() => rnd() - .5);
  const cinco = sexos.map((s, i) => { const g = [0, 0, 0, 0, 0]; g[cores[i]] = 1; let x = bx + ri(5) - 2, y = by + ri(3) - 1; if (!terra(x, y)) { x = bx; y = by; } return criar(s, g, v, x, y, 19 + ri(8), null, null); });
  escolherLider(v); batizar(v);
  for (const k of T.ilhas) for (let q = 0; q < Math.ceil(k.tiles.length / 260); q++) soltarBicho(k.id);
  for (let q = 0; q < 4; q++) soltarBicho(0, 'cavalo');
  log('g', 'Cinco náufragos acordam pelados numa ilha sem nada: {0}, {1}, {2}, {3} e {4}.', cinco);
  log('f', '{0}: “Eita, e agora? Olha lá, tem mais ilha no horizonte.”', [pick(cinco)]);
  return S;
}
function soltarBicho(ilha, tipo) {
  const il = T.ilhas[ilha]; if (!il || S.bichos.length > 130) return;
  const i = pick(il.grama.length ? il.grama : il.terra);
  S.bichos.push({ id: ++S.ids, t: tipo || pick(['cabra', 'galinha', 'porco', 'boi', 'cavalo']), ilha, povo: 0, x: i % W, y: i / W | 0, ax: i % W, ay: i / W | 0, dx: i % W, dy: i / W | 0 });
}
function prepararTerreno() {
  T = gerarTerreno(S.semente);
  T.arv = T.arv0.slice();
  for (const i of S.cortadas) T.arv[i] = 0;
  for (const k in S.mudas) T.arv[k] = S.mudas[k];
  T.ocupado = new Map();
  for (const b of S.predios) ocupar(b);
  for (const r of S.rocas) T.ocupado.set(r.y * W + r.x, r);
}

/* ---------- árvores (0 nada, 1 muda, 2 a 4 crescendo, 5 adulta) ---------- */
function derrubar(i) { T.arv[i] = 0; delete S.mudas[i]; if (T.arv0[i] && !S.cortadas.includes(i)) S.cortadas.push(i); }
function brotar(i, fase = 1) { T.arv[i] = fase; S.mudas[i] = fase; const k = S.cortadas.indexOf(i); if (k >= 0) S.cortadas.splice(k, 1); }
function livre(i) { return T.t[i] !== AGUA && !T.ocupado.has(i) && !T.arv[i]; }
function contarArvores(v) {
  let n = 0;
  for (let y = Math.max(0, v.y - 14 | 0); y < Math.min(H, v.y + 14); y++) for (let x = Math.max(0, v.x - 14 | 0); x < Math.min(W, v.x + 14); x++) if (T.arv[y * W + x] >= 3) n++;
  return n;
}

/* ---------- construir ---------- */
function ocupar(b) {
  const t = OBRAS[b.tipo][6], m = Math.floor((t - 1) / 2);
  if (b.tipo === 'muralha') return;
  for (let dy = -m; dy < t - m; dy++) for (let dx = -m; dx < t - m; dx++) T.ocupado.set((b.y + dy) * W + b.x + dx, b);
}
function desocupar(b) { for (const [k, o] of T.ocupado) if (o === b) T.ocupado.delete(k); }
function achaLugar(v, tipo) {
  const t = OBRAS[tipo][6], m = Math.floor((t - 1) / 2), il = T.ilhas[v.ilha];
  if (tipo === 'muralha') return [v.x | 0, v.y | 0];
  const beira = tipo === 'estaleiro' || tipo === 'porto' || tipo === 'farol', quer = tipo === 'mina' ? il.pedra : null;
  const cabe = (x, y, folga) => {
    for (let dy = -m - folga; dy < t - m + folga; dy++) for (let dx = -m - folga; dx < t - m + folga; dx++) {
      const i = (y + dy) * W + x + dx;
      if (T.ilhaDe[i] !== v.ilha || T.ocupado.has(i)) return false;
    }
    return true;
  };
  if (beira) { const c = il.praia.filter(i => !T.ocupado.has(i)).sort((a, b) => Math.hypot(a % W - v.x, (a / W | 0) - v.y) - Math.hypot(b % W - v.x, (b / W | 0) - v.y)); return c.length ? [c[0] % W, c[0] / W | 0] : null; }
  if (quer && quer.length) { const c = quer.filter(i => !T.ocupado.has(i)).sort((a, b) => Math.hypot(a % W - v.x, (a / W | 0) - v.y) - Math.hypot(b % W - v.x, (b / W | 0) - v.y)); if (c.length) return [c[0] % W, c[0] / W | 0]; }
  for (const folga of [1, 0]) for (let raio = 1; raio < 24; raio++) for (let k = 0; k < 14; k++) {
    const a = rnd() * 6.283, x = Math.round(v.x + Math.cos(a) * raio), y = Math.round(v.y + Math.sin(a) * raio);
    if (cabe(x, y, folga)) return [x, y];
  }
  return null;
}
function planejarObra(v, gente) {
  if (v.obra) return;
  const vagas = obras(v).reduce((a, b) => a + (OBRAS[b.tipo][7] || 0), 0);
  const querer = [];
  if (sabe(v, 'fogo') && !tem(v, 'fogueira')) querer.push('fogueira');
  const melhor = sabe(v, 'alvenaria') ? 'sobrado' : sabe(v, 'taipa') ? 'taipa' : 'palhoca';
  if (vagas < gente.length + 3 && gente.length) querer.push(melhor);
  for (const t of ['estaleiro', 'forno', 'cercado', 'poco', 'mina', 'forja', 'estabulo', 'moinho', 'escola', 'mercado', 'quartel', 'muralha', 'igreja', 'porto', 'farol', 'castelo']) {
    if (!sabe(v, OBRAS[t][1]) || gente.length < 5) continue;
    const q = obras(v, t).length, max = t === 'cercado' ? Math.min(3, 1 + gente.length / 25 | 0) : t === 'moinho' ? Math.min(2, 1 + gente.length / 45 | 0) : 1;
    if (q < max) querer.push(t);
  }
  v.falta = null;
  for (const tipo of querer) {
    const [, , mad, ped, fer] = OBRAS[tipo];
    if (v.madeira >= mad && v.pedra >= ped && v.ferro >= fer) {
      const l = achaLugar(v, tipo); if (!l) continue;
      v.madeira -= mad; v.pedra -= ped; v.ferro -= fer;
      v.obra = { tipo, x: l[0], y: l[1], feito: 0 };
      return;
    }
    if (!v.falta) v.falta = { madeira: mad, pedra: ped, ferro: fer };
  }
}
function concluirObra(v) {
  const o = v.obra; v.obra = null;
  const b = { id: ++S.ids, tipo: o.tipo, x: o.x, y: o.y, povo: v.id, cor: v.cor };
  const t = OBRAS[o.tipo][6], m = Math.floor((t - 1) / 2);
  if (o.tipo !== 'muralha') for (let dy = -m; dy < t - m; dy++) for (let dx = -m; dx < t - m; dx++) { const i = (o.y + dy) * W + o.x + dx; if (T.arv[i]) derrubar(i); }
  // casa melhor derruba a palhoça velha
  if (o.tipo === 'taipa' || o.tipo === 'sobrado') {
    const velha = obras(v).find(k => k.tipo === 'palhoca' || (o.tipo === 'sobrado' && k.tipo === 'taipa'));
    if (velha && obras(v).filter(k => CASAS.includes(k.tipo)).length > 3) demolir(velha);
  }
  S.predios.push(b); ocupar(b);
  const primeira = !S.predios.some(k => k !== b && k.tipo === o.tipo);
  log(primeira || o.tipo === 'castelo' ? 'g' : 'a', '{P0} levantou ' + OBRAS[o.tipo][0] + (primeira ? ', pela primeira vez no arquipélago!' : '.'), [], [v]);
  if (o.tipo === 'castelo') batizar(v);
}
function demolir(b) { const k = S.predios.indexOf(b); if (k >= 0) { S.predios.splice(k, 1); desocupar(b); } }

/* ---------- o que cada um vai fazer ---------- */
function perto(lista, c, ok, n = 40) {
  let best = null, bd = 1e9;
  for (let k = 0; k < n && lista.length; k++) {
    const i = pick(lista); if (ok && !ok(i)) continue;
    const d = Math.abs(i % W - c.x) + Math.abs((i / W | 0) - c.y);
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}
const ir = (p, tipo, x, y, t, desc, extra) => { p.tarefa = { tipo, x, y, t, passos: 0, ...extra }; p.fazendo = desc; };
const irI = (p, tipo, i, t, desc, extra) => ir(p, tipo, i % W, i / W | 0, t, desc, { i, ...extra });
function arvorePerto(v) {
  for (let raio = 2; raio < 40; raio += 2) for (let k = 0; k < raio * 3; k++) {
    const a = rnd() * 6.283, x = Math.round(v.x + Math.cos(a) * raio), y = Math.round(v.y + Math.sin(a) * raio), i = y * W + x;
    if (T.ilhaDe[i] === v.ilha && T.arv[i] >= 3) return i;
  }
  return null;
}
function decidir(p) {
  const v = povoDe(p.povo); if (!v) return;
  const il = T.ilhas[v.ilha], anos = idade(p), lar = obras(v).filter(b => CASAS.includes(b.tipo) || b.tipo === 'castelo');
  const casa = lar.length ? lar[p.id % lar.length] : null;
  if (ilhaEm(p.x, p.y) !== v.ilha) { p.x = v.x; p.y = v.y; p.ax = p.x; p.ay = p.y; }
  if (anos < 13) return ir(p, 'brincar', Math.round((casa || v).x + ri(7) - 3), Math.round((casa || v).y + ri(5) - 1), 8, 'brincando');
  if (p.saude < 55 || rnd() < .07) return ir(p, 'dormir', (casa || v).x, (casa || v).y + 1, 14, casa ? 'descansando em casa' : 'dormindo no chão');
  const n = v.qtd || 5, op = [], add = (peso, fn) => { if (peso > 0) op.push([peso, fn]); };
  const falta = v.falta || {}, frio = estacao() === 3;
  const fomeP = v.comida < n * 3 ? 9 : v.comida < n * 7 ? 3 : .6;
  add(fomeP, () => {
    const r = S.rocas.find(o => o.povo === v.id && o.pronta && !o.alguem);
    if (r) { r.alguem = 1; return ir(p, 'colher', r.x, r.y, 6, 'colhendo', { roca: r }); }
    if (rnd() < .5) { const i = perto(il.praia, v); if (i !== null) return irI(p, 'pescar', i, 12, 'pescando'); }
    const f = perto(T.fruta, v, i => T.ilhaDe[i] === v.ilha && (S.frutas[i] || 0) <= S.passo, 120);
    if (f !== null) return irI(p, 'coletar', f, 6, 'catando fruta e coco');
    const i = perto(il.praia, v); if (i !== null) irI(p, 'pescar', i, 12, 'pescando');
  });
  const minhas = v.rocas || 0;
  add(sabe(v, 'roca') && minhas < n * .7 && minhas < 60 ? 3 : 0, () => { const i = perto(il.grama, v, livre, 60); if (i !== null) irI(p, 'plantar', i, 8, 'plantando'); });
  add(p.roupa ? 0 : 5, () => ir(p, 'roupa', p.x, p.y, 8, 'trançando uma roupa'));
  const querMad = v.madeira < Math.max(24, (falta.madeira || 0)) ? 4 : v.madeira < 90 ? .6 : 0;
  add(querMad, () => { const i = arvorePerto(v); if (i !== null) irI(p, 'lenhar', i, sabe(v, 'pedra') ? 9 : 16, 'derrubando uma árvore'); else v.semMadeira = true; });
  add(sabe(v, 'reflorestar') && (v.arvores || 0) < 70 ? (v.arvores < 25 ? 6 : 2) : 0, () => { const i = perto(il.mato.length ? il.mato : il.grama, v, livre, 60); if (i !== null) irI(p, 'replantar', i, 6, 'plantando árvore'); });
  const querPed = sabe(v, 'pedra') && v.pedra < Math.max(14, (falta.pedra || 0)) ? 3 : v.pedra < 60 && sabe(v, 'alvenaria') ? .7 : 0;
  add(querPed, () => {
    const mina = obras(v, 'mina')[0]; if (mina && rnd() < .7) return ir(p, 'minerar', mina.x, mina.y + 1, 12, 'cavando na mina', { mina: 1 });
    const i = perto(il.pedra, v, i => T.rocha0[i] && (S.rochas[i] ?? T.rocha0[i]) > 0, 80); if (i !== null) irI(p, 'minerar', i, 12, 'quebrando pedra');
  });
  const mina = tem(v, 'mina') && obras(v, 'mina')[0];
  add(mina && v.ferro < Math.max(16, falta.ferro || 0) ? 2.5 : 0, () => ir(p, 'ferro', mina.x, mina.y + 1, 14, 'minerando ferro'));
  add(v.obra ? 5 : 0, () => ir(p, 'construir', v.obra.x + ri(3) - 1, v.obra.y + 1, 10, 'construindo ' + OBRAS[v.obra.tipo][0]));
  const curral = obras(v, 'cercado').length + obras(v, 'estabulo').length, rebanho = v.gado || 0;
  add(curral && rebanho < curral * 6 ? 1.4 : 0, () => { const b = S.bichos.find(b => !b.povo && b.ilha === v.ilha); if (b) ir(p, 'capturar', b.x | 0, b.y | 0, 5, 'laçando bicho', { bicho: b.id }); });
  add(1.1, () => { const o = pick(S.gente.filter(o => o !== p && o.povo === v.id && !o.viagem)); if (o) ir(p, 'conversar', o.x | 0, o.y | 0, 4, 'proseando', { alvo: o.id }); });
  const par = vivo(p.par);
  add(par && anos >= CONFIG.idadeAdulta && par.povo === p.povo && !par.viagem ? .5 : 0, () => ir(p, 'amar', (casa || v).x, (casa || v).y + 1, 6, 'namorando'));
  add(frio && tem(v, 'fogueira') ? 1 : 0, () => { const f = obras(v, 'fogueira')[0]; ir(p, 'aquecer', f.x + ri(3) - 1, f.y + 1, 12, 'se esquentando na fogueira'); });
  add(.6, () => { const i = perto(il.terra, v, null, 3); if (i !== null) irI(p, 'passear', i, 3, 'explorando a ilha'); });
  let z = rnd() * op.reduce((a, o) => a + o[0], 0);
  for (const [peso, fn] of op) if ((z -= peso) <= 0) return fn();
}

const PROSA = ['“Oxe, tu viu o tamanho daquele peixe?”', '“Visse, hoje o dia tá arretado.”', '“Se precisar de uma mão, é só chamar.”', '“Essa terra até que é ajeitada.”', '“Tô morrendo de saudade de um bolo de rolo.”', '“Bora pescar mais tarde?”', '“Sonhei que o Santinha subia. Foi lindo.”'];
function concluir(p, k) {
  const v = povoDe(p.povo); if (!v) return;
  const bom = (sabe(v, 'pedra') ? 1.5 : 1) * (sabe(v, 'forja') ? 1.35 : 1), seca = S.clima.tipo === 'seca' ? .55 : 1;
  const raro = .7 / Math.max(4, S.gente.length); // pra não encher o diário
  switch (k.tipo) {
    case 'coletar': v.comida += 6 * seca; S.frutas[k.i] = S.passo + MES() * (seca < 1 ? 7 : 3); if (rnd() < raro) log('a', '{0} catou fruta no mato.', [p]); break;
    case 'pescar': v.comida += (4 + ri(4)) * (sabe(v, 'jangada') ? 1.5 : 1) * (S.clima.tipo === 'tempestade' ? .4 : 1); if (rnd() < raro) log('a', '{0} voltou com peixe.', [p]);
      if (rnd() < .0004) morrer(p, 'foi levado(a) por um tubarão'); break;
    case 'plantar': if (k.i !== undefined && livre(k.i) && S.rocas.length < 320) { const r = { x: k.i % W, y: k.i / W | 0, povo: v.id, t: 0, pronta: false }; S.rocas.push(r); T.ocupado.set(k.i, r); v.rocas = (v.rocas || 0) + 1; } break;
    case 'colher': { const r = k.roca; if (r && r.pronta && S.rocas.includes(r)) { r.pronta = false; r.t = 0; r.alguem = 0; v.comida += (tem(v, 'moinho') ? 22 : 11) * seca; if (rnd() < raro) log('a', '{0} fez a colheita.', [p]); } } break;
    case 'lenhar': if (T.arv[k.i] >= 3) { derrubar(k.i); v.madeira += Math.round(5 * bom); if (rnd() < raro) log('a', '{0} derrubou uma árvore.', [p]); } break;
    case 'replantar': if (livre(k.i)) { brotar(k.i); if (rnd() < raro) log('a', '{0} plantou uma muda de árvore.', [p]); } break;
    case 'minerar': if (k.mina) v.pedra += 5 * bom; else { const q = S.rochas[k.i] ?? T.rocha0[k.i]; if (q > 0) { S.rochas[k.i] = q - 1; v.pedra += 3 * bom; } } break;
    case 'ferro': v.ferro += sabe(v, 'forja') ? 3 : 1.5; break;
    case 'construir': if (v.obra) { v.obra.feito += 4 * bom; if (v.obra.feito >= OBRAS[v.obra.tipo][5]) concluirObra(v); } break;
    case 'capturar': { const b = S.bichos.find(b => b.id === k.bicho); if (b && !b.povo) { const curral = [...obras(v, b.t === 'cavalo' ? 'estabulo' : 'cercado')][0] || obras(v, 'cercado')[0]; if (curral) { b.povo = v.id; b.x = b.dx = curral.x + rnd() * 2 - 1; b.y = b.dy = curral.y + rnd() * 2 - 1; b.lar = curral.id; if (rnd() < .25) log('a', '{0} laçou um(a) ' + b.t + ' pro cercado.', [p]); } } } break;
    case 'roupa': p.roupa = true; if (rnd() < raro * 3) log('a', '{0} vestiu a cor da família: ' + CORES[p.cor][0].toLowerCase() + '.', [p]); break;
    case 'dormir': p.saude = Math.min(100, p.saude + 25); break;
    case 'conversar': { const o = vivo(k.alvo); if (o && rnd() < .06) log('f', '{0} pra {1}: ' + pick(PROSA), [p, o]); } break;
  }
}

/* ---------- barcos ---------- */
const nivelBarco = v => sabe(v, 'caravela') ? 3 : sabe(v, 'vela') ? 2 : sabe(v, 'jangada') ? 1 : 0;
function praiaPara(ilha, x, y) { const il = T.ilhas[ilha]; let best = il.praia[0], bd = 1e9; for (const i of il.praia) { const d = Math.hypot(i % W - x, (i / W | 0) - y); if (d < bd) { bd = d; best = i; } } return [best % W, best / W | 0]; }
function zarpar(tipo, v, ilhaDest, gente, extra) {
  const d = T.ilhas[ilhaDest], [x0, y0] = praiaPara(v.ilha, d.cx, d.cy), [x1, y1] = praiaPara(ilhaDest, x0, y0);
  const nv = Math.max(1, nivelBarco(v));
  const vg = { id: ++S.ids, tipo, povo: v.id, cor: v.cor, de: v.ilha, para: ilhaDest, x0, y0, x1, y1, t: 0, dur: Math.max(30, Math.hypot(x1 - x0, y1 - y0) / (nv * .45)), nv, gente: gente.map(p => p.id), ...extra };
  for (const p of gente) { p.viagem = vg.id; p.tarefa = null; p.fazendo = 'no mar'; }
  S.viagens.push(vg); v.ultimaViagem = S.passo; return vg;
}
function desembarcar(vg) {
  const gente = vg.gente.map(vivo).filter(Boolean), v = povoDe(vg.povo);
  for (const p of gente) { p.viagem = 0; p.x = p.ax = vg.x1; p.y = p.ay = vg.y1; p.tarefa = null; }
  if (!gente.length) return;
  if (vg.tipo === 'colonia') {
    const il = T.ilhas[vg.para], dono = S.povos.find(o => o.ilha === vg.para && o.qtd);
    let cx = il.cx, cy = il.cy; if (dono) { const i = il.terra.reduce((m, i) => Math.hypot(i % W - dono.x, (i / W | 0) - dono.y) > Math.hypot(m % W - dono.x, (m / W | 0) - dono.y) ? i : m, il.terra[0]); cx = i % W; cy = i / W | 0; }
    const i = il.terra.reduce((m, i) => Math.hypot(i % W - cx, (i / W | 0) - cy) < Math.hypot(m % W - cx, (m / W | 0) - cy) ? i : m, il.terra[0]);
    const nv = novoPovo(vg.para, i % W, i / W | 0, v);
    for (const p of gente) p.povo = nv.id;
    nv.comida = 30 + gente.length * 3; nv.madeira = 20; escolherLider(nv); batizar(nv);
    log('g', 'Colonos de {P0} chegaram em ' + il.nome + ' e fundaram {P1}.', [], [v || nv, nv]);
    if (v) { mexe(v, nv, 45); trato(v, nv, 'aliança'); }
  } else if (vg.tipo === 'comercio') {
    const o = povoDe(vg.alvo);
    if (o && v) { negociar(v, o); zarpar('volta', { ...v, ilha: vg.para }, vg.de, gente, {}).povo = v.id; }
  } else if (vg.tipo === 'ataque') {
    const o = povoDe(vg.alvo);
    if (o && v && v.guerra) { for (const p of gente) p.soldado = o.id; }
  }
  else if (vg.tipo === 'mudanca') { const o = povoDe(vg.alvo) || v; if (o) for (const p of gente) p.povo = o.id; }
  // 'volta': só desce do barco
}
function negociar(a, b) {
  const bonus = (tem(a, 'mercado') ? 1.5 : 1) * (tem(b, 'mercado') ? 1.5 : 1);
  for (const r of ['comida', 'madeira', 'pedra', 'ferro']) { const dif = (a[r] - b[r]) * .2; a[r] -= dif; b[r] += dif; }
  a.comida += 6 * bonus; b.comida += 6 * bonus;
  mexe(a, b, 3 * bonus);
  const [sabio, outro] = a.n > b.n ? [a, b] : [b, a];
  if (sabio.n > outro.n) { outro.saber += TECNICAS[outro.n][2] * .35; log('d', '{P0} trocou mercadoria com {P1} e ensinou uma coisa ou outra.', [], [sabio, outro]); }
  else log('d', 'Caravana de {P0} fez negócio com {P1}.', [], [a, b]);
}

/* ---------- diplomacia e guerra ---------- */
const forca = v => membros(v).filter(p => adulto(p) && idade(p) < 55).length * (1 + (sabe(v, 'forja') ? .3 : 0) + (sabe(v, 'arco') ? .25 : 0) + (sabe(v, 'espada') ? .35 : 0) + (sabe(v, 'armadura') ? .5 : 0) + (sabe(v, 'cavalo') ? .2 : 0));
const podeChegar = (a, b) => a.ilha === b.ilha || nivelBarco(a) > 0;
function diplomacia(a, b) {
  if (a.guerra || b.guerra || !a.qtd || !b.qtd || S.passo < (a.pazAte || 0) || S.passo < (b.pazAte || 0)) return;
  const la = vivo(a.lider), lb = vivo(b.lider); if (!la || !lb || !podeChegar(a, b)) return;
  const rel = a.rel[b.id] || 0, tr = a.trato[b.id];
  // o que aproxima e o que afasta
  let q = (la.bom + lb.bom - 1) * 5 + (a.cor === b.cor ? 3 : 0) + (tr ? 1 : 0) - (la.brabo + lb.brabo - .8) * 6 - (la.ambicao + lb.ambicao - 1) * 4 - (S.gente.length > 150 ? 3 : 0) + (rnd() - .5) * 16;
  // incidentes de fronteira: é daqui que nasce guerra
  if (rnd() < .05 * CONFIG.chanceGuerra && podeChegar(a, b)) { mexe(a, b, -(22 + ri(30))); log('d', pick(['Gente de {P0} roubou bicho de {P1}.', 'Briga por lugar de pesca entre {P0} e {P1}.', '{P1} acusou {P0} de derrubar a mata dos outros.', 'Um casamento desfeito virou ofensa entre {P0} e {P1}.', 'Alguém de {P0} matou um de {P1} numa bebedeira.']), [], [a, b]); }
  if (a.ilha === b.ilha && Math.hypot(a.x - b.x, a.y - b.y) < 22) q -= 5;          // briga de vizinho
  if (a.comida < a.qtd * 2 || b.comida < b.qtd * 2) q -= 6;                        // fome azeda tudo
  if (Math.abs(rel) > 60) q -= Math.sign(rel) * 4;
  mexe(a, b, q);
  const r = a.rel[b.id];
  if (tr === 'guerra') { trato(a, b, null); return; }
  if (r < -28 && a.qtd >= 9 && !tr && rnd() < .65 * (la.brabo + .25) * CONFIG.chanceGuerra && forca(a) > forca(b) * .9) return declararGuerra(a, b);
  if (r < -20 && tr) { trato(a, b, null); log('d', '{P0} rompeu o ' + (tr === 'aliança' ? 'pacto de aliança' : 'acordo de comércio') + ' com {P1}.', [], [a, b]); return; }
  if (r > 55 && tr !== 'aliança' && rnd() < .4) { trato(a, b, 'aliança'); log('d', '{P0} e {P1} selaram uma aliança.', [], [a, b]); return; }
  if (r > 12 && !tr && rnd() < .5) { trato(a, b, 'comércio'); log('d', '{P0} e {P1} fecharam um acordo de comércio.', [], [a, b]); return; }
  if (tr && rnd() < .45) {
    if (a.ilha === b.ilha) negociar(a, b);
    else { const g = membros(a).filter(p => adulto(p) && !p.viagem && !p.soldado).slice(0, 3); if (g.length && a.qtd > 6) zarpar('comercio', a, b.ilha, g, { alvo: b.id }); }
    return;
  }
  if (r < 0 && la.brabo > .6 && rnd() < .2) { mexe(a, b, -12); log('d', '{0}, de {P0}, exigiu tributo de {P1} e ouviu um desaforo.', [la], [a, b]); }
  else if (r < 0 && lb.bom > .65 && rnd() < .25 && b.comida > b.qtd * 5) { b.comida -= 12; a.comida += 12; mexe(a, b, 18); log('d', '{P1} mandou presente pra {P0} pra acalmar os ânimos.', [], [a, b]); }
  // casamento entre povos une
  if (r > 5 && rnd() < .3) casarEntre(a, b);
}
function casarEntre(a, b) {
  const solteiros = v => membros(v).filter(p => adulto(p) && idade(p) < 40 && !vivo(p.par) && !p.viagem && !p.soldado);
  const A = solteiros(a), B = solteiros(b);
  for (const x of A) { const y = B.find(y => y.sexo !== x.sexo && !parente(x, y)); if (y) {
    x.par = y.id; y.par = x.id; const muda = a.qtd < b.qtd ? y : x, pra = muda === y ? a : b;
    muda.povo = pra.id; const lar = vivo(muda.par); muda.x = muda.ax = lar.x; muda.y = muda.ay = lar.y; muda.tarefa = null;
    mexe(a, b, 9); log('d', '{0} e {1} se casaram, unindo {P0} e {P1}.', [x, y], [a, b]); return;
  } }
}
function declararGuerra(a, b) {
  trato(a, b, 'guerra'); mexe(a, b, -30);
  const soldados = membros(a).filter(p => adulto(p) && idade(p) < 55 && !p.viagem).sort((x, y) => y.coragem - x.coragem);
  const tropa = soldados.slice(0, Math.max(3, Math.ceil(soldados.length * .6)));
  if (tropa.length < 3) return;
  a.guerra = { contra: b.id, atacante: true, desde: S.passo, inicio: tropa.length };
  b.guerra = { contra: a.id, atacante: false, desde: S.passo };
  log('g', 'GUERRA! {P0} declarou guerra contra {P1}.', [], [a, b]);
  log('f', '{0}: “' + pick(['Hoje a gente toma o que é nosso!', 'Peguem as armas, visse?', 'Esse povo vai aprender a respeitar.']) + '”', [vivo(a.lider) || tropa[0]]);
  if (a.ilha === b.ilha) for (const p of tropa) { p.soldado = b.id; p.tarefa = null; }
  else zarpar('ataque', a, b.ilha, tropa, { alvo: b.id });
  for (const p of membros(b)) if (adulto(p) && idade(p) < 55 && !p.viagem) { p.soldado = a.id; p.tarefa = null; }
  // aliados compram a briga
  for (const o of S.povos) if (o !== a && o !== b && o.qtd && o.trato[b.id] === 'aliança' && !o.guerra && rnd() < .6) { mexe(o, a, -30); trato(o, a, null); log('d', '{P0} ficou do lado de {P1} e virou as costas pra {P2}.', [], [o, b, a]); if (o.ilha === b.ilha) { b.comida += 10; for (const p of membros(o).filter(adulto).slice(0, 5)) { p.povo = b.id; p.soldado = a.id; p.tarefa = null; } } }
}
function fazerPaz(a, b, texto) {
  for (const v of [a, b]) if (v) { v.guerra = null; v.pazAte = S.passo + 36 * MES(); for (const p of membros(v)) if (p.soldado) { p.soldado = 0; p.tarefa = null; if (ilhaEm(p.x, p.y) !== v.ilha && !p.viagem) { p.x = p.ax = v.x; p.y = p.ay = v.y; } } }
  if (a && b) { trato(a, b, null); a.rel[b.id] = b.rel[a.id] = -15; if (texto) log('d', texto, [], [a, b]); }
}
function conquistar(a, b) {
  const la = vivo(a.lider), povo = membros(b);
  const saque = ['comida', 'madeira', 'pedra', 'ferro']; for (const r of saque) { a[r] += b[r] * .6; b[r] *= .4; }
  for (const casa of obras(b).filter(() => rnd() < .25)) { S.fogo.push({ x: casa.x, y: casa.y, t: 60 }); demolir(casa); }
  if (la && la.bom < .22 && la.brabo > .6) {
    let n = 0; for (const p of povo) if (adulto(p) && rnd() < .65) { morrer(p, null); n++; }
    log('g', '{0} mandou passar a espada no povo derrotado. ' + n + ' mortos em {P1}.', [la], [a, b]);
  }
  for (const p of membros(b)) { p.povo = a.id; p.soldado = 0; p.tarefa = null; if (a.ilha !== b.ilha) { p.povo = b.id; } }
  if (a.ilha === b.ilha) {
    for (const k of obras(b)) k.povo = a.id; for (const r of S.rocas) if (r.povo === b.id) r.povo = a.id; for (const g of S.bichos) if (g.povo === b.id) g.povo = a.id;
    log('g', '{P0} conquistou {P1}, que deixou de existir.', [], [a, b]); a.guerra = null; for (const p of membros(a)) { p.soldado = 0; p.tarefa = null; }
    b.qtd = 0; a.pazAte = S.passo + 48 * MES();
  } else {
    fazerPaz(a, b, '{P1} se rendeu e agora paga tributo a {P0}.'); b.tributo = a.id; escolherLider(b);
    for (const p of membros(a)) if (ilhaEm(p.x, p.y) !== a.ilha && !p.viagem) { p.x = p.ax = a.x; p.y = p.ay = a.y; }
  }
}
function acompanharGuerras() {
  for (const a of S.povos) {
    const g = a.guerra; if (!g || !g.atacante) continue;
    const b = povoDe(g.contra); if (!b || !b.qtd) { fazerPaz(a, b); a.guerra = null; continue; }
    if (S.viagens.some(x => x.povo === a.id && x.tipo === 'ataque')) { g.desde = S.passo; continue; } // ainda no mar
    const atk = S.gente.filter(p => p.povo === a.id && p.soldado === b.id), def = S.gente.filter(p => p.povo === b.id && p.soldado === a.id);
    const meses = (S.passo - g.desde) / MES();
    if (atk.length < Math.max(2, g.inicio * .4) && meses > .5) { fazerPaz(a, b, 'O ataque de {P0} contra {P1} fracassou. Os sobreviventes voltaram.'); mexe(a, b, -20); }
    else if (def.length < Math.max(2, atk.length * .35) && meses > 1) conquistar(a, b);
    else if (meses > 9) fazerPaz(a, b, 'Cansados de tanta morte, {P0} e {P1} assinaram a paz.');
  }
}
function dividir(v, gente) {
  const lider = vivo(v.lider);
  const ad = gente.filter(p => adulto(p) && p !== lider && !p.viagem && !p.soldado); if (ad.length < 8) return;
  const rebelde = ad.sort((a, b) => b.ambicao - a.ambicao)[0];
  const vai = new Set([rebelde]);
  for (const p of [...ad].sort((a, b) => (b.cor === rebelde.cor) - (a.cor === rebelde.cor) || rnd() - .5)) { if (vai.size >= gente.length * .4) break; vai.add(p); const par = vivo(p.par); if (par && par.povo === v.id && !par.viagem) vai.add(par); }
  for (const p of gente) if (!adulto(p) && (vai.has(vivo(p.mae)) || vai.has(vivo(p.pai))) && !p.viagem) vai.add(p);
  const bando = [...vai];
  const vazias = T.ilhas.filter(il => il.id !== v.ilha && !S.povos.some(o => o.qtd && o.ilha === il.id));
  const porMar = nivelBarco(v) > 0 && (vazias.length || rnd() < .4);
  if (porMar) {
    const alvo = vazias.length ? vazias.sort((a, b) => Math.hypot(a.cx - v.x, a.cy - v.y) - Math.hypot(b.cx - v.x, b.cy - v.y))[0] : pick(T.ilhas.filter(i => i.id !== v.ilha));
    log('g', '{0} juntou ' + bando.length + ' pessoas de {P0} e se lançou ao mar atrás de terra nova.', [rebelde], [v]);
    v.comida *= .7; zarpar('colonia', v, alvo.id, bando, {});
  } else {
    const il = T.ilhas[v.ilha], donos = S.povos.filter(o => o.qtd && o.ilha === v.ilha);
    const longe = i => Math.min(...donos.map(o => Math.hypot(i % W - o.x, (i / W | 0) - o.y)));
    let best = null, bd = 13; for (let k = 0; k < 120; k++) { const i = pick(il.grama.length ? il.grama : il.terra), d = longe(i); if (d > bd) { bd = d; best = i; } }
    if (best === null) return;
    const nv = novoPovo(v.ilha, best % W, best / W | 0, v);
    for (const p of bando) { p.povo = nv.id; p.tarefa = null; }
    nv.comida = v.comida * .35; v.comida *= .65; nv.madeira = v.madeira * .3; v.madeira *= .7; escolherLider(nv); batizar(nv);
    mexe(v, nv, rebelde.brabo > .5 ? -35 : 5);
    log('g', '{P0} rachou: {0} levou ' + bando.length + ' pessoas e fundou {P1}.', [rebelde], [v, nv]);
  }
}

/* ---------- clima e poderes ---------- */
const CLIMAS = { sol: 'Sol aberto', chuva: 'Chuva', tempestade: 'Tempestade', seca: 'Seca braba', frio: 'Frio de rachar' };
function mudarClima(tipo, meses) {
  if (S.clima.tipo === tipo) { S.clima.ate = S.passo + meses * MES(); return; }
  S.clima = { tipo, ate: S.passo + meses * MES() };
  log('c', { sol: 'O sol abriu.', chuva: 'Começou a chover. Bom pra roça.', tempestade: 'TEMPESTADE! O céu veio abaixo.', seca: 'SECA! A terra rachou e a comida vai faltar.', frio: 'Um frio de rachar tomou conta das ilhas.' }[tipo]);
}
function sortearClima() {
  if (S.passo < S.clima.ate) return;
  const e = estacao(), z = rnd(), k = CONFIG.chanceClima;
  if (e === 0) mudarClima(z < .08 * k ? 'tempestade' : z < .7 ? 'chuva' : 'sol', 1);
  else if (e === 1) mudarClima(z < .2 ? 'chuva' : 'sol', 1);
  else if (e === 2) mudarClima(z < .06 * k ? 'seca' : z < .1 ? 'chuva' : 'sol', z < .06 * k ? 3 : 1);
  else mudarClima(z < .15 * k ? 'frio' : z < .4 ? 'chuva' : 'sol', 1);
}
function raio(x, y) {
  const i = (y | 0) * W + (x | 0);
  S.raios.push({ x, y, t: 6 });
  for (const p of [...S.gente]) if (!p.viagem && Math.hypot(p.x - x, p.y - y) < 1.6) morrer(p, 'foi atingido(a) por um raio');
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (T.arv[i + dy * W + dx] && rnd() < .7) { derrubar(i + dy * W + dx); S.fogo.push({ x: (x | 0) + dx, y: (y | 0) + dy, t: 40 }); }
  const b = S.predios.find(b => Math.hypot(b.x - x, b.y - y) < 2 && b.tipo !== 'castelo' && b.tipo !== 'muralha'); if (b) { demolir(b); S.fogo.push({ x: b.x, y: b.y, t: 60 }); }
}
function poder(nome, x, y) {
  const povos = S.povos.filter(v => v.qtd);
  if (['sol', 'chuva', 'tempestade', 'seca', 'frio'].includes(nome)) return mudarClima(nome, nome === 'seca' ? 5 : 3);
  if (nome === 'raio') { raio(x, y); log('c', 'Um raio caiu do nada.'); }
  if (nome === 'incendio') { const i = (y | 0) * W + (x | 0); if (T.t[i]) { S.fogo.push({ x: x | 0, y: y | 0, t: 90, espalha: 1 }); log('c', 'Começou um incêndio!'); } }
  if (nome === 'terremoto') { log('c', 'A terra tremeu. Casa no chão por todo lado.'); S.tremor = S.passo + 24; for (const b of [...S.predios]) if (rnd() < .22 && b.tipo !== 'castelo' && b.tipo !== 'fogueira') demolir(b); for (const p of [...S.gente]) if (!p.viagem && rnd() < .04) morrer(p, 'morreu no terremoto'); }
  if (nome === 'praga') { log('c', 'Uma doença braba está se espalhando.'); for (const p of [...S.gente]) { if (rnd() < .4) p.saude -= tem(povoDe(p.povo), 'poco') ? 45 : 75; if (p.saude <= 0) morrer(p, 'morreu da doença', rnd() < .3); } }
  if (nome === 'fartura') { for (const v of povos) { v.comida += 60; v.madeira += 40; v.pedra += 25; } log('c', 'Caiu fartura do céu: comida, madeira e pedra pra todo mundo.'); }
  if (nome === 'floresta') { let n = 0; for (const il of T.ilhas) for (const i of il.mato) if (livre(i) && rnd() < .3) { brotar(i, 5); n++; } log('c', 'A mata voltou: ' + n + ' árvores novas.'); }
  if (nome === 'bichos') { for (const il of T.ilhas) for (let k = 0; k < 4; k++) soltarBicho(il.id); log('c', 'Apareceu um bocado de bicho solto nas ilhas.'); }
  if (nome === 'naufragos') { const v = povos.sort((a, b) => a.qtd - b.qtd)[0]; if (v) chegada(v, 4); }
  if (nome === 'discordia') { for (const a of povos) for (const b of povos) if (a.id < b.id) mexe(a, b, -35); log('d', 'Uma onda de intriga azedou a relação entre todos os povos.'); }
  if (nome === 'uniao') { for (const a of povos) { if (a.guerra && povoDe(a.guerra.contra)) fazerPaz(a, povoDe(a.guerra.contra)); for (const b of povos) if (a.id < b.id) mexe(a, b, 45); } log('d', 'Baixou um espírito de paz. Guerras encerradas.'); }
  if (nome === 'ideia') { for (const v of povos) if (v.n < TECNICAS.length) v.saber = TECNICAS[v.n][2]; log('c', 'Uma inspiração: cada povo vai descobrir alguma coisa.'); }
}
function chegada(v, qtd) {
  const [x, y] = praiaPara(v.ilha, v.x, v.y);
  for (let k = 0; k < qtd && S.gente.length < CONFIG.popMaxima; k++) { const g = [0, 0, 0, 0, 0]; g[ri(5)] = 1; const p = criar(k % 2 ? 'M' : 'F', g, v, x, y, 19 + ri(10), null, null); p.roupa = true; }
  log('g', 'Um barco perdido trouxe gente nova pra {P0}.', [], [v]);
}

/* ---------- o mês de cada povo ---------- */
function mesDoPovo(v) {
  const gente = membros(v); v.qtd = gente.length;
  if (!gente.length) return;
  if (!vivo(v.lider) || vivo(v.lider).povo !== v.id) escolherLider(v, S.passo > MES() * 12 ? ', depois que o anterior se foi' : '');
  batizar(v);
  // contas
  v.rocas = S.rocas.filter(r => r.povo === v.id).length; v.gado = S.bichos.filter(b => b.povo === v.id).length;
  v.arvores = contarArvores(v);
  v.comida += S.bichos.filter(b => b.povo === v.id && b.t !== 'cavalo').length * .7;
  const consumo = gente.reduce((a, p) => a + (idade(p) < 13 ? .5 : 1), 0);
  v.comida -= consumo;
  if (v.comida < 0) {
    v.comida = 0; v.fome++;
    for (const p of [...gente]) if (rnd() < .5) { p.saude -= v.fome > 2 ? 22 : 9; if (p.saude <= 0) morrer(p, 'morreu de fome', rnd() < .4); }
    if (v.fome === 3) log('g', '{P0} está passando fome.', [], [v]);
  } else { v.fome = 0; for (const p of gente) p.saude = Math.min(100, p.saude + (tem(v, 'igreja') ? 8 : 5)); }
  v.comida = Math.min(v.comida, gente.length * (sabe(v, 'ceramica') ? 24 : 12) + 40);
  if (S.clima.tipo === 'frio') for (const p of [...gente]) { if (!p.roupa || !tem(v, 'fogueira')) { p.saude -= p.roupa ? 4 : 12; if (p.saude <= 0) morrer(p, 'morreu de frio'); } }
  if (!v.arvores && v.madeira < 6 && !v.avisouMata) { v.avisouMata = 1; log('g', 'Acabaram as árvores perto de {P0}.' + (sabe(v, 'reflorestar') ? '' : ' E ninguém sabe replantar.'), [], [v]); }
  if (v.arvores > 15) v.avisouMata = 0;
  // vida: casar, engravidar, nascer, envelhecer
  const solteiras = gente.filter(p => p.sexo === 'F' && adulto(p) && idade(p) < 44 && !vivo(p.par));
  for (const m of solteiras) { const c = gente.filter(h => h.sexo === 'M' && adulto(h) && !vivo(h.par) && !parente(m, h)); if (c.length && rnd() < .2) { const h = pick(c); m.par = h.id; h.par = m.id; if (gente.length < 16 || rnd() < .2) log('a', '{0} e {1} juntaram os trapos.', [m, h]); } }
  const vagas = obras(v).reduce((a, b) => a + (OBRAS[b.tipo][7] || (b.tipo === 'castelo' ? 40 : 0)), 0);
  for (const m of gente) {
    if (!vivo(m.id)) continue;
    const anos = idade(m);
    if (anos > CONFIG.velhice && rnd() < (anos - CONFIG.velhice) / 500) { morrer(m, 'morreu de velhice', gente.length < 30 || v.lider === m.id); continue; }
    if (m.gravida && S.passo >= m.gravida.ate) {
      const pai = vivo(m.gravida.pai), gp = m.gravida.g;
      const f = criar(rnd() < .5 ? 'F' : 'M', herdarCor(m.g, gp), v, m.x, m.y, 0, m, pai || { id: m.gravida.pai, bom: rnd(), brabo: rnd(), ambicao: rnd(), coragem: rnd() });
      m.gravida = null; m.filhos++; if (pai) pai.filhos++;
      const nova = !S.gente.some(o => o !== f && o.cor === f.cor);
      if (nova) log('g', 'Nasceu {0}, primeiro da família ' + CORES[f.cor][0] + '!', [f]); else if (gente.length < 26) log('a', 'Nasceu {0}, cria de {1}.', [f, m]);
    }
    if (m.sexo === 'F' && !m.gravida && anos >= CONFIG.idadeAdulta && anos < 43 && !m.viagem) {
      const par = vivo(m.par);
      const folga = v.comida > gente.length * 1.5 && (vagas >= gente.length || gente.length < 14);
      if (par && par.povo === v.id && folga && S.gente.length < CONFIG.popMaxima && rnd() < CONFIG.chanceGravidez * (S.gente.length < 20 ? 1.7 : 1) / (1 + S.gente.length / CONFIG.popMaxima)) {
        m.gravida = { pai: par.id, g: par.g, ate: S.passo + 9 * MES() };
        if (gente.length < 14) log('a', '{0} está esperando um filho de {1}.', [m, par]);
      }
    }
  }
  // saber e invenções
  const pensa = gente.filter(p => idade(p) >= 13).reduce((a, p) => a + .05 + p.ambicao * .06, 0);
  v.saber += pensa * CONFIG.ritmoSaber * (1 + (sabe(v, 'escrita') ? .5 : 0) + (tem(v, 'escola') ? .5 : 0)) * (gente.length < 14 ? 2 : 1);
  if (v.n < TECNICAS.length && v.saber >= TECNICAS[v.n][2]) {
    v.saber -= TECNICAS[v.n][2]; const t = TECNICAS[v.n++];
    const primeiro = v.n > S.maxN; S.maxN = Math.max(S.maxN, v.n);
    log(primeiro ? 'g' : 'a', (primeiro ? 'DESCOBERTA! ' : '') + '{0}, de {P0}, aprendeu ' + t[1] + ': ' + t[3] + '.', [pick(gente)], [v]);
  }
  planejarObra(v, gente);
  // racha: muita gente, muita fome ou líder ruim
  const l = vivo(v.lider);
  if (S.povos.filter(o => o.qtd).length < 7 && gente.length >= 22) {
    const pressao = .0015 + (gente.length > 40 ? .006 : 0) + (gente.length > 70 ? .02 : 0) + (v.fome ? .012 : 0) + (l && l.bom < .3 ? .006 : 0);
    if (rnd() < pressao * CONFIG.chanceDivisao * (tem(v, 'igreja') ? .6 : 1)) dividir(v, gente);
  }
  // povo pequeno demais pede abrigo ao vizinho
  if (gente.length < 4 && ano() > 8 && rnd() < .08) {
    const o = S.povos.find(o => o !== v && o.qtd >= 6 && o.ilha === v.ilha && (o.rel[v.id] || 0) >= -10);
    if (o) { for (const p of gente) { p.povo = o.id; p.tarefa = null; p.soldado = 0; } v.qtd = 0; log('d', 'O que sobrou de {P0} se juntou a {P1}.', [], [v, o]); }
    else { // sozinho numa ilha: pega uma jangada e vai morar com o maior povo
      const g = S.povos.filter(o => o !== v && o.qtd >= 6).sort((a, b) => b.qtd - a.qtd)[0];
      if (g && gente.every(p => !p.viagem)) { log('d', 'Os últimos de {P0} remaram até {P1} pedindo abrigo.', [], [v, g]); zarpar('mudanca', v, g.ilha, gente, { alvo: g.id }); }
    }
  }
}
function virarMes() {
  sortearClima();
  if (S.clima.tipo === 'tempestade' && rnd() < .6) {
    const il = pick(T.ilhas); for (let k = 0; k < 2; k++) { const i = pick(il.terra); raio(i % W, i / W | 0); }
    const casas = S.predios.filter(b => b.tipo === 'palhoca'); if (casas.length && rnd() < .5) { demolir(pick(casas)); log('c', 'O vento arrancou uma palhoça.'); }
    for (const vg of S.viagens) if (rnd() < .12) { const gente = vg.gente.map(vivo).filter(Boolean); if (gente.length) { log('g', 'Um barco afundou na tempestade com ' + gente.length + ' pessoas.'); for (const p of gente) morrer(p, null); } vg.gente = []; }
  }
  for (const v of S.povos) mesDoPovo(v);
  for (const v of S.povos) if (!v.qtd && !v.morto) { v.morto = 1; if (!v.avisou) log('d', '{P0} ficou deserta.', [], [v]); for (const b of obras(v)) if (rnd() < .5) demolir(b); S.rocas = S.rocas.filter(r => r.povo !== v.id || (T.ocupado.delete(r.y * W + r.x), false)); for (const g of S.bichos) if (g.povo === v.id) g.povo = 0; }
  S.povos = S.povos.filter(v => !v.morto);
  // diplomacia: cada par conversa de vez em quando; amizade e raiva esfriam com o tempo
  for (const v of S.povos) for (const k in v.rel) v.rel[k] *= .98;
  if (mes() % 2 === 0) for (let i = 0; i < S.povos.length; i++) for (let j = i + 1; j < S.povos.length; j++) if (rnd() < .25) { const [a, b] = rnd() < .5 ? [S.povos[i], S.povos[j]] : [S.povos[j], S.povos[i]]; diplomacia(a, b); }
  acompanharGuerras();
  for (const v of S.povos) if (v.guerra && !povoDe(v.guerra.contra)) { v.guerra = null; for (const p of membros(v)) p.soldado = 0; }
  // natureza
  for (const k in S.mudas) if (S.mudas[k] < 5 && rnd() < (S.clima.tipo === 'seca' ? .04 : S.clima.tipo === 'chuva' ? .4 : .22) * CONFIG.velArvore) { S.mudas[k]++; T.arv[k] = S.mudas[k]; }
  for (let k = 0; k < 10; k++) { const i = ri(W * H); if (T.arv[i] === 5) { const j = i + [-1, 1, -W, W, -W - 1, W + 1][ri(6)]; if (livre(j) && (T.t[j] === MATO || (T.t[j] === GRAMA && rnd() < .2))) brotar(j); } }
  if (S.bichos.length < 100 && rnd() < .5) { const b = pick(S.bichos); if (b) S.bichos.push({ ...b, id: ++S.ids }); else soltarBicho(ri(T.ilhas.length)); }
  if (mes() % 6 === 0) for (const k in S.rochas) if (S.rochas[k] < 3 && rnd() < .03) S.rochas[k]++;
  // farol chama gente; se o mundo esvaziar, aparece socorro
  const fim = S.povos.filter(v => v.qtd);
  if (fim.length && S.gente.length < CONFIG.popMaxima - 6) {
    const farol = fim.find(v => tem(v, 'farol'));
    const semPar = S.gente.length < 30 && !fim.some(v => { const g = membros(v).filter(p => adulto(p) && idade(p) < 40); return g.some(a => a.sexo === 'F' && g.some(b => b.sexo === 'M' && !parente(a, b))); });
    if (farol && rnd() < .012) chegada(farol, 2);
    else if ((semPar && rnd() < .05) || rnd() < .0012) chegada(fim.sort((a, b) => a.qtd - b.qtd)[0], 2 + ri(2));
  }
  if (Object.keys(S.reg).length > 5000) for (const k in S.reg) { if (+k < S.ids - 4000 && !S.porId.has(+k)) delete S.reg[k]; }
  for (const k in S.frutas) if (S.frutas[k] < S.passo) delete S.frutas[k];
}

/* ---------- um passo do mundo ---------- */
function andar(p, k, d, vel) {
  const v = Math.min(vel, d), a = Math.atan2(k.y - p.y, k.x - p.x);
  for (const g of [0, .8, -.8, 1.6, -1.6, 2.4, -2.4]) {
    const x = p.x + Math.cos(a + g) * v, y = p.y + Math.sin(a + g) * v;
    if (terra(x + .5, y + .5)) { p.x = x; p.y = y; return; }
  }
  p.tarefa = null;
}
function lutar(p) {
  const v = povoDe(p.povo), o = v && povoDe(p.soldado);
  if (!o) { p.soldado = 0; return; }
  if (ilhaEm(p.x, p.y) !== o.ilha && v.ilha !== o.ilha) { p.soldado = 0; return; }
  p.ax = p.x; p.ay = p.y;
  let alvo = p.alvo && vivo(p.alvo);
  if (!alvo || alvo.povo !== o.id || alvo.viagem || (S.passo + p.id) % 9 === 0) {
    alvo = null; let bd = v.guerra && v.guerra.atacante ? 14 : 30;
    for (const q of S.gente) if (q.povo === o.id && !q.viagem && q.soldado === v.id) { const d = dist(p, q); if (d < bd) { bd = d; alvo = q; } }
    p.alvo = alvo ? alvo.id : 0;
  }
  const atacante = v.guerra && v.guerra.atacante;
  const destino = alvo || (atacante ? o : v), d = Math.hypot(destino.x - p.x, destino.y - p.y);
  p.fazendo = alvo && d < 1.7 ? 'lutando' : atacante ? 'marchando pra guerra' : 'defendendo a vila';
  p.tarefa = { tipo: alvo && d < 1.7 ? 'lutar' : 'marchar', x: destino.x, y: destino.y, t: 99, passos: 0, alvo: p.alvo };
  if (d > (alvo ? 1.4 : 3)) return andar(p, destino, d, sabe(v, 'cavalo') && tem(v, 'estabulo') ? 1.15 : .75);
  if (alvo && (S.passo + p.id) % 6 === 0) {
    const nivel = q => (sabe(povoDe(q.povo), 'forja') ? 3 : 0) + (sabe(povoDe(q.povo), 'espada') ? 4 : 0) + (sabe(povoDe(q.povo), 'arco') ? 2 : 0);
    const def = povoDe(alvo.povo), escudo = (sabe(def, 'armadura') ? .55 : 1) * (tem(def, 'castelo') && dist(alvo, def) < 14 ? .5 : tem(def, 'muralha') && dist(alvo, def) < 14 ? .7 : 1);
    alvo.saude -= (6 + rnd() * 12 + nivel(p)) * escudo * (.7 + p.coragem * .6) * (atacante ? .65 : 1); // quem defende a própria casa leva vantagem
    if (alvo.saude <= 0) { p.mortes++; morrer(alvo, 'caiu lutando', rnd() < .25); }
  }
}
function passo() {
  if (!S.gente.length) return;
  S.passo++;
  for (const p of S.gente.slice()) {
    if (!vivo(p.id) || p.viagem) continue;
    if (p.soldado) { lutar(p); continue; }
    p.ax = p.x; p.ay = p.y;
    let k = p.tarefa;
    if (!k || k.tipo === 'marchar' || k.tipo === 'lutar') { p.tarefa = null; decidir(p); k = p.tarefa; if (!k) continue; }
    if (k.alvo) { const o = vivo(k.alvo); if (!o || o.viagem) { p.tarefa = null; continue; } k.x = o.x; k.y = o.y; }
    const d = Math.hypot(k.x - p.x, k.y - p.y);
    if (d > (k.alvo ? 1.5 : .6)) { andar(p, k, d, idade(p) < 13 ? .7 : 1); if (++k.passos > 90) { p.tarefa = null; if (k.roca) k.roca.alguem = 0; } }
    else if (--k.t <= 0) { p.tarefa = null; concluir(p, k); }
  }
  for (const b of S.bichos) {
    b.ax = b.x; b.ay = b.y;
    if (rnd() < .02) { const casa = b.povo && S.predios.find(k => k.id === b.lar); const x = (casa ? casa.x : b.x) + (rnd() - .5) * (casa ? 2.6 : 8), y = (casa ? casa.y : b.y) + (rnd() - .5) * (casa ? 2.6 : 8); if (terra(x, y)) { b.dx = x; b.dy = y; } }
    const d = Math.hypot(b.dx - b.x, b.dy - b.y); if (d > .2) { const x = b.x + (b.dx - b.x) / d * .25, y = b.y + (b.dy - b.y) / d * .25; if (terra(x, y)) { b.x = x; b.y = y; } else { b.dx = b.x; b.dy = b.y; } }
  }
  for (const vg of S.viagens) if (++vg.t >= vg.dur) vg.fim = 1;
  for (const vg of S.viagens.slice()) if (vg.fim) { S.viagens.splice(S.viagens.indexOf(vg), 1); desembarcar(vg); }
  const cresce = S.clima.tipo === 'seca' ? 0 : S.clima.tipo === 'chuva' ? 2 : estacao() === 3 ? .5 : 1;
  for (const r of S.rocas) if (!r.pronta) { r.t += cresce; if (r.t > 4 * MES()) { r.pronta = true; r.alguem = 0; } }
  for (const f of S.fogo) {
    f.t--;
    if (f.t > 0 && rnd() < (S.clima.tipo === 'chuva' || S.clima.tipo === 'tempestade' ? 0 : S.clima.tipo === 'seca' ? .06 : .02) && f.espalha && S.fogo.length < 60) {
      const x = f.x + ri(3) - 1, y = f.y + ri(3) - 1, i = y * W + x;
      if (T.arv[i]) { derrubar(i); S.fogo.push({ x, y, t: 50, espalha: 1 }); }
      const b = T.ocupado.get(i); if (b && b.tipo && b.tipo !== 'castelo' && b.tipo !== 'poco') { demolir(b); S.fogo.push({ x, y, t: 40 }); log('c', 'O fogo consumiu ' + OBRAS[b.tipo][0] + '.'); }
    }
    if (S.clima.tipo === 'chuva' || S.clima.tipo === 'tempestade') f.t -= 2;
  }
  S.fogo = S.fogo.filter(f => f.t > 0); for (const r of S.raios) r.t--; S.raios = S.raios.filter(r => r.t > 0);
  if (S.passo % MES() === 0) virarMes();
  S.pico = Math.max(S.pico, S.gente.length);
  if (!S.gente.length) log('g', 'Não sobrou ninguém. O arquipélago voltou a ser só mato e mar.');
}

/* ---------- salvar e carregar ---------- */
function salvar() { const { porId, ...d } = S; return JSON.stringify(d, (k, v) => k === 'roca' ? undefined : v); }
function carregar(txt) {
  const d = JSON.parse(txt); if (d.v !== 3 || !Array.isArray(d.gente)) return false;
  S = d; S.porId = new Map(S.gente.map(p => [p.id, p])); for (const p of S.gente) if (p.tarefa && p.tarefa.tipo === 'colher') p.tarefa = null;
  for (const r of S.rocas) r.alguem = 0; prepararTerreno(); return true;
}
if (typeof module !== 'undefined') module.exports = { CONFIG, TECNICAS, novaIlha, passo, poder, salvar, carregar, get S() { return S; }, get T() { return T; } };
