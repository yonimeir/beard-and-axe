/* Layered procedural Web Audio SFX + English pronunciation helper */
window.BA = window.BA || {};

(function () {
  let ctx = null;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function isMuted() {
    return Boolean(window.BA.storage?.getSettings()?.muted);
  }

  function noiseBurst(c, duration, freq, q, volume, startAt) {
    const bufferSize = Math.max(1, Math.floor(c.sampleRate * duration));
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, startAt);
    filter.Q.setValueAtTime(q, startAt);

    const g = c.createGain();
    g.gain.setValueAtTime(volume, startAt);
    g.gain.exponentialRampToValueAtTime(0.001, startAt + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(startAt);
    src.stop(startAt + duration);
  }

  function tone(c, type, f1, f2, duration, volume, startAt) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, startAt);
    if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), startAt + duration);
    g.gain.setValueAtTime(volume, startAt);
    g.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
    o.connect(g);
    g.connect(c.destination);
    o.start(startAt);
    o.stop(startAt + duration);
  }

  function play(type) {
    if (isMuted()) return;
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime;

    if (type === 'tap') {
      tone(c, 'triangle', 520, 640, 0.06, 0.06, t);
    } else if (type === 'anvil') {
      // Warm metallic forge ring
      tone(c, 'triangle', 920, 880, 0.28, 0.09, t);
      tone(c, 'sine', 1840, 1790, 0.22, 0.05, t);
      noiseBurst(c, 0.06, 2800, 3, 0.06, t);
    } else if (type === 'axe') {
      // Whoosh + heavy thud
      noiseBurst(c, 0.16, 650, 1.4, 0.14, t);
      tone(c, 'triangle', 150, 48, 0.19, 0.18, t + 0.1);
      noiseBurst(c, 0.09, 260, 1.2, 0.12, t + 0.1);
    } else if (type === 'crit') {
      noiseBurst(c, 0.18, 900, 1.2, 0.16, t);
      tone(c, 'triangle', 200, 42, 0.28, 0.22, t + 0.09);
      tone(c, 'triangle', 660, 990, 0.24, 0.08, t + 0.1);
      tone(c, 'sine', 1320, 1760, 0.26, 0.05, t + 0.12);
    } else if (type === 'parry') {
      // Crisp shield clang
      tone(c, 'triangle', 1120, 980, 0.24, 0.11, t);
      tone(c, 'sine', 2240, 2060, 0.2, 0.05, t);
      noiseBurst(c, 0.08, 3400, 4, 0.08, t);
    } else if (type === 'hurt') {
      tone(c, 'triangle', 130, 52, 0.22, 0.18, t);
      noiseBurst(c, 0.12, 320, 1.0, 0.11, t);
    } else if (type === 'wrong') {
      tone(c, 'triangle', 220, 165, 0.14, 0.09, t);
      tone(c, 'triangle', 165, 130, 0.18, 0.09, t + 0.1);
    } else if (type === 'coin') {
      tone(c, 'sine', 880, 1320, 0.12, 0.08, t);
      tone(c, 'sine', 1320, 1760, 0.18, 0.06, t + 0.06);
    } else if (type === 'victory') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        tone(c, 'triangle', n, n, 0.26, 0.09, t + i * 0.1);
        tone(c, 'sine', n * 1.5, n * 1.5, 0.2, 0.03, t + i * 0.1);
      });
    } else if (type === 'defeat') {
      [329.63, 293.66, 261.63, 220].forEach((n, i) => {
        tone(c, 'triangle', n, n * 0.98, 0.26, 0.08, t + i * 0.12);
      });
    }
  }

  function speak(word) {
    if (isMuted() || !word) return;
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(word));
      u.lang = 'en-US';
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) {
      // Ignore speech synthesis errors on restricted devices
    }
  }

  window.BA.audio = { play, speak, unlock: ensureCtx };
})();
