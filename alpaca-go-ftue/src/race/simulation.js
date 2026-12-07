// race/simulation — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import { bs, es } from "../data/equipment.js";
import { I_, initRaceOdds } from "./odds.js";
var gi,
  kp,
  pn,
  Go,
  Ho,
  Av,
  hc,
  cc,
  Gi,
  Rv,
  SD,
  sr,
  k_,
  uu,
  Wa,
  Ur,
  TD,
  AD,
  du,
  RD,
  uc,
  lc,
  N_,
  e3,
  n3,
  RaceSimulation,
  _s,
  initRaceSimulation;
function ED(i) {
  let t = i >>> 0;
  return () => {
    t = (t + 1831565813) | 0;
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    return (
      (e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e),
      ((e ^ (e >>> 14)) >>> 0) / 4294967296
    );
  };
}
function i3(i) {
  return i < 0.25
    ? "a nose"
    : i < 0.6
      ? "a neck"
      : i < 1.25
        ? "a length"
        : i.toFixed(1) + " lengths";
}
export {
  ED,
  i3,
  gi,
  kp,
  pn,
  Go,
  Ho,
  Av,
  hc,
  cc,
  Gi,
  Rv,
  SD,
  sr,
  k_,
  uu,
  Wa,
  Ur,
  TD,
  AD,
  du,
  RD,
  uc,
  lc,
  N_,
  e3,
  n3,
  RaceSimulation,
  _s,
  initRaceSimulation,
};
export function initialize() {
  initRaceSimulation = oe(() => {
    bs();
    initRaceOdds();
    ((gi = 1200),
      (kp = 4),
      (pn = 0.4),
      (Go = 1 / 60),
      (Ho = 7.2),
      (Av = {
        Front: {
          fit: 1.007,
          phase: [1.06, 1.006, 1],
          slot: [0, 5],
          line: 4.9,
          note: "Lead from the gate",
        },
        Pace: {
          fit: 1.005,
          phase: [1.03, 1, 1.035],
          slot: [7, 14],
          line: 4.5,
          note: "Stay close to the front",
        },
        Late: {
          fit: 1,
          phase: [0.975, 1, 1.07],
          slot: [15, 22],
          line: 4.1,
          note: "Wait in the pack",
        },
        End: {
          fit: 0.998,
          phase: [0.955, 0.998, 1.1],
          slot: [23, 30],
          line: 3.7,
          note: "Charge from the back",
        },
      }),
      (hc = [
        {
          num: 1,
          name: "Marshmallow",
          style: "Front",
          st: [230, 205, 170, 150, 170],
          skill: "Pure White Lead",
        },
        {
          num: 2,
          name: "Butterscotch",
          style: "End",
          st: [240, 190, 180, 190, 150],
          skill: "Sweet Finish",
        },
        {
          num: 3,
          name: "Grumble (George)",
          style: "Late",
          st: [235, 200, 175, 165, 165],
          skill: "Patchwork Surge",
        },
        {
          num: 4,
          name: "Stardust",
          style: "Pace",
          st: [248, 196, 172, 140, 160],
          skill: "Snowdrift Dash",
        },
        {
          num: 5,
          name: "Bubblegum",
          style: "Pace",
          st: [228, 215, 165, 160, 175],
          skill: "Bubble Burst",
        },
        {
          num: 6,
          name: "Lemon Drop",
          style: "Front",
          st: [238, 185, 185, 150, 155],
          skill: "Citrus Kick",
        },
        {
          num: 7,
          name: "Chestnut",
          style: "Late",
          st: [242, 195, 190, 170, 145],
          skill: "Roasted Rush",
        },
        {
          num: 8,
          name: "Sky Puff",
          style: "End",
          st: [232, 210, 170, 175, 180],
          skill: "Cloud Hop",
        },
        {
          num: 9,
          name: "Smokey",
          style: "Pace",
          st: [236, 200, 180, 155, 160],
          skill: "Smoke Screen",
        },
      ]),
      (cc = null),
      (Gi = (i) => {
        cc = i;
      }),
      (Rv = () => cc),
      (SD = () => (cc && hc.some((i) => i.num === cc.coat) ? cc.coat : kp)));
    ((sr = (i, t, e) => Math.min(e, Math.max(t, i))),
      (k_ = 28.2),
      (uu = 1.08),
      (Wa = 0.76),
      (Ur = 5.2),
      (TD = 5),
      (AD = 4),
      (du = 1.2),
      (RD = 3.4 / pn),
      (uc = "Front"),
      (lc = {
        rate: 1.8,
        canter: 12,
        walk: 3.6,
        gap: 3,
        close: 0.5,
        brake: 40,
        creep: 1.5,
      }),
      (N_ = (i) => (i.raced ? i.raced.pos : i.pos)),
      (e3 = 1.25),
      (n3 = 3.4),
      (RaceSimulation = class {
        constructor(t = uc, e = (Math.random() * 1e9) | 0) {
          // Keep v1's visual track coordinates; D3 distance changes travel time
          // and stamina exposure without rebuilding the track or camera path.
          this.distance = cc?.distance || gi;
          this.courseScale = this.distance / gi;
          let n = (this.R = ED(e));
          ((this.seed = e),
            (this.t = 0),
            (this.events = []),
            (this.finished = 0),
            (this.done = !1),
            (this.phase = -1),
            (this.spurt = !1));
          let s = SD();
          ((this.runners = hc.map((r, o) => {
            let a = r.num === s,
              l =
                a && cc
                  ? {
                      ...r,
                      ...cc,
                    }
                  : {
                      ...r,
                      coat: r.num,
                    },
              c = a ? t : l.style,
              h = Av[c],
              u = es(l.coat, l.st),
              [d, f, p, m, g] = u;
            return {
              ...l,
              st: u,
              i: o,
              style: c,
              S: h,
              player: a,
              spd: d,
              sta: f,
              pow: p,
              gut: m,
              wit: g,
              pos: 0,
              v: 0,
              x: ((o + 0.5) / 9 - 0.5) * Ho + du,
              vx: 0,
              shove: 0,
              line: h.line + (n() - 0.5) * 0.3,
              slot: h.slot[0] + n() * (h.slot[1] - h.slot[0]),
              slotT: 4 + n() * 6,
              wantX: ((o + 0.5) / 9 - 0.5) * Ho + du,
              think: 1 + n() * 0.8,
              lean: 0,
              hitT: 0,
              bumps: 0,
              hp: 1,
              gate: 0.02 + n() * n() * 0.34 - g * 4e-5,
              moved: !1,
              form:
                (1 + (n() - 0.5) * 0.012) *
                (a ? (l.moodK ?? 1) * (l.formK ?? 1) : 1),
              burst: 0,
              burstT: 0,
              fired: !1,
              blocked: 0,
              blockedNow: 0,
              hpOutAt: null,
              boxedNow: !1,
              rank: o + 1,
              bestRank: 9,
              finishT: null,
              ahead: null,
              rankLog: [],
              skillAt: 0.45 + n() * 0.42,
              passed: 0,
            };
          })),
            (this.order = this.runners.slice()),
            (this.log = {
              startRank: null,
              cornerRank: null,
              spurtRank: null,
            }));
        }
        emit(t, e = {}) {
          this.events.push({
            type: t,
            t: this.t,
            ...e,
          });
        }
        step(t) {
          if (this.done) return;
          this.t += t;
          let e = N_(this.order[0]),
            n = N_(this.order[this.order.length - 1]),
            s = e / gi,
            r = s < 1 / 6 ? 0 : s < 2 / 3 ? 1 : 2;
          (r !== this.phase &&
            ((this.phase = r),
            this.emit("phase", {
              phase: r,
            })),
            !this.spurt &&
              gi - e < 300 &&
              ((this.spurt = !0), this.emit("spurt")));
          let o = [];
          this.coast(t);
          for (let h of this.runners) {
            if (h.finishT != null) {
              let g = h.raced;
              ((g.v *= 1 - 0.8 * t), (g.pos += (g.v * t) / this.courseScale));
              continue;
            }
            if (this.t < h.gate) continue;
            h.moved ||
              ((h.moved = !0),
              h.gate > 0.24 &&
                this.emit("slowstart", {
                  r: h,
                }));
            let u = sr(h.pos / gi, 0, 1),
              d = u < 1 / 6 ? 0 : u < 2 / 3 ? 1 : 2,
              f =
                k_ *
                h.S.phase[d] *
                (h.player ? h.S.fit : 1) *
                h.form *
                (1 + (h.spd - 235) * 22e-5);
            (h.hp <= 0
              ? (h.hpOutAt == null &&
                  ((h.hpOutAt = h.pos),
                  h.player &&
                    this.emit("tired", {
                      r: h,
                    })),
                (f *= 0.9 + (h.gut - 140) * 6e-4))
              : d === 2 && (f *= 1 + h.hp * (0.05 + (h.gut - 140) * 5e-4)),
              (h.slotT -= t),
              h.slotT <= 0 &&
                ((h.slotT = 5 + this.R() * 5),
                (h.slot =
                  h.S.slot[0] + this.R() * (h.S.slot[1] - h.S.slot[0]))),
              (f *=
                1 -
                sr((h.pos - (e - h.slot)) * 0.006, -0.05, 0.05) *
                  sr((1 - u) / 0.25, 0, 1)),
              !h.fired &&
                h.skill &&
                u > h.skillAt &&
                h.pos > 60 &&
                ((h.fired = !0),
                (h.burst = 0.09),
                (h.burstT = h.player ? 2.8 : 2.4),
                (h.hp = Math.min(1, h.hp + 0.06)),
                this.emit("skill", {
                  r: h,
                  name: h.skill,
                })),
              h.burstT > 0 && ((h.burstT -= t), (f *= 1 + h.burst)),
              this.steer(h, f, t));
            let p = h.ahead ? (h.ahead.pos - h.pos) * pn - uu : 9;
            h.ahead &&
              h.burstT <= 0 &&
              p < 0.55 &&
              ((f = Math.min(f, h.ahead.v + p * 0.9)),
              h.boxedNow && (h.blocked += t));
            let m =
              (d === 0 && h.v < k_ * 0.8 ? 9.5 : 3.2) *
              (1 + (h.pow - 170) * 0.002);
            ((h.v += sr(f - h.v, -2.4 * t, m * t)),
              (h.hp -=
                t *
                (0.0228 *
                  Math.pow(h.v / k_, 3) *
                  (1 - (h.sta - 200) * 0.0022) *
                  (h.boxedNow ? 0.8 : 1))),
              (h.hp = Math.max(0, h.hp)),
              (h.pos += (h.v * t) / this.courseScale),
              (h.hitT = Math.max(0, h.hitT - t)),
              h.pos >= gi &&
                ((h.finishT =
                  this.t - (h.pos - gi) / Math.max(1, h.v / this.courseScale)),
                (h.raced = {
                  pos: h.pos,
                  v: h.v,
                }),
                o.push(h)));
          }
          this.collide(t);
          for (let h of o.sort((u, d) => u.finishT - d.finishT))
            ((h.place = ++this.finished),
              this.emit("finish", {
                r: h,
                place: h.place,
              }),
              h.player && (this.playerDoneAt = this.t));
          let a = this.order,
            l = this.runners
              .slice()
              .sort(
                (h, u) => (h.place ?? 99) - (u.place ?? 99) || u.pos - h.pos,
              );
          for (let h = 0; h < 9; h++) {
            let u = l[h],
              d = u.rank;
            ((u.rank = h + 1),
              this.t > 2 &&
                u.rank < d &&
                (u.passed++,
                this.emit("pass", {
                  r: u,
                  by: d - u.rank,
                  rank: u.rank,
                })),
              this.t > 2 &&
                u.player &&
                u.rank > d &&
                this.emit("passed", {
                  r: u,
                  rank: u.rank,
                }));
          }
          this.order = l;
          let c = this.player;
          (this.log.startRank == null &&
            c.pos > 200 &&
            (this.log.startRank = c.rank),
            this.log.cornerRank == null &&
              c.pos > 800 &&
              (this.log.cornerRank = c.rank),
            this.log.spurtRank == null &&
              c.pos > 1e3 &&
              (this.log.spurtRank = c.rank),
            this.finished === 9 && (this.done = !0));
        }
        coast(t) {
          let e = this.runners
              .filter((o) => o.finishT != null)
              .sort((o, a) => o.place - a.place),
            n = e.includes(this.player) ? e.indexOf(this.player) : e.length - 1,
            s = (o) => {
              let a = o.place === 1 ? lc.canter : lc.walk;
              return a + (o.v - a) * Math.exp(-lc.rate * t);
            },
            r = (o, a, l) => a.v + (a.pos + l * lc.gap - o.pos) / lc.close;
          for (let o = n; o >= 0; o--) {
            let a = e[o];
            a.v =
              o === n ? s(a) : Math.max(s(a), Math.min(a.v, r(a, e[o + 1], 1)));
          }
          for (let o = n + 1; o < e.length; o++) {
            let a = e[o];
            a.v = Math.max(
              lc.creep,
              a.v - lc.brake * t,
              Math.min(s(a), r(a, e[o - 1], -1)),
            );
          }
          for (let o of e)
            ((o.pos += (o.v * t) / this.courseScale),
              (o.vx *= Math.exp(-6 * t)));
        }
        steer(t, e, n) {
          let s = null,
            r = 1e9;
          for (let a of this.runners) {
            if (a === t || a.finishT != null) continue;
            let l = a.pos - t.pos;
            l > 0 &&
              l < RD &&
              l < r &&
              Math.abs(a.x - t.x) < Wa &&
              a.v < e - 0.15 &&
              ((s = a), (r = l));
          }
          if (((t.ahead = s), (t.think -= n), t.think <= 0)) {
            t.think = 0.2 + this.R() * 0.2;
            let a = (l) =>
              Math.abs(l) <= Ur &&
              this.runners.every(
                (c) =>
                  c === t ||
                  Math.abs(c.x - l) > Wa * 0.92 ||
                  Math.abs(N_(c) - t.pos) * pn > uu * 1.3,
              );
            if (s) {
              let l = s.x + Wa * 1.12,
                c = s.x - Wa * 1.12,
                h = Math.abs(l - t.x) <= Math.abs(c - t.x) + 0.3 ? l : c,
                u = h === l ? c : l,
                d = a(h) ? h : a(u) ? u : null;
              d != null
                ? ((t.wantX = d), (t.boxedNow = !1))
                : (t.boxedNow = (s.pos - t.pos) * pn < uu * 1.5);
            } else {
              t.boxedNow = !1;
              let l = t.x + sr(t.line - t.x, -1.1, 1.1);
              (a(l) || Math.abs(t.line - t.x) < 0.3) && (t.wantX = l);
            }
          }
          let o = sr((t.wantX - t.x) * 5 - t.vx * 4, -n3, n3);
          ((t.vx = sr(t.vx + o * n, -e3, e3)),
            (t.x = sr(t.x + (t.vx + t.shove) * n, -Ur, Ur)),
            (t.shove *= Math.exp(-n * 5)));
        }
        collide(t) {
          let e = this.runners;
          for (let n = 0; n < 9; n++)
            for (let s = n + 1; s < 9; s++) {
              let r = e[n],
                o = e[s];
              if (
                r.finishT != null ||
                o.finishT != null ||
                !r.moved ||
                !o.moved
              )
                continue;
              let a = r.pos < o.pos ? r : o,
                l = a === r ? o : r,
                c = (l.pos - a.pos) * pn,
                h = l.x - a.x,
                u = Math.abs(h);
              if (c >= uu || u >= Wa) continue;
              let d = h === 0 ? (l.i > a.i ? 1 : -1) : Math.sign(h),
                f = a.burstT > 0 ? 4 : 1,
                p = l.burstT > 0 ? 4 : 1,
                m = p / (f + p);
              if (c < uu * 0.66 || a.burstT > 0) {
                let g = Math.min(Wa - u, AD * t);
                ((a.x = sr(a.x - d * g * m, -Ur, Ur)),
                  (l.x = sr(l.x + d * g * (1 - m), -Ur, Ur)),
                  this.contact(
                    a,
                    l,
                    d,
                    a.burstT > 0 || l.burstT > 0 ? 1 : 0.6,
                    "side",
                  ));
              } else
                (a.v > l.v && (a.v = l.v + (a.v - l.v) * 0.3),
                  (a.pos = Math.max(
                    Math.min(a.pos, l.pos - uu / pn),
                    a.pos - TD * t,
                  )),
                  this.contact(a, l, d, 0.45, "tail"));
            }
        }
        contact(t, e, n, s, r) {
          if (t.hitT > 0 || e.hitT > 0) return;
          ((t.hitT = e.hitT = 1),
            t.bumps++,
            e.bumps++,
            (t.lean = -n * s),
            (e.lean = n * s));
          let o = (l) => l.pow + (l.burstT > 0 ? 300 : 0),
            a = o(t) >= o(e);
          if (r === "side") {
            let l = 1.5 * s;
            ((t.shove -= n * l * (a ? 0.45 : 1)),
              (e.shove += n * l * (a ? 1 : 0.45)),
              (t.wantX = sr(t.x - n * Wa * 0.6, -Ur, Ur)),
              (e.wantX = sr(e.x + n * Wa * 0.6, -Ur, Ur)));
          }
          ((t.v -= (a ? 0.5 : 2.1) * s),
            (e.v -= (a ? 2.1 : 0.5) * s),
            this.emit("bump", {
              a: t,
              b: e,
              hard: s,
              kind: r,
            }));
        }
        get player() {
          return this.runners.find((t) => t.player);
        }
        finish(t = !1, e = 1 / 30) {
          let n = 0;
          for (; !this.done && n++ < 200 / e;)
            (this.step(e), t || (this.events.length = 0));
        }
        review() {
          let t = this.player,
            e = this.order[0],
            n = this.order[t.rank - 2],
            s = [],
            o =
              ((n ? t.finishT - n.finishT : this.order[1].finishT - t.finishT) *
                28) /
              1.1;
          t.rank === 1
            ? s.push(
                `Won by ${i3(o)} over No.${this.order[1].num} ${this.order[1].name}.`,
              )
            : s.push(`Lost to No.${n.num} ${n.name} by ${i3(o)}.`);
          let a = [];
          (t.gate > 0.24 &&
            a.push({
              w: t.gate * 4,
              s: `Slow out of the gate: ${t.gate.toFixed(2)}s behind the bell.`,
            }),
            t.blocked > 0.6 &&
              a.push({
                w: t.blocked,
                s: `Boxed in behind other runners for ${t.blocked.toFixed(1)}s.`,
              }),
            t.bumps > 5 &&
              a.push({
                w: t.bumps * 0.16,
                s: `Took ${t.bumps} bumps in the pack.`,
              }),
            t.hpOutAt != null &&
              a.push({
                w: 3,
                s: `Ran out of stamina ${Math.round((gi - t.hpOutAt) * this.courseScale)}m from the line.`,
              }),
            this.want &&
              this.cost > 0 &&
              t.rank > 1 &&
              I_(t.style, this.want) &&
              a.push({
                w: 1.2,
                s: `${t.style} cost ${t.name} ${this.cost}% here: this race suits ${this.want}.`,
              }),
            this.log.spurtRank != null &&
              t.rank > this.log.spurtRank &&
              a.push({
                w: 1.5,
                s: `Faded in the last 200m, from ${_s(this.log.spurtRank)} to ${_s(t.rank)}.`,
              }),
            this.log.spurtRank != null &&
              t.rank < this.log.spurtRank &&
              a.push({
                w: 1,
                s: `Gained ${this.log.spurtRank - t.rank} places in the last 200m.`,
              }),
            a.sort((l, c) => c.w - l.w));
          for (let l of a.slice(0, 2)) s.push(l.s);
          return (
            s.length === 1 &&
              s.push(
                t.rank === 1
                  ? "A clean run from gate to line."
                  : "A clean run. The winner was simply stronger today.",
              ),
            s
          );
        }
      }),
      (_s = (i) =>
        i + (i === 1 ? "st" : i === 2 ? "nd" : i === 3 ? "rd" : "th")));
  });
}
