/* SOM: tudo sintetizado na hora (não tem arquivo de áudio). Volume de cada coisa em VOL. */
const VOL = { geral: .8, mar: .12, chuva: .18, bicho: .08, trabalho: .16, luta: .12, aviso: .14 };
export function criarSom(botao) {
  let ac = null, saida, ruido, mar, chuva, fogo, ligado = true, ultimo = {};
  try { ligado = localStorage.getItem('similha-som') !== '0'; } catch { }
  const marca = () => { botao.textContent = ligado ? '🔊' : '🔇'; botao.setAttribute('aria-label', ligado ? 'Desligar o som' : 'Ligar o som'); };
  marca();
  const laco = (tipo, freq, q = .7) => {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; s.loop = true; f.type = tipo; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
    s.connect(f).connect(g).connect(saida); s.start(0, Math.random()); return g;
  };
  function ligar() { // navegador só deixa tocar depois do primeiro toque
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC || !ligado) return;
    if (!ac) {
      ac = new AC(); saida = ac.createGain(); saida.gain.value = VOL.geral; saida.connect(ac.destination);
      ruido = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      mar = laco('lowpass', 480); chuva = laco('highpass', 1800); fogo = laco('bandpass', 900, .4);
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  }
  for (const ev of ['pointerdown', 'pointerup', 'keydown']) addEventListener(ev, ligar, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (ligado) ac.resume().catch(() => { }); });
  botao.onclick = () => { ligado = !ligado; try { localStorage.setItem('similha-som', ligado ? '1' : '0'); } catch { } marca(); if (ligado) ligar(); else if (ac) ac.suspend(); };
  const envelope = (g, t, vol, dur) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur); };
  const nota = (tipo, f0, f1, dur, vol, atraso = 0) => {
    const t = ac.currentTime + atraso, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    envelope(g, t, vol, dur); o.connect(g).connect(saida); o.start(t); o.stop(t + dur + .05);
  };
  const estalo = (tipo, freq, dur, vol, atraso = 0, q = 1) => {
    const t = ac.currentTime + atraso, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; f.type = tipo; f.frequency.value = freq; f.Q.value = q;
    envelope(g, t, vol, dur); s.connect(f).connect(g).connect(saida); s.start(t, Math.random() * 2, dur + .05);
  };
  const SONS = {
    lenha: v => { estalo('bandpass', 700, .12, v * VOL.trabalho * 2, 0, 3); nota('triangle', 180, 90, .1, v * VOL.trabalho); },
    pedra: v => { nota('square', 1500, 900, .06, v * VOL.trabalho * .4); estalo('highpass', 2500, .08, v * VOL.trabalho); },
    martelo: v => { nota('triangle', 320, 150, .09, v * VOL.trabalho); nota('triangle', 320, 150, .09, v * VOL.trabalho, .22); },
    agua: v => estalo('lowpass', 900, .35, v * VOL.trabalho),
    espada: v => { nota('square', 2400, 1900, .12, v * VOL.luta * .5); nota('sawtooth', 3300, 2800, .09, v * VOL.luta * .3); estalo('highpass', 3000, .1, v * VOL.luta); },
    cabra: v => { for (let i = 0; i < 4; i++) nota('sawtooth', 520, 470, .07, v * VOL.bicho, i * .08); },
    boi: v => nota('sawtooth', 150, 105, .7, v * VOL.bicho * 1.4),
    porco: v => { nota('sawtooth', 190, 120, .12, v * VOL.bicho); nota('sawtooth', 210, 130, .12, v * VOL.bicho, .18); },
    galinha: v => { for (let i = 0; i < 3; i++) nota('square', 700 + i * 90, 520, .07, v * VOL.bicho * .6, i * .12); },
    cavalo: v => { for (let i = 0; i < 6; i++) nota('sawtooth', 900 - i * 90, 800 - i * 90, .08, v * VOL.bicho * .8, i * .07); },
    passaro: v => { const f = 2200 + Math.random() * 1500; for (let i = 0; i < 3; i++) nota('sine', f, f * 1.35, .07, v * VOL.bicho, i * .11); },
    grilo: v => { for (let i = 0; i < 5; i++) nota('sine', 4300, 4300, .03, v * VOL.bicho * .5, i * .05); },
    trovao: v => { estalo('lowpass', 220, 2.2, v * .7); estalo('lowpass', 700, .5, v * .35); },
    nasceu: () => { nota('sine', 660, 660, .18, VOL.aviso); nota('sine', 990, 990, .3, VOL.aviso, .13); },
    marco: () => [523, 659, 784, 1046].forEach((f, i) => nota('triangle', f, f, .28, VOL.aviso, i * .11)),
    guerra: () => { for (let i = 0; i < 6; i++) { nota('sine', 110, 55, .25, VOL.aviso * 2, i * .24); estalo('lowpass', 400, .15, VOL.aviso, i * .24); } nota('sawtooth', 196, 196, .9, VOL.aviso * .6, 1.45); },
    paz: () => [392, 494, 587].forEach(f => nota('sine', f, f, 1.1, VOL.aviso * .7)),
  };
  return {
    // cada som tem um intervalo mínimo, pra 240 pessoas não virarem barulheira
    tocar(nome, vol = 1, intervalo = .18) {
      if (!ligado || !ac || ac.state !== 'running' || vol < .05) return;
      if (ac.currentTime - (ultimo[nome] ?? -9) < intervalo) return;
      ultimo[nome] = ac.currentTime; SONS[nome](Math.min(1, vol));
    },
    fundo(clima, chamas) {
      if (!ac || ac.state !== 'running') return;
      const t = ac.currentTime, ondas = .65 + Math.sin(t * .8) * .35;
      mar.gain.setTargetAtTime(VOL.mar * ondas * (clima === 'tempestade' ? 2.2 : 1), t, .4);
      chuva.gain.setTargetAtTime(clima === 'tempestade' ? VOL.chuva : clima === 'chuva' ? VOL.chuva * .5 : 0, t, .8);
      fogo.gain.setTargetAtTime(chamas > 0 ? Math.min(.2, .06 + chamas * .01) * (.5 + Math.random()) : 0, t, .08);
    },
  };
}
