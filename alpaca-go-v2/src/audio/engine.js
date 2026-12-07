// audio/engine — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
var ne,
  nc,
  Ps,
  Oo,
  fv,
  Mp,
  nu,
  ro,
  c_,
  ai,
  o_,
  pv,
  mv,
  Ha,
  i_,
  TT,
  jF,
  ZF,
  a_,
  Ga,
  Ei,
  JF,
  AT,
  QF,
  iu,
  Hi,
  za,
  s_,
  l_,
  RT,
  Uo,
  gv,
  CT,
  r_,
  bp,
  ET,
  ic,
  ke,
  _p,
  sD,
  rD,
  dt,
  aD,
  f_,
  eu,
  dn;
function tD() {
  if (ne) {
    ne.state === "suspended" && ne.resume();
    return;
  }
  let i = window.AudioContext || window.webkitAudioContext;
  if (!i) return;
  ((ne = new i()),
    (nc = ne.createGain()),
    (nc.gain.value = 0.85),
    nc.connect(ne.destination),
    (Ps = ne.createGain()),
    Ps.connect(nc),
    (Oo = ne.createGain()),
    (Oo.gain.value = 0.8),
    Oo.connect(nc),
    (fv = ne.createGain()),
    (fv.gain.value = 1.1),
    fv.connect(nc),
    (Mp = ne.createBuffer(1, ne.sampleRate * 2, ne.sampleRate)));
  let t = Mp.getChannelData(0);
  for (let e = 0; e < t.length; e++) t[e] = Math.random() * 2 - 1;
  ((o_ = eD(1400, 0.7)),
    pv !== null && (vs(pv), (pv = null)),
    JF.then((e) => {
      RT = e;
    }));
  for (let e of Object.keys(a_))
    a_[e]
      .then((n) => ne.decodeAudioData(n))
      .then((n) => {
        ((Ga[e] = n),
          e === "beds" && nD(),
          nu && TT[nu][0] === e && !ro && LT(nu));
      });
  QF.then((e) => ne.decodeAudioData(e)).then((e) => {
    iu = e;
  });
}
function eD(i, t) {
  let e = ne.createBufferSource();
  ((e.buffer = Mp), (e.loop = !0));
  let n = ne.createBiquadFilter();
  ((n.type = "bandpass"), (n.frequency.value = i), (n.Q.value = t));
  let s = ne.createGain();
  return (
    (s.gain.value = 0),
    e.connect(n),
    n.connect(s),
    s.connect(Ps),
    e.start(),
    {
      g: s,
      f: n,
    }
  );
}
function nD() {
  let i = (t) => {
    let [e, n] = jF[t],
      s = ne.createBufferSource(),
      r = ne.createGain();
    return (
      (s.buffer = Ga.beds),
      (s.loop = !0),
      (s.loopStart = e),
      (s.loopEnd = n),
      (r.gain.value = 0),
      s.connect(r),
      r.connect(Ps),
      s.start(0, e),
      {
        src: s,
        g: r,
      }
    );
  };
  ((ai = {
    lo: i("lo"),
    hi: i("hi"),
    gallop: i("gallop"),
    surge: ne.createGain(),
  }),
    (ai.surge.gain.value = 0),
    ai.hi.src.connect(ai.surge),
    ai.surge.connect(Ps),
    tr(Ha.lo, Ha.hi),
    su(Ha.gallop, Ha.rate));
}
function tr(i, t, e = null, n = 1400) {
  ((Ha.lo = i),
    (Ha.hi = t),
    ne &&
      (ai &&
        (ai.lo.g.gain.setTargetAtTime(i, ne.currentTime, 0.3),
        ai.hi.g.gain.setTargetAtTime(t, ne.currentTime, 0.3)),
      e !== null &&
        (o_.g.gain.setTargetAtTime(e, ne.currentTime, 0.12),
        o_.f.frequency.setTargetAtTime(n, ne.currentTime, 0.2))));
}
function su(i, t = 1) {
  ((Ha.gallop = i),
    (Ha.rate = t),
    ai &&
      (ai.gallop.g.gain.setTargetAtTime(i, ne.currentTime, 0.2),
      ai.gallop.src.playbackRate.setTargetAtTime(t, ne.currentTime, 0.2)));
}
function h_(i, t = 1) {
  if (!ne || !Ga.cues) return;
  let [e, n] = ZF[i],
    s = ne.createBufferSource(),
    r = ne.createGain();
  ((r.gain.value = t),
    (s.buffer = Ga.cues),
    s.connect(r),
    r.connect(Ps),
    s.start(ne.currentTime, e, n),
    (mv = {
      src: s,
      g: r,
    }),
    (Ei[i] = (Ei[i] ?? 0) + 1));
}
function u_() {
  if (!mv) return;
  let { src: i, g: t } = mv,
    e = ne.currentTime;
  ((mv = null), t.gain.setTargetAtTime(0, e, 0.12), i.stop(e + 0.7));
}
function Ne(
  i,
  t,
  e,
  {
    type: n = "sine",
    vol: s = 0.3,
    slide: r = 0,
    attack: o = 0.005,
    bus: a = Ps,
  } = {},
) {
  let l = ne.createOscillator(),
    c = ne.createGain();
  ((l.type = n),
    l.frequency.setValueAtTime(i, t),
    r && l.frequency.exponentialRampToValueAtTime(Math.max(30, i * r), t + e),
    c.gain.setValueAtTime(1e-4, t),
    c.gain.exponentialRampToValueAtTime(s, t + o),
    c.gain.exponentialRampToValueAtTime(1e-4, t + e),
    l.connect(c),
    c.connect(a),
    l.start(t),
    l.stop(t + e + 0.02));
}
function zi(
  i,
  t,
  {
    vol: e = 0.2,
    freq: n = 1200,
    q: s = 1,
    type: r = "bandpass",
    to: o = 0,
    bus: a = Ps,
  } = {},
) {
  let l = ne.createBufferSource();
  l.buffer = Mp;
  let c = ne.createBiquadFilter();
  ((c.type = r),
    c.frequency.setValueAtTime(n, i),
    (c.Q.value = s),
    o && c.frequency.exponentialRampToValueAtTime(o, i + t));
  let h = ne.createGain();
  (h.gain.setValueAtTime(e, i),
    h.gain.exponentialRampToValueAtTime(1e-4, i + t),
    l.connect(c),
    c.connect(h),
    h.connect(a),
    l.start(i, Math.random()),
    l.stop(i + t + 0.02));
}
function iD(i, t, e, n) {
  let s = ne.createOscillator(),
    r = ne.createOscillator(),
    o = ne.createGain(),
    a = ne.createGain();
  ((s.type = "triangle"),
    s.frequency.setValueAtTime(t, i),
    s.frequency.exponentialRampToValueAtTime(t * 2.2, i + e * 0.4),
    s.frequency.exponentialRampToValueAtTime(t * 1.1, i + e),
    (r.frequency.value = 17),
    o.gain.setValueAtTime(t * 0.2, i),
    o.gain.linearRampToValueAtTime(0, i + e),
    a.gain.setValueAtTime(n, i),
    a.gain.exponentialRampToValueAtTime(1e-4, i + e),
    r.connect(o),
    o.connect(s.frequency),
    s.connect(a),
    a.connect(Ps),
    s.start(i),
    r.start(i),
    s.stop(i + e + 0.02),
    r.stop(i + e + 0.02));
}
function Ls(i, t, e, n = 1, s = 0) {
  if (!iu) return !1;
  let [r, o] = AT[t],
    a = ne.createBufferSource(),
    l = ne.createGain();
  return (
    (a.buffer = iu),
    (a.playbackRate.value = n),
    (l.gain.value = e),
    a.connect(l),
    l.connect(Ps),
    a.start(ne.currentTime + s, r, o),
    (Ei[i] = (Ei[i] ?? 0) + 1),
    !0
  );
}
function vv(i = 1) {
  ne && Oo.gain.setTargetAtTime(0.8 * i, ne.currentTime, i < 1 ? 0.15 : 0.5);
}
function ae(i = 12) {
  if (!(
    !navigator.vibrate ||
    (navigator.userActivation && !navigator.userActivation.hasBeenActive)
  ))
    try {
      navigator.vibrate(i);
    } catch {}
}
function LT(i) {
  let [t, e, n, s, r] = TT[i],
    o = Ga[t];
  if (!o) return;
  let a = ne.currentTime,
    l = ne.createBufferSource(),
    c = ne.createGain();
  ((l.buffer = o),
    (l.loop = !r),
    (l.loopStart = e),
    (l.loopEnd = n),
    (l.playbackRate.value = c_),
    c.gain.setValueAtTime(0, a),
    c.gain.linearRampToValueAtTime(1, a + 0.35),
    l.connect(c),
    c.connect(Oo),
    l.start(a, s, r),
    (ro = {
      src: l,
      g: c,
    }));
}
function oD() {
  if (!ro) return;
  let { src: i, g: t } = ro,
    e = ne.currentTime;
  (t.gain.cancelScheduledValues(e),
    t.gain.setTargetAtTime(0, e, 0.14),
    i.stop(e + 0.6),
    (ro = null));
}
function vs(i) {
  if (!ne) {
    pv = i;
    return;
  }
  nu !== i && ((nu = i), (c_ = 1), oD(), i && LT(i));
}
function d_(i) {
  ((c_ = i), ro && ro.src.playbackRate.setTargetAtTime(i, ne.currentTime, 0.2));
}
function wp() {
  if (!Uo) return;
  let { src: i, g: t } = Uo,
    e = ne.currentTime;
  ((Uo = null),
    (i.onended = null),
    t.gain.setTargetAtTime(0, e, 0.02),
    i.stop(e + 0.12),
    Oo.gain.setTargetAtTime(0.8, e, 0.25));
}
function PT(i, t = !1, e = 1) {
  if (!ne || !Ga.vo) return;
  let n = RT[i];
  if (!n) {
    CT.push(i);
    return;
  }
  if (Uo && !t) return;
  wp();
  let s = ne.currentTime,
    r = ne.createBufferSource(),
    o = ne.createGain();
  ((r.buffer = Ga.vo),
    (r.playbackRate.value = e),
    r.connect(o),
    o.connect(fv),
    r.start(s, n[0], n[1]));
  let a = {
    src: r,
    g: o,
  };
  ((Uo = a),
    (r.onended = () => {
      Uo === a &&
        ((Uo = null), Oo.gain.setTargetAtTime(0.8, ne.currentTime, 0.25));
    }),
    Oo.gain.setTargetAtTime(0.8 * aD, s, 0.06),
    gv.push(i));
}
function IT() {
  if (!ne)
    return {
      state: "none",
    };
  eu || ((eu = ne.createAnalyser()), (eu.fftSize = 2048), nc.connect(eu));
  let i = new Float32Array(eu.fftSize);
  return (
    eu.getFloatTimeDomainData(i),
    {
      state: ne.state,
      track: nu,
      playing: !!ro,
      loaded: Object.keys(Ga),
      feel: !!iu,
      rubbing: Hi ? +Hi.g.gain.value.toFixed(3) : 0,
      speaking: !!Uo,
      duck: +Oo.gain.value.toFixed(3),
      rate: ro ? +ro.src.playbackRate.value.toFixed(3) : 0,
      rms: +Math.sqrt(i.reduce((t, e) => t + e * e, 0) / i.length).toFixed(4),
      beds: ai
        ? {
            lo: +ai.lo.g.gain.value.toFixed(3),
            hi: +ai.hi.g.gain.value.toFixed(3),
            surge: +ai.surge.gain.value.toFixed(3),
            gallop: +ai.gallop.g.gain.value.toFixed(3),
            rate: +ai.gallop.src.playbackRate.value.toFixed(3),
          }
        : null,
      heard: Ei,
      said: gv.length,
      last: gv[gv.length - 1] ?? "",
      missed: CT.slice(0, 8),
    }
  );
}
export {
  tD,
  eD,
  nD,
  tr,
  su,
  h_,
  u_,
  Ne,
  zi,
  iD,
  Ls,
  vv,
  ae,
  LT,
  oD,
  vs,
  d_,
  wp,
  PT,
  IT,
  ne,
  nc,
  Ps,
  Oo,
  fv,
  Mp,
  nu,
  ro,
  c_,
  ai,
  o_,
  pv,
  mv,
  Ha,
  i_,
  TT,
  jF,
  ZF,
  a_,
  Ga,
  Ei,
  JF,
  AT,
  QF,
  iu,
  Hi,
  za,
  s_,
  l_,
  RT,
  Uo,
  gv,
  CT,
  r_,
  bp,
  ET,
  ic,
  ke,
  _p,
  sD,
  rD,
  dt,
  aD,
  f_,
  eu,
  dn,
};
export function initialize() {
  dn = oe(() => {
    ((ne = null),
      (nc = null),
      (Ps = null),
      (Oo = null),
      (fv = null),
      (Mp = null),
      (nu = null),
      (ro = null),
      (c_ = 1),
      (ai = null),
      (o_ = null),
      (pv = null),
      (mv = null),
      (Ha = {
        lo: 0,
        hi: 0,
        gallop: 0,
        rate: 1,
      }),
      (i_ = [58.54998, 78.09317]),
      (TT = {
        ranch: ["ranch", 0.5, 25.61093, 0.5],
        race: ["race", ...i_, 0.5],
        spurt: ["race", ...i_, i_[0]],
        win: ["race", 0, 0, 78.79317, 5.2],
      }),
      (jF = {
        lo: [0.55, 15.55],
        hi: [16.35, 29.35],
        gallop: [30.15, 33.69499],
      }),
      (ZF = {
        bugle: [0.3, 7.14832],
        applause: [7.74832, 9.01016],
      }),
      (a_ = {}),
      (Ga = {}),
      (Ei = {}));
    // v2: race music and race commentary (vo) are only used in races, so they
    // download a few seconds later and don't slow the first load.
    for (let i of ["ranch", "race", "beds", "cues", "vo"])
      a_[i] = (i === "race" || i === "vo" ? new Promise((r) => setTimeout(r, 6000)) : Promise.resolve())
        .then(() => fetch(`./audio/${i}.mp3`))
        .then((t) => t.arrayBuffer());
    ((JF = fetch("./audio/vo.json").then((i) => i.json())),
      (AT = {
        pop: [0, 0.18231],
        pick: [0.30231, 0.12812],
        no: [0.55043, 0.39653],
        crunch0: [1.06696, 0.21821],
        crunch1: [1.40517, 0.24719],
        crunch2: [1.77236, 0.24671],
        gulp: [2.13907, 0.23599],
        hum: [2.49506, 0.36819],
        rub: [2.98324, 4.45],
        snip0: [7.55324, 0.20658],
        snip1: [7.87982, 0.25156],
        shing: [8.25138, 0.55755],
        puff: [8.92893, 0.30918],
        pull: [9.35812, 0.37737],
        sow: [9.85549, 0.26821],
        splash: [10.2437, 0.37791],
      }),
      (QF = fetch("./audio/feel.mp3").then((i) => i.arrayBuffer())),
      (iu = null),
      (Hi = null),
      (za = null),
      (s_ = 0),
      (l_ = null));
    fetch("./audio/click.wav")
      .then((i) => i.arrayBuffer())
      .then((i) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(i))
      .then((i) => {
        l_ = i;
      });
    ((RT = {}), (Uo = null), (gv = []), (CT = []));
    window.addEventListener("pointerup", tD);
    ((r_ = [
      (i, t, e) => iD(i, 210 * e, 0.3, 0.3 * t),
      (i, t, e) => {
        (Ne(620 * e, i, 0.07, {
          type: "triangle",
          vol: 0.34 * t,
          slide: 0.55,
        }),
          Ne(310 * e, i, 0.1, {
            vol: 0.3 * t,
            slide: 0.6,
          }));
      },
      (i, t, e) => {
        (Ne(900 * e, i, 0.08, {
          type: "triangle",
          vol: 0.17 * t,
          slide: 1.9,
        }),
          Ne(1500 * e, i + 0.07, 0.1, {
            type: "triangle",
            vol: 0.15 * t,
            slide: 0.55,
          }));
      },
      (i, t, e) => {
        (Ne(260 * e, i, 0.05, {
          vol: 0.4 * t,
          slide: 5,
        }),
          zi(i, 0.03, {
            vol: 0.16 * t,
            freq: 2400,
            q: 1,
          }));
      },
    ]),
      (bp = 0),
      (ET = {}),
      (ic = (i, t) => {
        let e = ne.currentTime;
        return e - (ET[i] ?? -1e9) < t ? !1 : ((ET[i] = e), !0);
      }),
      (ke =
        (i) =>
        (...t) => {
          ne && i(ne.currentTime, ...t);
        }));
    ((_p = (i) =>
      ke(() => {
        if (!l_ || !ic("press", 0.04)) return;
        let t = ne.createBufferSource(),
          e = ne.createGain();
        ((t.buffer = l_),
          (e.gain.value = 0.26),
          t.connect(e),
          e.connect(Ps),
          t.start(),
          (Ei[i] = (Ei[i] ?? 0) + 1));
      })),
      (sD = (i) => {
        (Ne(620, i, 0.07, {
          type: "triangle",
          vol: 0.16,
          slide: 1.4,
        }),
          Ne(930, i + 0.05, 0.1, {
            type: "triangle",
            vol: 0.12,
          }));
      }),
      (rD = [0, 2, 4, 5, 7, 9, 12]),
      (dt = {
        click: _p("click"),
        back: _p("back"),
        confirm: _p("confirm"),
        tab: _p("tab"),
        pick: _p("pick"),
        popOpen: ke(() => Ls("popOpen", "pop", 0.37)),
        popClose: ke(() => Ls("popClose", "pop", 0.3, 0.82)),
        no: ke((i) => {
          ic("no", 0.25) &&
            (Ls("no", "no", 0.3) ||
              Ne(150, i, 0.14, {
                type: "square",
                vol: 0.05,
              }));
        }),
        heartUp: ke(
          (i, t = 0) =>
            Ls("heartUp", "pick", 0.55, 2 ** (rD[Math.min(t, 6)] / 12)) ||
            sD(i),
        ),
        swoop: ke((i) => {
          (zi(i, 0.26, {
            vol: 0.12,
            freq: 350,
            to: 1500,
            q: 0.8,
          }),
            (Ei.swoop = (Ei.swoop ?? 0) + 1));
        }),
        splash: ke(() =>
          Ls("splash", "splash", 0.9, 0.96 + Math.random() * 0.08),
        ),
        crunch: ke((i, t = 0) => {
          let e = t % 3;
          Ls(
            "crunch",
            "crunch" + e,
            [1, 1.15, 1.08][e],
            0.95 + Math.random() * 0.1,
          );
        }),
        gulp: ke(() => Ls("gulp", "gulp", 0.68)),
        hum: ke((i, t = 0) => Ls("hum", "hum", 0.26, 1.3, t)),
        snip: ke(() => {
          ((s_ ^= 1),
            Ls(
              "snip",
              "snip" + s_,
              s_ ? 1.15 : 0.85,
              0.94 + Math.random() * 0.14,
            ));
        }),
        shing: ke(() => Ls("shing", "shing", 0.64)),
        puff: ke(() => {
          ic("puff", 0.12) &&
            Ls("puff", "puff", 0.34, 0.9 + Math.random() * 0.25);
        }),
        pull: ke(() => Ls("pull", "pull", 1.15)),
        sow: ke(() => Ls("sow", "sow", 0.9, 0.95 + Math.random() * 0.1)),
        rub: ke((i, t = 0) => {
          if (t < 0) {
            Hi &&
              (Hi.g.gain.setTargetAtTime(0, i, 0.03),
              Hi.src.stop(i + 0.2),
              (Hi = null));
            return;
          }
          if (((t = Math.min(1, t)), !Hi)) {
            if (t < 0.03 || !iu) return;
            let [e, n] = AT.rub,
              s = ne.createBufferSource(),
              r = ne.createGain();
            ((s.buffer = iu),
              (s.loop = !0),
              (s.loopStart = e),
              (s.loopEnd = e + n),
              (r.gain.value = 0),
              s.connect(r),
              r.connect(Ps),
              s.start(i, e + Math.random() * (n - 0.5)),
              (Hi = {
                src: s,
                g: r,
                still: i,
                k: 0,
              }),
              (Ei.rub = (Ei.rub ?? 0) + 1));
          }
          ((Math.abs(t - Hi.k) > 0.01 || (!t && Hi.k)) &&
            ((Hi.k = t),
            Hi.g.gain.setTargetAtTime(t * 0.65, i, t ? 0.05 : 0.09)),
            t >= 0.03
              ? (Hi.still = i)
              : i - Hi.still > 0.6 && (Hi.src.stop(i + 0.05), (Hi = null)));
        }),
        charge: ke((i, t = 0) => {
          if (t < 0) {
            za &&
              (za.g.gain.cancelScheduledValues(i),
              za.g.gain.setTargetAtTime(0, i, 0.012),
              za.all.forEach((s) => s.stop(i + 0.1)),
              (za = null));
            return;
          }
          if (!za) {
            let s = ne.createOscillator(),
              r = ne.createOscillator(),
              o = ne.createBufferSource(),
              a = ne.createBiquadFilter(),
              l = ne.createGain();
            ((s.type = "sawtooth"),
              (r.type = "square"),
              (o.buffer = Mp),
              (o.loop = !0),
              (a.type = "lowpass"),
              (a.Q.value = 5),
              (l.gain.value = 0),
              s.connect(a),
              r.connect(a),
              o.connect(a),
              a.connect(l),
              l.connect(Ps),
              s.start(i),
              r.start(i),
              o.start(i),
              (za = {
                a: s,
                b: r,
                f: a,
                g: l,
                all: [s, r, o],
              }),
              (Ei.charge = (Ei.charge ?? 0) + 1));
          }
          let e = 70 * 2 ** (t * 3.4),
            n = za;
          (n.a.frequency.setTargetAtTime(e, i, 0.03),
            n.b.frequency.setTargetAtTime(e * 1.503, i, 0.03),
            n.f.frequency.setTargetAtTime(240 + t * t * 5200, i, 0.03),
            n.g.gain.setTargetAtTime(0.012 + t * t * t * 0.1, i, 0.04));
        }),
        burst: ke((i, t = !0) => {
          (Ne(150, i, 0.9, {
            vol: t ? 0.42 : 0.34,
            slide: 0.2,
          }),
            Ne(48, i, 0.7, {
              vol: 0.3,
            }),
            zi(i, t ? 0.9 : 0.7, {
              vol: 0.26,
              freq: 5200,
              to: 500,
              q: 0.6,
            }),
            zi(i, 0.16, {
              vol: 0.22,
              freq: 1600,
              q: 0.8,
            }),
            [523, 784, 1047, 1319, 1568].forEach((e, n) => {
              (Ne(e, i + n * 0.03, 0.8, {
                type: "triangle",
                vol: 0.06,
              }),
                Ne(e * 2, i + n * 0.03, 0.5, {
                  vol: 0.03,
                }));
            }),
            (Ei.burst = (Ei.burst ?? 0) + 1));
        }),
        whoosh: ke((i) =>
          zi(i, 0.34, {
            vol: 0.24,
            freq: 400,
            to: 2600,
            q: 0.9,
          }),
        ),
        tick: ke((i, t) => {
          (Ne(t ? 660 : 1320, i, t ? 0.14 : 0.34, {
            type: "square",
            vol: 0.09,
          }),
            Ne(t ? 330 : 660, i, 0.1, {
              type: "triangle",
              vol: 0.16,
            }));
        }),
        gate: ke((i) => {
          (zi(i, 0.22, {
            vol: 0.5,
            freq: 1800,
            to: 300,
            q: 0.7,
          }),
            Ne(120, i, 0.3, {
              type: "sine",
              vol: 0.55,
              slide: 0.4,
            }));
          for (let t = 0; t < 9; t++)
            zi(i + t * 0.012, 0.05, {
              vol: 0.22,
              freq: 2600,
              q: 5,
            });
        }),
        bell: ke((i) => {
          for (let t = 0; t < 30; t++) {
            let e = i + t * 0.034;
            (Ne(1180, e, 0.03, {
              type: "square",
              vol: 0.05,
            }),
              Ne(1775, e, 0.03, {
                type: "square",
                vol: 0.035,
              }));
          }
        }),
        crowdRoar: ke((i, t = 0.3) => {
          if (!ai) return;
          let e = ai.surge.gain;
          (e.cancelScheduledValues(i),
            e.setTargetAtTime(t * 3, i, 0.12),
            e.setTargetAtTime(0, i + 0.8, 0.7));
        }),
        shutter: ke((i, t = 3) => {
          for (let e = 0; e < t; e++) {
            let n = i + e * 0.17 + Math.random() * 0.05;
            (zi(n, 0.025, {
              vol: 0.22,
              freq: 4200,
              q: 1.2,
            }),
              zi(n + 0.055, 0.02, {
                vol: 0.17,
                freq: 2600,
                q: 1.2,
              }));
          }
        }),
        step: ke((i, t = 1) => {
          ic("step", 0.05) &&
            (Ne(95 + Math.random() * 20, i, 0.08, {
              vol: 0.2 * t,
              slide: 0.6,
            }),
            zi(i, 0.07, {
              vol: 0.09 * t,
              freq: 3200,
              q: 1.2,
              to: 1400,
            }));
        }),
        pass: ke((i, t = 1) => {
          let e = 520 * Math.pow(1.122, Math.min(9, t));
          (Ne(e, i, 0.09, {
            type: "square",
            vol: 0.07,
          }),
            Ne(e * 1.5, i + 0.06, 0.16, {
              type: "square",
              vol: 0.07,
            }),
            zi(i, 0.16, {
              vol: 0.1,
              freq: 900,
              to: 3e3,
            }));
        }),
        bump: ke((i, t = 1) => {
          ic("bump", 0.12) &&
            ((bp =
              (bp + 1 + ((Math.random() * (r_.length - 1)) | 0)) % r_.length),
            r_[bp](i, t, 0.88 + Math.random() * 0.3),
            Ne(120, i, 0.08, {
              vol: 0.26 * t,
              slide: 0.5,
            }),
            (Ei[`bump${bp}`] = (Ei[`bump${bp}`] ?? 0) + 1));
        }),
        passed: ke((i) =>
          Ne(330, i, 0.16, {
            type: "triangle",
            vol: 0.14,
            slide: 0.7,
          }),
        ),
        skill: ke((i) => {
          (zi(i, 0.5, {
            vol: 0.4,
            freq: 500,
            to: 6e3,
            q: 0.7,
          }),
            [392, 523, 659, 784, 1047].forEach((t, e) => {
              (Ne(t, i + e * 0.045, 0.32, {
                type: "sawtooth",
                vol: 0.06,
              }),
                Ne(t * 2, i + e * 0.045, 0.3, {
                  type: "triangle",
                  vol: 0.09,
                }));
            }),
            Ne(70, i, 0.6, {
              vol: 0.55,
              slide: 0.5,
            }));
        }),
        aiskill: ke((i) => {
          ic("ai", 0.3) &&
            Ne(880, i, 0.1, {
              type: "triangle",
              vol: 0.07,
              slide: 1.4,
            });
        }),
        spurt: ke((i) => {
          ([523, 523, 659, 784].forEach((t, e) => {
            (Ne(t, i + e * 0.1, e === 3 ? 0.4 : 0.09, {
              type: "square",
              vol: 0.1,
            }),
              Ne(t / 2, i + e * 0.1, 0.09, {
                type: "sawtooth",
                vol: 0.07,
              }));
          }),
            zi(i, 0.9, {
              vol: 0.2,
              freq: 500,
              to: 4e3,
              q: 0.8,
            }));
        }),
        heart: ke((i) => {
          (Ne(62, i, 0.14, {
            vol: 0.5,
            slide: 0.7,
          }),
            Ne(56, i + 0.17, 0.16, {
              vol: 0.34,
              slide: 0.7,
            }));
        }),
        finish: ke((i) => {
          (zi(i, 0.6, {
            vol: 0.42,
            freq: 3e3,
            to: 400,
            q: 0.6,
          }),
            Ne(70, i, 0.8, {
              vol: 0.6,
              slide: 0.5,
            }));
        }),
        fanfare: ke((i) => {
          ([523, 659, 784, 1047, 784, 1047, 1319].forEach((t, e) => {
            (Ne(t, i + e * 0.11, e >= 5 ? 0.7 : 0.15, {
              type: "square",
              vol: 0.09,
            }),
              Ne(t / 2, i + e * 0.11, 0.2, {
                type: "sawtooth",
                vol: 0.05,
              }));
          }),
            zi(i, 0.5, {
              vol: 0.14,
              freq: 600,
              to: 6e3,
              q: 0.8,
            }));
        }),
        sad: ke((i) =>
          [392, 349, 311, 262].forEach((t, e) =>
            Ne(t, i + e * 0.17, 0.34, {
              type: "triangle",
              vol: 0.16,
            }),
          ),
        ),
        stamp: ke((i) => {
          (Ne(80, i, 0.3, {
            vol: 0.7,
            slide: 0.45,
          }),
            zi(i, 0.16, {
              vol: 0.4,
              freq: 900,
              q: 0.8,
            }));
        }),
        coin: ke((i, t = 0) => {
          if (!ic("coin", 0.04)) return;
          let e = 1180 + t * 40;
          (Ne(e, i, 0.07, {
            type: "square",
            vol: 0.05,
          }),
            Ne(e * 1.5, i + 0.04, 0.12, {
              type: "square",
              vol: 0.05,
            }));
        }),
      }));
    ((aD = 0.42), (f_ = () => !!Uo));
    eu = null;
  });
}
