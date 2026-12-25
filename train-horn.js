// Short, volume-limited train horn on first visit in this tab.
(() => {
  'use strict';
  const key = 'niorze-train-horn-v1';
  try { if (sessionStorage.getItem(key)) return; } catch (_) {}
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  let ctx, played = false;
  const gestures = ['pointerdown', 'touchend', 'click', 'keydown'];
  function removeListeners() {
    gestures.forEach(event => document.removeEventListener(event, attempt, true));
  }
  function play() {
    if (played || !ctx || ctx.state !== 'running' || document.hidden) return;
    played = true;
    removeListeners();
    try { sessionStorage.setItem(key, '1'); } catch (_) {}
    const start = ctx.currentTime + 0.02;
    const end = start + 1.45;
    const master = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.6;
    filter.connect(master);
    master.connect(ctx.destination);
    master.gain.setValueAtTime(0, start);
    master.gain.linearRampToValueAtTime(0.13, start + 0.12);
    master.gain.setValueAtTime(0.13, start + 1.03);
    master.gain.linearRampToValueAtTime(0, end);
    const notes = [[311, 0.31], [369, 0.29], [415, 0.24], [233, 0.16]];
    notes.forEach(([hz, level], i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(hz * 0.96, start);
      osc.frequency.exponentialRampToValueAtTime(hz, start + 0.13);
      osc.frequency.setValueAtTime(hz, end - 0.22);
      osc.frequency.exponentialRampToValueAtTime(hz * 0.97, end);
      osc.detune.value = (i - 1.5) * 2;
      gain.gain.value = level;
      osc.connect(gain); gain.connect(filter);
      osc.start(start); osc.stop(end + 0.02);
      if (i === 0) osc.onended = () => { ctx.close().catch(() => {}); };
    });
  }
  function attempt() {
    if (played || document.hidden) return;
    try {
      if (!ctx) ctx = new AudioContext();
      if (ctx.state === 'running') play();
      else ctx.resume().then(play).catch(() => {});
    } catch (_) {}
  }
  gestures.forEach(event => document.addEventListener(event, attempt, {capture:true, passive:true}));
  // Autoplay only when the browser already permits audio; otherwise wait for interaction.
  attempt();
})();
