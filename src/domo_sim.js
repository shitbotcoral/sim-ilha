/* REGRAS DA SIMULAÇÃO (o domo). 1 passo = 1 dia. Mexe no CFG à vontade. */
export const CFG = {
  fomePorDia: 2.2,      // sem comer, chega em 100 em uns 45 dias
  colheitas: 8,         // quantas vezes cada canteiro dá antes de esgotar
  porColheita: 75,      // dias de comida por colheita
  porBicho: 90,         // dias de comida por animal caçado
  raioDomo: 15,
  forcaDomo: 1400,      // quanto precisam bater pra rachar o vidro
};
const rnd = () => Math.random(), ri = n => Math.floor(rnd() * n), pick = a => a[ri(a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const NOMES_F = ['Lyra', 'Nima', 'Ayla', 'Ines', 'Zuri', 'Freya', 'Mei', 'Dalia', 'Runa', 'Saskia', 'Orla', 'Yara'];
const NOMES_M = ['Kael', 'Orin', 'Idris', 'Niko', 'Emil', 'Ronan', 'Teo', 'Amir', 'Soren', 'Pax', 'Jiro', 'Bram'];
const CORES = ['#e0261f', '#1f5fe0', '#ffd21c', '#2f9e44', '#7b35b8'];
/* cinco jeitos de ser: empatia, coragem, ganancia, lealdade, estopim, curiosidade */
const JEITOS = [
  ['cuida de todo mundo', { emp: .92, cor: .45, gan: .1, leal: .85, est: .15, cur: .4 }],
  ['quer mandar em tudo', { emp: .25, cor: .75, gan: .9, leal: .3, est: .55, cur: .4 }],
  ['desconfia de tudo', { emp: .4, cor: .35, gan: .55, leal: .6, est: .5, cur: .85 }],
  ['vive no impulso', { emp: .5, cor: .9, gan: .45, leal: .35, est: .9, cur: .55 }],
  ['pensa antes de falar', { emp: .65, cor: .5, gan: .3, leal: .7, est: .2, cur: .95 }],
  ['só quer viver em paz', { emp: .7, cor: .2, gan: .2, leal: .8, est: .25, cur: .2 }],
  ['encanta e engana', { emp: .2, cor: .6, gan: .7, leal: .1, est: .35, cur: .6 }],
];
export let D = null;
const vivos = () => D.gente.filter(p => !p.fora);
const conf = (a, b) => a.conf[b.id];
const mexe = (a, b, q) => { a.conf[b.id] = clamp(a.conf[b.id] + q, -100, 100); };
const data = () => `Ano ${Math.floor(D.dia / 365) + 1}, dia ${D.dia % 365 + 1}`;
/* texto usa {0} {1} pros nomes; forte = momento que freia o tempo */
function log(tipo, texto, quem = [], forte = false) {
  D.log.push({ n: ++D.nlog, d: data(), t: tipo, x: texto, q: quem.map(p => p.id) }); if (D.log.length > 400) D.log.shift();
  if (forte) D.forte = D.nlog;
}
const fala = (p, frase) => log('f', '{0}: “' + frase + '”', [p]);
const o = (p, m, f) => p.sexo === 'F' ? f : m;

export function novoDomo() {
  const jeitos = [...JEITOS].sort(() => rnd() - .5).slice(0, 5), f = [...NOMES_F].sort(() => rnd() - .5), m = [...NOMES_M].sort(() => rnd() - .5), sexos = ['F', 'F', 'M', 'M', rnd() < .5 ? 'F' : 'M'].sort(() => rnd() - .5);
  D = { v: 2, dia: 0, nlog: 0, forte: 0, log: [], canteiros: [], bichos: [], altar: false, profeta: null, adorado: false, raioEm: 0, raioNum: 0, sementes: 0, rachadura: 0, chuva: 0, partilha: false, covas: [], fim: false,
    gente: sexos.map((s, i) => ({ id: i, nome: s === 'F' ? f.pop() : m.pop(), sexo: s, cor: CORES[i], jeito: jeitos[i][0], t: { ...jeitos[i][1] }, idade: 20 + ri(14), nasc: ri(365),
      fome: 5, saude: 100, esp: 75, raiva: 0, comida: 18, par: null, fora: null, mortes: 0, fe: Math.round(12 + (1 - jeitos[i][1].cur) * 28 + rnd() * 10), castigado: 0, faz: 'olhando em volta', onde: 'centro', alvo: null, conf: [0, 0, 0, 0, 0].map(() => ri(21) - 8) })) };
  log('g', 'Cinco pessoas acordam dentro de um domo: {0}, {1}, {2}, {3} e {4}. Ninguém lembra como chegou.', D.gente, true);
  fala(pick(D.gente), 'Alguém sabe onde a gente está?');
  log('c', 'A comida que eles têm dura poucas semanas. Depende de ti: joga sementes ou solta animais.');
}
export function carregar(txt) { const d = JSON.parse(txt); if (d.v !== 2) return false; D = d; return true; }
export const salvar = () => JSON.stringify(D);

/* ---------- fé: tu é o deus deles ---------- */
const fe = (p, q) => p.fe = clamp(p.fe + (q > 0 ? q * (1.3 - p.t.cur * .7) : q), 0, 100);
export const adoracao = () => { const v = vivos(); return v.length ? v.reduce((a, p) => a + p.fe, 0) / v.length : 0; };
function levantarAltar(p) {
  if (D.altar) return; D.altar = true;
  log('g', '{0} empilhou pedras e fez um altar pra quem manda no domo.', [p], true); fala(p, 'Quem nos deu isso merece um lugar.');
}
function rezar(p) {
  levantarAltar(p); p.onde = 'altar'; p.faz = p.fome > 50 ? 'implorando comida no altar' : 'adorando no altar';
  fe(p, p.fome > 70 ? -.8 : .6); p.esp = clamp(p.esp + (p.fome > 70 ? -.5 : 1), 0, 100);
  if (p.fe > 75 && p.comida > 30 && rnd() < .08) { p.comida -= 8; log('a', '{0} deixou uma oferenda de comida no altar.', [p]); }
  if (rnd() < .06) fala(p, p.fome > 50 ? 'Senhor do domo, não nos deixe sem nada.' : pick(['Obrigado por olhar por nós.', 'Tudo vem de cima.', 'Que a fartura continue.', 'Eu sou teu.']));
}
export function poder(nome, alvo) {
  if (D.fim) return;
  if (nome === 'tudo') {
    D.sementes = 18; for (let k = 0; D.bichos.length < 12; k++) D.bichos.push({ id: D.nlog * 10 + k, t: pick(['cabra', 'porco', 'galinha', 'boi']), x: (rnd() - .5) * 14, z: (rnd() - .5) * 14 });
    for (const p of vivos()) { p.comida = 150; p.saude = 100; p.esp = 90; p.raiva = 0; p.fome = 0; fe(p, 28); }
    log('g', 'TU DEU TUDO. Choveu comida, semente e bicho dentro do domo.', [], true);
    const q = pick(vivos()); if (q) fala(q, q.fe > 55 ? 'Ele nos ama. Ajoelhem.' : 'De graça assim? Qual é o preço?');
  }
  if (nome === 'nada') {
    D.sementes = 0; D.canteiros = []; D.bichos = [];
    log('g', 'TU TIROU TUDO. A comida sumiu, a roça secou e os bichos desapareceram.', [], true);
    for (const p of vivos()) { p.comida = 0; p.esp = clamp(p.esp - 25, 0, 100);
      if (p.fe > 60) { fe(p, 6); fala(p, 'É uma provação. Precisamos merecer.'); } else { fe(p, -15); p.raiva += 25; if (p.t.est > .5) fala(p, 'Que deus é esse que deixa a gente morrer?'); } }
  }
  if (nome === 'culto') {
    levantarAltar(pick(vivos()));
    log('c', 'A voz do alto ordenou: “Adorem.”', [], true);
    const nao = [];
    for (const p of vivos()) {
      const medo = p.castigado * 14 + (1 - p.t.cor) * 25;
      p.onde = 'altar';
      if (p.fe + medo + rnd() * 20 > 62) { p.faz = 'ajoelhad' + o(p, 'o', 'a') + ' no altar'; fe(p, 8); }
      else { p.faz = 'de pé, se recusando'; p.onde = 'canto'; nao.push(p); fala(p, pick(['Eu não vou me ajoelhar.', 'Quem prende a gente não é deus.', 'Mostra a tua cara primeiro.'])); }
    }
    for (const r of nao) { log('d', '{0} se recusou a te adorar.', [r], true); for (const q of vivos()) if (q.fe > 60 && q !== r) { mexe(q, r, -22); q.raiva += 12; } }
    if (!nao.length) log('g', 'Todos se ajoelharam diante do altar.', [], true);
  }
  if (nome === 'castigo') {
    const v = vivos(), p = v.find(q => q.id === alvo) || [...v].sort((a, b) => a.fe - b.fe)[0]; if (!p) return;
    D.raioEm = p.id; D.raioNum++; p.saude -= 45; p.castigado++; log('d', 'Um raio desceu do alto e acertou {0}.', [p], true);
    if (p.saude <= 0) morre(p, 'foi fulminad' + o(p, 'o', 'a') + ' pelo teu castigo');
    else if (p.t.cor < .5) { fe(p, 30); fala(p, 'Perdão! Eu acredito, eu acredito!'); } else { fe(p, -10); p.raiva += 40; fala(p, 'Isso é tudo que tu sabe fazer?'); }
    for (const q of vivos()) if (q !== p) { fe(q, 12); q.esp = clamp(q.esp - 10, 0, 100); if (q.fe > 65) mexe(q, p, -15); }
  }
  if (nome === 'sementes') { for (const p of vivos()) fe(p, p.fome > 40 ? 12 : 4); D.sementes = Math.min(18, D.sementes + 6); log('c', 'Um pacote de sementes caiu do alto do domo.'); const p = pick(vivos()); if (p && p.fome > 40) fala(p, 'Sementes! Ainda dá tempo.'); }
  if (nome === 'bichos') { for (const p of vivos()) fe(p, p.fome > 40 ? 10 : 3); for (let k = 0; k < 4 && D.bichos.length < 12; k++) D.bichos.push({ id: D.nlog * 10 + k, t: pick(['cabra', 'porco', 'galinha', 'boi']), x: (rnd() - .5) * 14, z: (rnd() - .5) * 14 }); log('c', 'Uma portinhola abriu e soltaram animais no domo.'); }
  if (nome === 'chuva') { D.chuva = D.dia + 90; log('c', 'O teto do domo começou a fazer chover.'); }
  if (nome === 'cesta') { for (const p of vivos()) { p.comida = Math.min(120, p.comida + 25); p.esp = clamp(p.esp + 6, 0, 100); fe(p, p.fome > 40 ? 16 : 6); } log('c', 'Caiu uma cesta de comida pronta. Cada um pegou a sua parte.'); }
  if (nome === 'voz') {
    log('c', 'Uma voz sem dono falou do alto: “Vocês estão sendo observados.”', [], true);
    for (const p of vivos()) { fe(p, p.t.cur > .7 ? -4 : 12); if (p.t.cur > .7) { p.esp -= 12; fala(p, 'Eu sabia. Isso aqui é um teste.'); } else if (p.t.cor < .4) { p.esp -= 18; fala(p, 'Faz essa voz parar, por favor.'); } else if (p.t.est > .7) { p.raiva += 30; fala(p, 'Aparece, covarde!'); } else p.esp += 4; }
  }
}

/* ---------- morte, saída ---------- */
function sai(p, como) {
  p.fora = como;
  if (como !== 'saiu') D.covas.push({ x: (rnd() - .5) * 8, z: 6 + rnd() * 4 });
  for (const q of vivos()) {
    if (q.par === p.id) { q.par = null; q.esp = clamp(q.esp - 35, 0, 100); fala(q, como === 'saiu' ? 'Foi embora sem mim.' : 'Não era pra acabar assim.'); }
    else q.esp = clamp(q.esp - (conf(q, p) > 20 ? 18 : 6), 0, 100);
  }
}
function morre(p, causa) { log('d', '{0} ' + causa + ', aos ' + p.idade + ' anos.', [p], true); sai(p, 'morreu'); }

/* ---------- um dia ---------- */
function comer(p) {
  if (p.fome < 6) return;
  if (p.comida >= 1) { const q = Math.min(p.comida, p.fome > 40 ? 2 : 1); p.comida -= q; p.fome = Math.max(0, p.fome - q * 5); return; }
  if (p.fome < 25) return;
  // sem nada: pede, e se não der, rouba
  const com = vivos().filter(q => q !== p && q.comida > 6).sort((a, b) => conf(p, b) - conf(p, a));
  if (!com.length) return;
  const d = com[0], da = D.partilha || rnd() < d.t.emp * .8 + conf(d, p) / 200 - d.t.gan * .5 - d.fome / 200;
  if (da) { const q = Math.min(8, d.comida / 2); d.comida -= q; p.comida += q; mexe(p, d, 7); if (rnd() < .2) log('a', '{0} dividiu comida com {1}.', [d, p]); return; }
  mexe(p, d, -4);
  if (rnd() < .06 + p.t.gan * .25 - p.t.emp * .15 + p.fome / 500) {
    const v = pick(com), q = Math.min(15, v.comida); v.comida -= q; p.comida += q; p.faz = 'roubando comida'; p.onde = 'pessoa'; p.alvo = v.id;
    if (rnd() < .45) { mexe(v, p, -35); v.raiva += 35; log('d', '{0} pegou {1} roubando a sua comida.', [v, p], true); fala(v, 'Tu mexeu no que é meu!'); for (const t of vivos()) if (t !== p && t !== v) mexe(t, p, -8); }
    else if (rnd() < .3) log('a', '{0} pegou comida de {1} sem ninguém ver.', [p, v]);
  }
}
function trabalhar(p) {
  const precisa = p.comida < 40, pronto = D.canteiros.find(c => c.pronto);
  if (pronto && (precisa || p.t.emp > .6)) {
    pronto.pronto = false; pronto.idade = 0; pronto.resta--; p.faz = 'colhendo'; p.onde = 'canteiro'; p.alvo = D.canteiros.indexOf(pronto);
    const tot = CFG.porColheita;
    if (D.partilha) { const v = vivos(); for (const q of v) q.comida = Math.min(150, q.comida + tot / v.length); }
    else { const meu = tot * (.45 + p.t.gan * .4); p.comida = Math.min(150, p.comida + meu); const resto = vivos().filter(q => q !== p); for (const q of resto) q.comida = Math.min(150, q.comida + (tot - meu) / resto.length); }
    if (pronto.resta <= 0) D.canteiros.splice(D.canteiros.indexOf(pronto), 1);
    return true;
  }
  if (D.sementes > 0 && D.canteiros.length < 12) { D.sementes--; D.canteiros.push({ x: -7 + (D.canteiros.length % 4) * 1.9, z: -3 + Math.floor(D.canteiros.length / 4) * 1.9, idade: 0, pronto: false, resta: CFG.colheitas }); p.faz = 'plantando'; p.onde = 'canteiro'; p.alvo = D.canteiros.length - 1; return true; }
  if (D.bichos.length && (precisa || p.fome > 30) && rnd() < .08 + p.t.cor * .2) {
    const k = ri(D.bichos.length), b = D.bichos[k]; p.faz = 'caçando'; p.onde = 'ponto'; p.alvo = [b.x, b.z];
    if (rnd() < .25 + p.t.cor * .4) { D.bichos.splice(k, 1); p.comida = Math.min(150, p.comida + CFG.porBicho * .6); const resto = vivos().filter(q => q !== p); for (const q of resto) q.comida = Math.min(150, q.comida + CFG.porBicho * .4 / resto.length); log('a', '{0} caçou ' + (b.t === 'cabra' || b.t === 'galinha' ? 'uma ' : 'um ') + b.t + '.', [p]); }
    else if (rnd() < .06) { p.saude -= 30; log('a', '{0} se machucou na caçada.', [p]); }
    return true;
  }
  return false;
}
function conviver(p) {
  const outros = vivos().filter(q => q !== p); if (!outros.length) { if (rnd() < .3) fala(p, pick(['Tem alguém me ouvindo?', 'O silêncio é a pior parte.'])); p.esp -= 4; return; }
  const q = pick(outros), c = conf(p, q), t = p.t;
  p.faz = 'conversando'; p.onde = 'pessoa'; p.alvo = q.id;
  const afinidade = 1 - (Math.abs(t.emp - q.t.emp) + Math.abs(t.gan - q.t.gan) + Math.abs(t.est - q.t.est)) / 2;
  if (p.raiva > 45 && rnd() < t.est * .5) return brigar(p, q);
  if (c < -55 && p.raiva > 60 && t.emp < .55 && rnd() < .06 + t.est * .1) return matar(p, q);
  // amor e traição (todos são adultos)
  const par = p.par !== null ? D.gente[p.par] : null;
  if (p.par === null && q.par === null && c > 35 && conf(q, p) > 30 && rnd() < .3) { p.par = q.id; q.par = p.id; p.esp = clamp(p.esp + 25, 0, 100); q.esp = clamp(q.esp + 25, 0, 100); log('g', '{0} e {1} agora são um casal.', [p, q], true); return; }
  if (par && !par.fora && par !== q && c > 25 && rnd() < (1 - t.leal) * .12) {
    p.faz = 'se encontrando às escondidas'; mexe(p, q, 8); mexe(q, p, 8); p.traiu = q.id;
    log('a', '{0} e {1} se encontraram às escondidas.', [p, q]);
    if (rnd() < .45) { mexe(par, p, -70); mexe(par, q, -55); par.raiva += 60; par.esp -= 20; par.par = null; p.par = null; log('d', '{0} descobriu que {1} estava traindo com {2}.', [par, p, q], true); fala(par, pick(['Eu confiei em ti.', 'Acabou. E não chega perto de mim.'])); if (rnd() < par.t.est * .5) brigar(par, q); }
    return;
  }
  const bem = rnd() < .35 + afinidade * .4 + c / 250 - p.fome / 250 - p.raiva / 300;
  if (bem) {
    const g = 3 + t.emp * 5; mexe(p, q, g * .6); mexe(q, p, g); q.esp = clamp(q.esp + 3, 0, 100); p.raiva = Math.max(0, p.raiva - 8);
    if (rnd() < .12) fala(p, q.esp < 35 ? 'Aguenta firme. Eu tô contigo.' : pick(['Se a gente se ajudar, dá certo.', 'O que tu lembra de antes daqui?', 'Gosto de conversar contigo.', 'Será que tem alguém olhando a gente?']));
  } else {
    mexe(p, q, -4 - t.est * 5); mexe(q, p, -3 - p.t.gan * 5); p.raiva += 6 + t.est * 10;
    if (rnd() < .14) { fala(p, p.fome > 50 ? 'Tu come mais que todo mundo.' : pick(['Quem te botou pra mandar?', 'Não confio em ti.', 'Tu só pensa em ti.', 'Cansei de fazer tudo aqui.'])); log('a', '{0} discutiu com {1}.', [p, q]); }
  }
}
function brigar(p, q) {
  p.faz = 'brigando'; p.onde = 'pessoa'; p.alvo = q.id; q.faz = 'brigando'; q.onde = 'pessoa'; q.alvo = p.id;
  p.saude -= 6 + rnd() * 10; q.saude -= 8 + rnd() * 14; mexe(p, q, -12); mexe(q, p, -20); p.raiva = Math.max(0, p.raiva - 30); q.raiva += 20;
  log('d', '{0} partiu pra cima de {1}.', [p, q], true);
  const a = vivos().find(x => x !== p && x !== q && x.t.emp > .6 && x.t.cor > .3); if (a && rnd() < .5) { log('a', '{0} separou a briga.', [a]); mexe(q, a, 10); }
  if (q.saude <= 0) { p.mortes++; morre(q, 'morreu depois da briga'); julgar(p); }
}
function matar(p, q) {
  p.faz = 'tramando'; p.onde = 'pessoa'; p.alvo = q.id;
  if (rnd() < .4 + p.t.cor * .3 - q.t.cor * .2) { p.mortes++; log('d', '{0} matou {1}.', [p, q], true); sai(q, 'morto'); p.raiva = 0; p.esp -= 25; if (p.t.emp > .35) fala(p, 'O que foi que eu fiz?'); julgar(p); }
  else { log('d', '{0} tentou matar {1}, mas {1} escapou.', [p, q], true); mexe(q, p, -80); q.raiva += 50; for (const x of vivos()) if (x !== p) mexe(x, p, -30); }
}
function julgar(p) {
  const juri = vivos().filter(x => x !== p); if (!juri.length || p.fora) return;
  for (const x of juri) mexe(x, p, -35 - x.t.emp * 30);
  if (juri.length >= 2 && juri.filter(x => conf(x, p) < -50).length > juri.length / 2) {
    log('g', 'O grupo se reuniu pra decidir o que fazer com {0}.', [p], true);
    if (juri.some(x => x.t.emp < .35 && x.t.cor > .5)) { morre(p, 'foi condenad' + o(p, 'o', 'a') + ' pelo grupo'); }
    else { p.comida *= .3; p.isolado = D.dia + 200; log('a', '{0} foi isolad' + o(p, 'o', 'a') + ' do grupo.', [p]); fala(p, 'Vocês vão se arrepender.'); }
  }
}
function fugir(p) {
  p.faz = 'batendo no vidro do domo'; p.onde = 'parede'; D.rachadura += (1 + p.t.cur + p.t.cor) * (p.fome > 65 ? 3 : 1); // com fome se bate com mais força
  if (!D.tentou) { D.tentou = 1; log('g', '{0} começou a procurar um jeito de sair do domo.', [p], true); fala(p, 'Tem de existir uma saída.'); }
  for (const m of [.25, .5, .75]) if (D.rachadura >= CFG.forcaDomo * m && (D.marco || 0) < m) { D.marco = m; log('g', 'O vidro rachou: ' + m * 100 + '% do caminho pra fora.', [], true); }
  if (D.rachadura >= CFG.forcaDomo) {
    log('g', 'O DOMO QUEBROU. {0} atravessou a rachadura primeiro.', [p], true); fala(p, 'Tem outro céu lá fora…'); sai(p, 'saiu');
    for (const q of vivos()) if (q.esp < 55 || q.t.cur > .7 || q.par === null && conf(q, p) > 30) { log('g', '{0} foi atrás.', [q], true); q.fora = 'saiu'; } else fala(q, 'Eu fico. Aqui pelo menos eu sei o que me espera.');
    D.rachadura = 0; D.marco = 0; D.tentou = 0; log('c', 'O domo se fechou de novo.');
  }
}
export function dia() {
  if (D.fim) return;
  D.dia++;
  const chove = D.dia < D.chuva;
  for (const c of D.canteiros) if (!c.pronto && (c.idade += chove ? 1.6 : 1) >= 45) c.pronto = true;
  for (const b of D.bichos) if (rnd() < .02) { b.x = clamp(b.x + (rnd() - .5) * 6, -11, 11); b.z = clamp(b.z + (rnd() - .5) * 6, -11, 11); }
  if (D.bichos.length >= 2 && D.bichos.length < 12 && rnd() < .006) D.bichos.push({ ...pick(D.bichos), id: D.dia * 100 });
  for (const p of vivos()) {
    if (p.fora) continue;
    if (D.dia % 365 === p.nasc) p.idade++;
    p.fome = Math.min(100, p.fome + CFG.fomePorDia); comer(p);
    p.raiva = Math.max(0, p.raiva * .97 + (p.fome > 55 ? p.t.est * 2 : 0));
    p.esp = clamp(p.esp + (p.fome > 50 ? -.7 : .12) + (p.par !== null ? .08 : 0) - (vivos().length < 3 ? .2 : 0), 0, 100);
    p.saude += p.fome > 75 ? -1.6 : p.fome < 40 ? .8 : 0; p.saude = Math.min(100, p.saude);
    if (p.saude <= 0) { morre(p, p.fome > 75 ? 'morreu de fome' : 'não resistiu aos ferimentos'); continue; }
    if (p.idade > 68 && rnd() < (p.idade - 68) / 9000) { morre(p, 'morreu de velhice'); continue; }
    if (p.fome === 100 && rnd() < .01) fala(p, 'Eu não aguento mais de fome.');
    const desespero = p.esp < 30 || p.fome > 65 || (p.t.cur > .8 && p.esp < 55);
    if (desespero && rnd() < .12 + p.t.cor * .3) { fugir(p); continue; }
    if (p.isolado > D.dia) { p.faz = 'isolado num canto'; p.onde = 'canto'; continue; }
    // sem nada a fé vai embora (menos a de quem já é muito devoto)
    if (p.fome > 60) p.fe = clamp(p.fe - (p.fe > 70 ? .05 : .3), 0, 100);
    const chefe = D.profeta !== null && D.gente[D.profeta]; if (chefe && !chefe.fora && chefe !== p && conf(p, chefe) > 10) p.fe = clamp(p.fe + (chefe.fe - p.fe) * .004, 0, 100);
    if (p.fe > 50 && rnd() < (p.fe - 40) / 700) { rezar(p); continue; }
    if (rnd() < .5 && trabalhar(p)) continue;
    if (rnd() < .06) conviver(p);
    else if (rnd() < .08) { p.faz = pick(['descansando', 'pensando na vida', 'olhando o céu falso']); p.onde = p.faz === 'descansando' ? 'casa' : 'centro'; }
  }
  for (const p of vivos()) for (const q of D.gente) if (q !== p) p.conf[q.id] *= .999;
  const v = vivos();
  if (D.profeta === null || D.gente[D.profeta].fora) { D.profeta = null; const d = v.find(p => p.fe > 85); if (d && D.altar) { D.profeta = d.id; log('g', '{0} virou profeta: diz que ouve a tua vontade.', [d], true); } }
  if (!D.adorado && v.length > 1 && v.every(p => p.fe > 80)) { D.adorado = true; log('g', 'Agora todos no domo te cultuam.', [], true); }
  else if (D.adorado && adoracao() < 45) D.adorado = false;
  if (D.dia % 120 === 0 && v.length > 2 && !D.partilha) {
    const media = v.reduce((a, p) => a + v.filter(q => q !== p).reduce((s, q) => s + conf(p, q), 0) / (v.length - 1), 0) / v.length;
    if (media > 35) { D.partilha = true; log('g', 'O grupo decidiu: a partir de hoje, comida é de todo mundo.', [], true); }
  } else if (D.partilha && D.dia % 90 === 0 && v.some(p => p.t.gan > .65 && p.fome > 45)) { D.partilha = false; const r = v.find(p => p.t.gan > .65 && p.fome > 45); log('d', '{0} rompeu o acordo de dividir a comida.', [r], true); for (const q of v) if (q !== r) mexe(q, r, -20); }
  if (!v.length) { D.fim = true; const s = D.gente.filter(p => p.fora === 'saiu').length; log('g', 'O domo ficou vazio depois de ' + (Math.floor(D.dia / 365) + 1) + ' ano(s). ' + s + ' saíram, ' + (5 - s) + ' morreram.', [], true); }
}
