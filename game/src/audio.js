// Synthesized WebAudio sounds for Gobble Dash — no audio files, no network.
// One job: every gobble, thud, alarm, sizzle and jingle, plus a mute toggle.
export function createAudio() {
  let ctx = null; let muted = false; let musicTimer = null;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ensure(); if (!c) return;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.12, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  }
  const api = {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    gobble() { tone(420, 0.09, 'square', 0.10, 300); setTimeout(() => tone(520, 0.08, 'square', 0.09, 340), 90); },
    jump() { tone(280, 0.16, 'sine', 0.10, 560); },
    dash() { tone(700, 0.12, 'sawtooth', 0.07, 1400); },
    coin() { tone(880, 0.09, 'triangle', 0.11); setTimeout(() => tone(1320, 0.12, 'triangle', 0.10), 80); },
    hurt() { tone(220, 0.25, 'sawtooth', 0.14, 90); },
    alarm() { tone(660, 0.14, 'square', 0.09, 660); setTimeout(() => tone(660, 0.14, 'square', 0.09), 170); },
    sizzle() { tone(1800, 0.3, 'sawtooth', 0.03, 900); },
    hide() { tone(300, 0.2, 'triangle', 0.08, 180); },
    stage() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle', 0.10), i * 110)); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.11), i * 130)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'sawtooth', 0.08), i * 150)); },
    startMusic() {
      if (musicTimer) return; ensure();
      const notes = [262, 330, 392, 330, 294, 330, 392, 494];
      let i = 0;
      musicTimer = setInterval(() => { if (!muted) tone(notes[i % notes.length], 0.22, 'triangle', 0.035); i++; }, 260);
    },
    stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } },
  };
  return api;
}
