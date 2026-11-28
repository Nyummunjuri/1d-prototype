/** เสียงเพลง เสียงตอบสนองและ audio unlock
 * Extracted from baseline/index.html:1058-1090.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.audio, {
    bgmBuf: {
      enumerable: true,
      get: () => bgmBuf,
      set: (value) => {
        bgmBuf = value;
      },
    },
    bgmSrc: {
      enumerable: true,
      get: () => bgmSrc,
      set: (value) => {
        bgmSrc = value;
      },
    },
    bgmGain: {
      enumerable: true,
      get: () => bgmGain,
      set: (value) => {
        bgmGain = value;
      },
    },
    bgmData: {
      enumerable: true,
      get: () => bgmData,
      set: (value) => {
        bgmData = value;
      },
    },
    loadBgm: { enumerable: true, get: () => loadBgm },
    decodeBgm: { enumerable: true, get: () => decodeBgm },
    playBgm: { enumerable: true, get: () => playBgm },
    unlockAudio: { enumerable: true, get: () => unlockAudio },
    actx: {
      enumerable: true,
      get: () => actx,
      set: (value) => {
        actx = value;
      },
    },
    sfx: { enumerable: true, get: () => sfx },
    noise: { enumerable: true, get: () => noise },
    flowSound: { enumerable: true, get: () => flowSound },
    sPlant: { enumerable: true, get: () => sPlant },
    sRot: { enumerable: true, get: () => sRot },
  });
  // ---- sound ----
  // ---- background music: a looping track from assets (only if the manifest lists one); starts on the first tap, pauses when the tab is hidden ----
  // test builds: show any script error on screen so it can be screenshotted from a phone
  window.addEventListener("error", (e) => {
    try {
      const d = document.createElement("div");
      d.style.cssText =
        "position:fixed;left:6px;right:6px;bottom:6px;z-index:999;background:#b0303a;color:#fff;font:12px/1.3 monospace;padding:6px 8px;border-radius:8px;white-space:pre-wrap";
      d.textContent = "ERR " + e.message + " @" + (e.lineno || "") + ":" + (e.colno || "");
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 15000);
    } catch (_) {}
  });
  window.addEventListener("unhandledrejection", (e) => {
    try {
      const d = document.createElement("div");
      d.style.cssText =
        "position:fixed;left:6px;right:6px;bottom:6px;z-index:999;background:#b0303a;color:#fff;font:12px/1.3 monospace;padding:6px 8px;border-radius:8px";
      d.textContent = "ERR " + ((e.reason && e.reason.message) || e.reason);
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 15000);
    } catch (_) {}
  });
  let bgmBuf = null,
    bgmSrc = null,
    bgmGain = null;
  let bgmData = null;
  async function loadBgm(url) {
    try {
      const r = await fetch(url);
      if (!r.ok) return;
      bgmData = await r.arrayBuffer();
      if (actx) decodeBgm();
    } catch (e) {}
  }
  async function decodeBgm() {
    if (!bgmData || bgmBuf || !actx) return;
    const d = bgmData;
    bgmData = null;
    try {
      bgmBuf = await actx.decodeAudioData(d);
      playBgm();
    } catch (e) {}
  }
  function playBgm() {
    try {
      if (!bgmBuf || bgmSrc || !actx || actx.state !== "running") return;
      bgmGain = actx.createGain();
      bgmGain.gain.setValueAtTime(0, actx.currentTime);
      bgmGain.gain.linearRampToValueAtTime(0.32, actx.currentTime + 2);
      bgmGain.connect(actx.destination);
      bgmSrc = actx.createBufferSource();
      bgmSrc.buffer = bgmBuf;
      bgmSrc.loop = true;
      bgmSrc.connect(bgmGain);
      bgmSrc.start();
    } catch (e) {}
  }
  // phones only let sound start from a real tap (touchend / pointerup / click, not pointerdown), so unlock on those
  function unlockAudio() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback";
      actx = actx || new AudioContext();
      decodeBgm();
      if (actx.state !== "running")
        actx
          .resume()
          .then(playBgm)
          .catch(() => {});
      else playBgm();
    } catch (e) {}
  }
  ["pointerup", "touchend", "click", "keydown"].forEach((ev) =>
    document.addEventListener(ev, unlockAudio, {
      capture: true,
      passive: true,
    }),
  );
  document.addEventListener("visibilitychange", () => {
    try {
      if (!actx) return;
      document.hidden ? actx.suspend() : actx.resume();
    } catch (e) {}
  });
  let actx;
  function sfx(f, v, d, type = "sine", to = 1.6) {
    try {
      actx = actx || new AudioContext();
      const t = actx.currentTime,
        o = actx.createOscillator(),
        g = actx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * to, t + d);
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(actx.destination);
      o.start(t);
      o.stop(t + d + 0.02);
    } catch (e) {}
  }
  function noise(v, d, f = 900, q = 1) {
    try {
      actx = actx || new AudioContext();
      const t = actx.currentTime,
        len = actx.sampleRate * d,
        b = actx.createBuffer(1, len, actx.sampleRate),
        ch = b.getChannelData(0);
      for (let k = 0; k < len; k++) ch[k] = (Math.random() * 2 - 1) * (1 - k / len) ** 2;
      const s = actx.createBufferSource(),
        fl = actx.createBiquadFilter(),
        g = actx.createGain();
      s.buffer = b;
      fl.type = "bandpass";
      fl.frequency.value = f;
      fl.Q.value = q;
      g.gain.value = v;
      s.connect(fl).connect(g).connect(actx.destination);
      s.start(t);
    } catch (e) {}
  }
  function flowSound(d) {
    try {
      actx = actx || new AudioContext();
      const t = actx.currentTime,
        step = 0.11,
        cells = [];
      for (let i = 0; i < game.board.G.n; i++) if (isFinite(d[i])) cells.push(i);
      if (!cells.length) return;
      const maxD = Math.max(...cells.map((i) => d[i])),
        dur = maxD * step,
        len = Math.ceil(actx.sampleRate * (dur + 1)),
        b = actx.createBuffer(1, len, actx.sampleRate),
        ch = b.getChannelData(0);
      let v = 0;
      for (let k = 0; k < len; k++) {
        v = v * 0.97 + (Math.random() * 2 - 1) * 0.03;
        ch[k] = v * 6;
      }
      const src = actx.createBufferSource(),
        lp = actx.createBiquadFilter(),
        g = actx.createGain();
      src.buffer = b;
      lp.type = "lowpass";
      lp.frequency.value = 850;
      lp.Q.value = 0.4;
      // the stream gets louder while more grooves are filling at once, and fades as the water reaches the last ends
      g.gain.setValueAtTime(0, t);
      for (let s = 1; s <= maxD; s++) {
        const n = cells.filter((i) => d[i] === s).length;
        g.gain.linearRampToValueAtTime(0.035 + 0.022 * Math.min(n, 4), t + (s - 0.5) * step);
      }
      g.gain.linearRampToValueAtTime(0.03, t + dur + 0.05);
      g.gain.linearRampToValueAtTime(0, t + dur + 0.55);
      src.connect(lp).connect(g).connect(actx.destination);
      src.start(t);
      src.stop(t + dur + 0.6);
      // a soft trickle as water enters each groove, a little plip where a groove ends
      cells.forEach((i) => {
        const at = t + (d[i] - 1) * step + Math.random() * 0.02,
          f = 420 + d[i] * 22 + Math.random() * 40,
          o = actx.createOscillator(),
          bg = actx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, at);
        o.frequency.exponentialRampToValueAtTime(f * 1.5, at + 0.06);
        bg.gain.setValueAtTime(0, at);
        bg.gain.linearRampToValueAtTime(0.022, at + 0.01);
        bg.gain.exponentialRampToValueAtTime(0.001, at + 0.09);
        o.connect(bg).connect(actx.destination);
        o.start(at);
        o.stop(at + 0.1);
        const ends = !game.board
          .nb(i)
          .some(([j, bb]) => game.board.link(i, j, bb) && d[j] === d[i] + 1);
        if (ends) {
          const e = at + step * 0.9,
            o2 = actx.createOscillator(),
            g2 = actx.createGain();
          o2.type = "sine";
          o2.frequency.setValueAtTime(900 + Math.random() * 200, e);
          o2.frequency.exponentialRampToValueAtTime(1500, e + 0.05);
          g2.gain.setValueAtTime(0, e);
          g2.gain.linearRampToValueAtTime(0.03, e + 0.008);
          g2.gain.exponentialRampToValueAtTime(0.001, e + 0.07);
          o2.connect(g2).connect(actx.destination);
          o2.start(e);
          o2.stop(e + 0.08);
        }
      });
    } catch (e) {}
  }
  const sPlant = () => {
    noise(0.12, 0.08, 700, 0.9);
    sfx(300, 0.11, 0.08, "sine", 0.7);
    setTimeout(() => sfx(760, 0.11, 0.1, "triangle", 1.5), 60);
  };
  const sRot = () => {
    noise(0.16, 0.05, 1400, 2);
    sfx(560 + Math.random() * 300, 0.07, 0.05, "triangle", 1.2);
  };

  // ---- tray ----
}
