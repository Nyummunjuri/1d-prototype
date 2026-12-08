// race/controller — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { At, P, Re } from "../vendor/three-runtime.js";
import { Cb, Rb, Xh } from "../scenes/alpaca/idle.js";
import { Ib, PE, kb } from "../scenes/alpaca/fatigue.js";
import { DE, Db, Jg, UE, dp } from "../scenes/alpaca/gait.js";
import { Bb, GE, Ob, zb } from "../scenes/alpaca/mood.js";
import { Hb, KE, XE, YE, jE, qE, tv } from "../scenes/alpaca/skills.js";
import {
  PT,
  ae,
  d_,
  dn,
  dt,
  f_,
  h_,
  su,
  tr,
  u_,
  vs,
  wp,
} from "../audio/engine.js";
import { Ev, ZT, bs, jT, nr } from "../data/equipment.js";
import {
  Gi,
  Go,
  RaceSimulation,
  _s,
  du,
  gi,
  hc,
  initRaceSimulation,
  kp,
  pn,
  uc,
} from "./simulation.js";
import { Cv, Up, ho } from "../scenes/race-track.js";
import { Pv } from "../ui/screens/race-hud.js";
var aH,
  d3,
  f3,
  mc,
  lH,
  Bp,
  zD,
  HD,
  gc,
  g3,
  GD,
  Ai,
  zp,
  VD,
  p3,
  xn,
  Iv,
  Wo,
  vc,
  $o,
  Hp,
  m3,
  xc,
  Gp,
  RaceController;
export {
  aH,
  d3,
  f3,
  mc,
  lH,
  Bp,
  zD,
  HD,
  gc,
  g3,
  GD,
  Ai,
  zp,
  VD,
  p3,
  xn,
  Iv,
  Wo,
  vc,
  $o,
  Hp,
  m3,
  xc,
  Gp,
  RaceController,
};
export function initialize() {
  dn();
  initRaceSimulation();
  aH = hc.find((i) => i.num === kp).name;
  d3 = 6;
  f3 = [
    [100, "Round the first bend they go!"],
    [420, "Down the back straight now!"],
    [640, "Into the far bend, and they are winding up!"],
    [815, "Here they come into the home straight!"],
  ];
  mc = {
    tight: "They are packed in tight!",
    strung: "The field is stringing out!",
    close: "Nothing in it up front!",
    great: "What a race this is!",
    crowd: "The crowd is on its feet!",
    early: "Plenty of running left in this one.",
  };
  lH = Object.fromEntries(hc.map((i) => [i.name, i.skill]));
  bs();
  Xh();
  kb();
  dp();
  Hb();
  zb();
  Bp = 28.2;
  zD = 30;
  HD = 0.8;
  gc = (i, t, e, n) => i + (t - i) * (1 - Math.exp(-e * n));
  g3 = (i) => Math.min(1, Math.max(0, i));
  GD = (i) => ((i = g3(i)), i * i * (3 - 2 * i));
  Ai = {
    prep: {
      ahead: 3.5,
      right: 0,
      up: 0.78,
      la: -15,
      lr: 0,
      ly: -0.68,
      fov: 30,
      drop: 0.8,
      sway: 0.03,
    },
    gate: {
      ahead: 7,
      right: 0.5,
      up: 1.7,
      la: 0,
      lr: 0,
      ly: 0.62,
      fov: 30,
      drop: 1.2,
    },
    run: {
      ahead: 5,
      right: -16,
      up: 7.6,
      la: 0,
      lr: 0,
      ly: 0.4,
      fov: 20,
      drop: 8,
    },
    close: {
      ahead: 2.6,
      right: -8.7,
      up: 4.6,
      la: 0,
      lr: 0,
      ly: 0.5,
      fov: 20,
      drop: 8,
    },
    photo: {
      fov: 16,
      drop: 0.6,
    },
    end: {
      ahead: 4.9,
      right: 1.1,
      up: 1,
      la: 0,
      lr: -1.15,
      ly: 0.72,
      fov: 30,
      drop: 0.8,
    },
  };
  zp = 19;
  VD = 0.62;
  p3 = 0.62;
  xn = {
    lat: 13,
    up: [2.5, 6.4],
    edge: 5.3,
    ly: 0.72,
    tail: 1.25,
    wide: 1.2,
    pad: 1.7,
    hMin: 2.35,
    fovLo: 4,
    fovHi: 30,
    hold: 16,
    lead: 1.1,
    leave: 3,
    dolly: 0.7,
    slow: 0.2,
    slowIn: [4, 1],
    slowOut: [0.9, 1.5],
    end: 3,
  };
  Iv = {
    y: 1.34,
    over: 0.12,
    lead: 0.42,
  };
  Wo = {
    along: 4.5,
    across: 2.4,
    turn: 4,
    aim: 1.6,
    out: 3.6,
    in: 1.4,
    shot: 1.7,
  };
  vc = {
    turn: 0.62,
    push: [0.2, 0.94],
    lean: 1.6,
    kick: 2.4,
    track: 9,
  };
  $o = {
    up: 25,
    side: 16,
    min: 15,
    max: 30,
    fov: 20,
    drop: 8,
  };
  Hp = {
    x: 1.62,
    yLo: -0.66,
    yHi: 0.42,
  };
  m3 = [1500, 1e3, 700, 450, 350, 280, 220, 180, 150];
  xc = {
    s: 15,
    turn: 1,
    panel: 620,
    me: 0.285,
    gate: 0.725,
    ahead: 3.5,
    ly: -0.68,
  };
  Gp = {
    s: 15,
    card: 1152,
    gate: 390,
    ahead: 5.2,
    ly: -1.5,
  };
  RaceController = class {
    constructor(t, e, n, s) {
      ((this.post = e),
        (this.exit = s),
        (this.banked = 0),
        (this.s = new Cv(t)),
        (this.ui = new Pv(n, {
          skip: () => this.skip(),
          x2: () => this.toggleX2(),
          stamp: () => {
            ((this.s.shake = 0.3), this.takePlace());
          },
        })),
        (this.LENS = $o),
        (this._f = new P()),
        (this._r = new P()),
        (this._u = new P()),
        (this._up = new P(0, 1, 0)),
        (this.state = "off"),
        (this.style = uc),
        (this.rate = 1),
        (this.ts = 1),
        (this.slowT = 0),
        (this.lines = 0),
        (this.tint = 0),
        (this.shot = {
          ...Ai.run,
        }),
        (this.want = Ai.run),
        (this.shotRate = 1.6),
        (this.fs = 0),
        (this.fsV = 0),
        (this.lat = 0),
        (this._v = new P()),
        (this._w = new P()),
        (this._fur = new At()));
    }
    get scene() {
      return this.s.scene;
    }
    get camera() {
      return this.s.camera;
    }
    async load() {
      (await this.s.load(),
        this.s.makeRunners(),
        this.ui.setTrack(this.s.track, gi * pn),
        await this.ui.warm());
    }
    setSize(t, e, n) {
      (this.s.setSize(t, e),
        (this.w = t),
        (this.h = e),
        (this.k = e / 852),
        (this.W = t / this.k),
        (this.s.fx.renderH = e * n),
        this.ui.layout(this.W));
    }
    focus(t) {
      ((this.post = t), this.applyFocus());
    }
    applyFocus() {
      let t = this.post.focus;
      ((t.band = 5),
        (t.nearRange = 4),
        (t.farRange = 14),
        (t.maxBlur = 8),
        (t.farMax = 0.55),
        (t.nearMax = 0.3));
    }
    cut(t) {
      ((this.shot = {
        ...Ai[t],
      }),
        (this.want = Ai[t]),
        (this.camSnap = !0),
        (this.tagAt = {}),
        (this.fsV =
          this.fsVel =
          this.latVel =
          this.swingVel =
          this.reachVel =
          this.aimSVel =
          this.closeK =
          this.closeKVel =
            0),
        (this.focus = null),
        (this.steer = !1));
    }
    blend(t, e = 1.4) {
      ((this.want = Ai[t]), (this.shotRate = e), (this.wantName = t));
    }
    slow(t, e) {
      ((this.ts = t), (this.slowT = e));
    }
    nose() {
      return (gi - this.sim.player.pos) * pn;
    }
    photoSlow() {
      let t = this.nose(),
        [e, n] = xn.slowIn,
        [s, r] = xn.slowOut,
        o = Re.smoothstep;
      return t > n
        ? xn.slow + (1 - xn.slow) * o(t, n, e)
        : xn.slow +
            (1 - xn.slow) * (this.state === "finish" ? o(this.t2, s, r) : 0);
    }
    get me() {
      return this.sim.player.name;
    }
    begin() {
      ((this.card = !1),
        (this.style = nr().style || this.style || uc),
        this.ready(),
        vs(null),
        tr(0.45, 0, 0.012),
        su(0),
        h_("bugle"),
        this.ui.showPrep(
          this.sim,
          this.style,
          (t) => {
            this.ui.prep.querySelector('.p-start')?.classList.remove('gone');
            ((this.starting = null),
              (this.style = t),
              (this.sim = new RaceSimulation(t, this.sim.seed)),
              this.rebind(),
              this.parade());
          },
          () => this.toGate(),
          () => this.leave(),
        ),
        this.applyFocus());
    }
    stand(t) {
      ((this.card = !0), Gi(t), this.ready(), this.applyFocus());
    }
    ready() {
      this.starting = null;
      // v2: every race with a known ground (Grass / Mud / Snow) shows it; the Mud Run was on snow.
      // Career / Headline screens set surfaceHint so the scenery behind them matches the selected course.
      const hint = this.surfaceHint, r = nr();
      this.s.setSurface?.(hint?.ground || (["Grass", "Mud", "Snow"].includes(r.ground) ? r.ground : "Snow"), hint ? hint.course : r.title || r.name);
      ((this.sim = new RaceSimulation(this.style)),
        this.rebind(),
        (this.state = "prep"),
        (this.t = 0),
        (this.rate = 1),
        (this.ts = 1),
        (this.slowT = 0),
        (this.lines = 0),
        (this.tint = 0),
        (this.spurtOn = !1),
        (this.heartT = 0),
        (this.nextCom = 0),
        (this.camSnap = !0),
        (this.said = {}),
        (this.courseAt = 0),
        (this.fightAt = 0),
        (this.photo = !1),
        (this.s.nearPost.visible = this.s.banner.visible = !0),
        (this.comLock = 0),
        (this.downAt = 0),
        (this.closeUntil = 0),
        (this.wantName = null),
        (this.reach = null),
        (this.swing = null),
        (this.aimS = 0),
        (this.fitted = null),
        (this.fade = null),
        (this.settle = !1),
        (this.bumpSay = 0),
        (this.railSaid = !1),
        this.ui.setX2(!1),
        this.ui.setHud(!1),
        this.ui.hideResult(),
        (this.ui.lastRank = 0),
        (this.ui.shown = null),
        (this.ui.comText = ""),
        (this.tagAt = {}),
        (this.post.flash.a = 0),
        this.parade(),
        Object.assign(Ai.prep, this.prepShot()),
        this.cut("prep"),
        this.ui.markMe(this.sim.player.num));
    }
    parade() {
      let t = this.sim,
        e = t.player,
        n = this.prepShot();
      for (let s of t.runners) ((s.x0 ??= s.x), (s.pos = 0), (s.x = s.x0));
      ((e.pos = n.s / pn),
        (e.x = n.lat),
        (e.pose = xc.turn),
        this.s.openGate(0),
        this.s.place(1, !0),
        (this.fs = n.s),
        (this.lat = e.x));
    }
    prepShot() {
      let t = 426 / Math.tan((Ai.prep.fov * Math.PI) / 360),
        e = (this.W || 1844) - xc.panel,
        n = this.card ? ((this.W || 1844) - Gp.card) / 2 : e * xc.me,
        s = this.card ? n + Gp.gate : e * xc.gate,
        r = du,
        o = this.card ? Gp.ahead : xc.ahead,
        a = r + ((s - n) * o) / t;
      return {
        ahead: o,
        lat: a,
        s: this.card ? Gp.s : Math.min(25, xc.s * (1224 / e) ** 1.3),
        right: r - a,
        lr: r - a + ((s - (this.W || 1844) / 2) / t) * (o - Ai.prep.la),
        ly: this.card ? Gp.ly : xc.ly,
      };
    }
    rebind() {
      this.s.bind(this.sim);
      for (let t of this.sim.runners) tv(t.a);
      for (let t of this.sim.runners)
        (Ib(t.a), (t.a.onPant = () => this.sigh(t, 0.5, 1.6, t.v * pn)));
      for (let t of this.sim.runners) Bb(t.a);
      for (let t of this.sim.runners)
        t.a.onStep = () => {
          (this.state === "run" || this.state === "finish") &&
            (this.kick(t, t.player ? 84 : 60),
            t.player && this.ts === 1 && dt.step(0.7));
        };
    }
    toGate(seed, prepared = false) {
      if (!prepared && nr().fixAsync) {
        if (this.starting) return;
        const request = this.starting = {sim:this.sim, style:this.style};
        nr().fixAsync(this.style).then(result => {
          if (this.starting !== request) return;
          this.starting = null;
          if (this.state !== "prep" || this.sim !== request.sim || this.style !== request.style) return;
          this.toGate(result, true);
        }).catch(error => {
          if (this.starting === request) {
            this.starting = null;
            if (this.state === "prep") this.ui.prep.querySelector('.p-start')?.classList.remove('gone');
          }
          console.error(error);
        });
        return;
      }
      (this.ui.hidePrep(),
        (this.state = "wipe"),
        (this.t = 0),
        (this.fixed = !1),
        (this.tick = 0),
        (this.slid = null),
        this.flashTo(() => {
          let t = prepared ? seed : nr().fix?.(this.style);
          if (t != null) {
            let e = nr(),
              n = e.style || uc;
            ((this.fixed = !0),
              (this.sim = new RaceSimulation(this.style, t)),
              this.rebind(),
              this.parade(),
              (this.sim.want = n),
              (this.sim.cost = e.win
                ? Math.max(0, e.win(n).pct - e.win(this.style).pct)
                : 0));
          }
          for (let e of this.sim.runners)
            ((e.pos = 0),
              (e.x = e.wantX = e.x0),
              (e.pose = null),
              DE(e.a, e.player),
              (e.a.onStamp = (n) => this.stamp(e, n)),
              (e.a.onPush = () => this.launch(e)),
              (e.a.onPlant = () => this.plant(e)),
              (e.a.onTrip = () => this.spill(e)));
          (this.s.place(1, !0),
            (this.fs = 0),
            (this.lat = this.sim.player.x),
            this.cut("gate"),
            (this.state = "gate"),
            (this.t = 0),
            (this.count = 0),
            u_(),
            vs(null),
            tr(0.12, 0, 0.01),
            this.ui.setHud(!0),
            this.ui.hud(this.sim),
            this.say("They are all in the gate."));
        }));
    }
    flashTo(t) {
      this.fade = {
        t: 0,
        fn: t,
        fired: !1,
      };
    }
    fixedStep(t, e) {
      if ((this.unslide(), t.done)) {
        t.coast(e);
        return;
      }
      for (this.tick += e; this.tick >= Go && !t.done;)
        (t.step(Go), (this.tick -= Go));
      if (t.done) {
        this.tick = 0;
        return;
      }
      this.slid = t.runners.map((n) => [n.pos, n.x]);
      for (let n of t.runners)
        ((n.pos += (n.v * this.tick) / t.courseScale),
          (n.x += n.vx * this.tick));
    }
    unslide() {
      this.slid &&
        (this.sim.runners.forEach((t, e) => {
          [t.pos, t.x] = this.slid[e];
        }),
        (this.slid = null));
    }
    go() {
      ((this.state = "run"),
        (this.t = 0),
        (this.gateT = 0),
        this.ui.bigText("GO!", "gold", 800),
        dt.bell(),
        dt.gate(),
        dt.crowdRoar(0.42),
        ae(40),
        this.post.flash.color.set(1, 1, 1),
        (this.post.flash.a = 0.3),
        (this.s.shake = 0.9),
        (this.s.fovKick = 7),
        this.say(
          nr().d3
            ? `And they are off! ${nr().title}`
            : nr().ground === "Snow" || !nr().ground ? "And they are off at Snow Peak!" : "And they are off!",
        ),
        (this.sayUntil = 2.4),
        (this.nextCom = 3.2),
        vs("race"),
        d_(1, 0),
        tr(0.4, 0.08, 0.05),
        this.blend("run", 0.9));
    }
    toggleX2() {
      ((this.rate = this.rate === 1 ? 2 : 1),
        this.ui.setX2(this.rate === 2),
        this.pace());
    }
    pace() {
      d_((this.rate === 2 ? 1.12 : 1) * (this.spurtOn ? 1.05 : 1));
    }
    skip() {
      (this.state !== "run" && this.state !== "finish") ||
        (wp(),
        this.unslide(),
        this.sim.finish(!1, this.fixed ? Go : void 0),
        (this.sim.events.length = 0),
        this.flashTo(() => this.toResult()),
        (this.state = "wipe"));
    }
    handle(t) {
      let e = this.ui,
        n = this.sim.player;
      switch (t.type) {
        case "skill":
          if (
            (qE(t.r.a, t.name, t.r.player),
            (t.r.a.onSkill = () => this.skillGo(t.r)),
            t.r.player)
          ) {
            if (
              (e.showSkill(t.name),
              this.line(`${this.me} fires ${t.name}!`, !0),
              dt.skill(),
              ae(30),
              !this.photo)
            ) {
              let s = t.r.a.skill.hold;
              (this.slow(0.34, s + 0.1),
                (this.tint = 1),
                (this.focus = {
                  k: this.closeK ?? 0,
                  from: {
                    ...this.shot,
                  },
                }));
            }
            (this.blend("close", 2.6), (this.closeUntil = this.t + 1.7));
          } else {
            dt.aiskill();
            let s = this.label(t.r);
            (s.on && e.aiTag(t.r.num, s.x, s.y, t.name + "!"),
              (this.nextCom = Math.max(this.nextCom, this.t + 0.6)),
              this.t > this.comLock &&
                this.line(`${t.r.name} fires ${t.name}!`));
          }
          break;
        case "pass":
          (this.lookAcross(t),
            t.r.player &&
              t.r.finishT == null &&
              (dt.pass(9 - t.rank),
              ae(10),
              t.rank === 1 && dt.crowdRoar(0.24),
              this.photo ||
                (e.popup(
                  t.rank === 1
                    ? "TOP SPOT!"
                    : `UP TO ${_s(t.rank).toUpperCase()}!`,
                ),
                (this.s.fovKick = 2.4),
                (this.lines = Math.max(this.lines, 0.6))),
              (this.comLock = this.t + 1.6),
              this.line(
                t.rank === 1
                  ? `${this.me} takes the lead!`
                  : `${this.me} moves up to ${_s(t.rank)}!`,
                t.rank === 1,
              ),
              this.burst(n, 10, 2.6, [1, 0.9, 0.4])));
          break;
        case "passed":
          if (
            this.t < 12 ||
            this.t < (this.downAt ?? 0) ||
            this.state !== "run"
          )
            break;
          ((this.downAt = this.t + 5),
            dt.passed(),
            this.photo ||
              e.popup(`DOWN TO ${_s(t.rank).toUpperCase()}`, "down"),
            (this.comLock = this.t + 1.2),
            this.line(`${this.me} slips back to ${_s(t.rank)}.`));
          break;
        case "slowstart":
          (Db(t.r.a, "stumble"),
            t.r.player &&
              (this.say(`${this.me} is away slowly!`),
              (this.comLock = this.t + 2)));
          break;
        case "spurt":
          ((this.spurtOn = !0),
            (this.downAt = Math.max(this.downAt, this.t + 2)),
            e.bigText("LAST SPURT!", "pink", 1100),
            dt.spurt(),
            dt.crowdRoar(0.3),
            vs("spurt"),
            ae(20),
            this.line("300 metres to go! Here comes the final push!", !0),
            (this.comLock = this.t + 2.4),
            this.pace(),
            (this.s.fovKick = 4),
            (this.lines = Math.max(this.lines, 1)));
          break;
        case "bump":
          this.bump(t);
          break;
        case "finish":
          (t.place === 1 &&
            !t.r.player &&
            (this.say(`${t.r.name} takes it!`), (this.comLock = this.t + 5)),
            t.r.player && this.playerFinish(t.place));
          break;
      }
    }
    lookAcross(t) {
      let e = t.r,
        n = this.sim.order[t.rank],
        s = e.a;
      if (!n || e.finishT != null || s.skill || s.fin) return;
      let r = this.s.camera.position,
        o = (c, h) =>
          (c - e.wpos.x) * Math.cos(e.heading) -
          (h - e.wpos.z) * Math.sin(e.heading),
        a = o(n.wpos.x, n.wpos.z),
        l = Math.abs(a) > 0.12 ? a : o(r.x, r.z);
      GE(s, l > 0 ? 1 : -1, e.player);
    }
    bump(t) {
      let e = t.a.wpos,
        n = t.b.wpos,
        s = t.a.player || t.b.player,
        r = t.a.player ? t.b : t.a,
        o = this._w.set((e.x + n.x) / 2, 0.7, (e.z + n.z) / 2),
        a = this.s.fx,
        l = s ? 34 : 16;
      for (let h = 0; h < l; h++) {
        let u = Math.random() * 6.283,
          d = 1 + Math.random() * 3.4,
          f = h % 3 === 0;
        a.spawn(
          o.x,
          o.y,
          o.z,
          Math.cos(u) * d + Math.sin(t.a.heading) * t.a.v * pn * 0.7,
          1 + Math.random() * 3,
          Math.sin(u) * d + Math.cos(t.a.heading) * t.a.v * pn * 0.7,
          0.05 + Math.random() * 0.1,
          0.3 + Math.random() * 0.3,
          1,
          f ? 0.86 : 1,
          f ? 0.4 : 1,
          1,
          5,
          1.4,
        );
      }
      (Ob(t.a.a, t.a.lean > 0 ? -1 : 1, t.hard),
        Ob(t.b.a, t.b.lean > 0 ? -1 : 1, t.hard),
        this.fluff(t.a, o, s ? 9 : 5),
        this.fluff(t.b, o, s ? 9 : 5));
      let c = this._v.copy(o);
      (c.project(this.s.camera),
        this.ui.hit(((c.x + 1) / 2) * this.W, ((1 - c.y) / 2) * 852, s),
        dt.bump(s ? 1 : 0.35),
        s &&
          (this.state === "run" &&
            !this.photo &&
            ((this.s.shake = Math.max(this.s.shake, 0.3 * t.hard + 0.1)),
            (this.s.fovKick = 0.9)),
          ae(14),
          this.t > this.bumpSay &&
            this.t > (this.comLock ?? 0) &&
            ((this.bumpSay = this.t + 5),
            this.line(
              t.kind === "tail"
                ? `${this.me} clips the heels of ${r.name}!`
                : `${this.me} and ${r.name} bump shoulders!`,
            ))));
    }
    chatter() {
      if (
        this.t < this.nextCom ||
        this.t < (this.comLock ?? 0) ||
        this.t < this.sayUntil ||
        f_()
      )
        return;
      this.nextCom = this.t + 3.4;
      let t = this.sim,
        e = t.player,
        n = t.order,
        s = n[0],
        r = s.pos - e.pos,
        o = gi - s.pos,
        a = [],
        l = f3[this.courseAt];
      if (l && s.pos >= l[0] && (this.courseAt++, s.pos < l[0] + 70)) {
        this.line(l[1]);
        return;
      }
      let c = t.runners.find(
          (m) =>
            !m.player &&
            m.finishT == null &&
            Math.abs(m.pos - e.pos) * pn < 1.5 &&
            Math.abs(m.x - e.x) < 1.3,
        ),
        h = o < 300,
        u = n[e.rank - 2];
      if (
        (this.railSaid ||
          ((this.railSaid = !0), a.push("They all break for the inside rail.")),
        e.boxedNow && a.push(`${this.me} has nowhere to go!`),
        c &&
          this.t > this.fightAt &&
          a.push(
            h
              ? `${this.me} and ${c.name}! ${this.me} and ${c.name}!`
              : `${this.me} and ${c.name}, locked together!`,
          ),
        e.rank === 1)
      ) {
        let m = Math.round((e.pos - n[1].pos) / 2.4);
        a.push(
          m < 1
            ? `${this.me} by a neck!`
            : m === 1
              ? `${this.me} by a length!`
              : m > d3
                ? `${this.me} pulls clear!`
                : `${this.me} by ${m} lengths!`,
        );
      } else
        h && e.rank <= 3 && e.x < u.x - 1
          ? a.push(
              `Here comes ${this.me}! Here comes ${this.me} down the outside!`,
            )
          : e.x < s.x - 1 && r < 6
            ? a.push(`${this.me} down the outside!`)
            : r < 6 && a.push(`${this.me} on the heels of ${s.name}!`);
      h
        ? a.push(`${s.name} still leads!`)
        : a.push(
            `${s.name} from ${n[1].name}.`,
            `${this.me} sits ${_s(e.rank)}.`,
          );
      let d = s.pos - n[n.length - 1].pos;
      (s.pos - n[2].pos < 14 && a.push(o < 500 ? mc.great : mc.close),
        d < 70 ? a.push(mc.tight) : d > 170 && a.push(mc.strung),
        a.push(o > 650 ? mc.early : mc.crowd));
      let p = a.find((m) => this.fresh(m));
      p &&
        (c &&
          p.includes(c.name) &&
          p.startsWith(`${this.me} and`) &&
          (this.fightAt = this.t + 9),
        this.line(p),
        p.includes(" from ") && (this.nextCom = this.t + 0.2));
    }
    fresh(t, e = 15) {
      return this.t >= (this.said[t] ?? -99) + e;
    }
    line(t, e = !1) {
      (e && !this.fresh(t, 6) && (e = !1),
        !(!e && (this.t < this.sayUntil || f_() || !this.fresh(t, 8))) &&
          ((this.sayUntil = this.t + 1.8), this.say(t, e)));
    }
    say(t, e = !0) {
      ((this.said[t] = this.t),
        this.ui.say(t),
        PT(t, e, this.rate === 2 ? 1.12 : 1));
    }
    playerFinish(t) {
      let e = this.sim.player;
      ((this.state = "finish"),
        (this.t2 = 0),
        this.photo
          ? ((this.post.flash.a = 0.12), dt.shutter(3))
          : (this.slow(0.2, 1.05),
            (this.post.flash.a = 0.4),
            (this.s.shake = 0.3)),
        this.post.flash.color.set(1, 1, 1),
        (this.lines = 0),
        (this.tint = 0),
        this.ui.bigText("FINISH!", this.photo ? "gold fin" : "gold", 1300),
        dt.finish(),
        ae(50));
      let n = nr().title.replace(/ (G\d|OP)$/, "");
      (this.say(
        t === 1
          ? `${this.me} wins it! ${this.me} wins the ${n}!`
          : `${this.me} finishes ${_s(t)}.`,
      ),
        (this.comLock = 1e9),
        vs(t === 1 ? "win" : null),
        dt.crowdRoar(0.5),
        h_("applause", 0.9),
        this.confetti(t <= 3 ? 90 : 30));
    }
    toResult() {
      this.unslide();
      let t = this.sim.player;
      ((this.state = "result"),
        (this.t = 0),
        (this.ts = 1),
        (this.slowT = 0),
        (this.lines = 0),
        (this.tint = 0),
        this.ui.setHud(!1),
        this.ui.big.classList.remove("go"),
        tr(0.25, 0.1, 0.01),
        su(0),
        (this.settle = !0),
        (this.photo = !1),
        (this.s.nearPost.visible = this.s.banner.visible = !0));
      let e = this.sim.order.filter((l) => !l.player);
      ((t.pos = gi + 40),
        (t.v = 0),
        (t.x = -2.2),
        (t.pose = VD),
        e.forEach((l, c) => {
          let h = (c >> 1) + 1,
            u = c % 2 ? 1 : -1;
          ((l.pos = t.pos - 14 - h * 9),
            (l.v = 0),
            (l.x = -2.2 + u * (0.5 + h * 0.3)));
        }),
        this.s.place(1, !0),
        (this.fs = t.pos * pn),
        (this.lat = t.x),
        this.cut("end"));
      let n = t.rank <= 3;
      for (let l of this.sim.runners)
        (Ib(l.a),
          Jg(l.a),
          tv(l.a),
          Bb(l.a),
          l.a.set({
            speed: 0,
            dash: 0,
            walk: 0,
          }),
          Object.assign(l.a.w, {
            run: 0,
            dash: 0,
            walk: 0,
          }));
      ((n ? dt.fanfare : dt.sad)(),
        vs("ranch"),
        t.rank <= 3 && this.confetti(120));
      let s = nr(),
        r = Ev(),
        o = t.rank === 1 ? ZT() : null,
        a = s.pay
          ? s.pay(t.rank)
          : Math.round((m3[t.rank - 1] * jT(s)) / m3[0] / 10) * 10;
      (s.settle
        ? (a = s.settle(t.rank, a))
        : this.settleOriginal
          ? (a = this.settleOriginal(s, t.rank, a))
          : ((this.banked += a), s.after?.(t.rank)),
        this.ui.showResult(
          this.sim,
          a,
          {
            cup: s,
            offered: r,
            won: o,
            way: this.way,
          },
          () => this.again(),
          () => this.leave(),
        ));
    }
    takePlace() {
      if (this.state !== "result") return;
      let t = this.sim.player,
        e = this.s,
        n = e.camera.position,
        s = t.a.root.rotation.y,
        r = n.x - t.wpos.x,
        o = n.z - t.wpos.z,
        a = Math.atan2(
          r * Math.cos(s) - o * Math.sin(s),
          r * Math.sin(s) + o * Math.cos(s),
        );
      if (
        (Rb(t.a, t.rank, {
          face: Math.max(-p3, Math.min(p3, a * 0.7)),
        }),
        t.rank !== 1)
      )
        return;
      ((t.a.onSpring = () => this.spring(t)),
        (t.a.onLand = () => {
          (this.stamp(t, 1), this.stamp(t, -1));
        }));
      let l = this._v.setFromMatrixColumn(e.camera.matrixWorld, 0),
        c = l.x,
        h = l.z;
      this.sim.order
        .filter((u) => !u.player)
        .forEach((u, d) => {
          let f =
            Math.cos(u.heading) * c - Math.sin(u.heading) * h < 0 ? -1 : 1;
          Rb(u.a, "watch", {
            yaw: f * (0.68 + (d % 3) * 0.12),
            delay: 0.12 + d * 0.07,
          });
        });
    }
    stamp(t, e) {
      let n = this.s.fx,
        s = t.wpos,
        r = t.heading,
        o = Math.sin(r),
        a = Math.cos(r),
        l = t.a.restRig.legs[e > 0 ? "FL" : "FR"],
        c = s.x + o * l.z + a * l.x,
        h = s.z + a * l.z - o * l.x;
      for (let u = 0; u < 9; u++) {
        let d = Math.random() * 6.283,
          f = 0.25 + Math.random() * 0.5;
        n.spawn(
          c,
          0.03,
          h,
          Math.cos(d) * f,
          0.5 + Math.random() * 0.8,
          Math.sin(d) * f,
          0.016 + Math.random() * 0.03,
          0.3 + Math.random() * 0.3,
          0.97,
          0.985,
          1,
          1,
          6,
          0.8,
        );
      }
    }
    launch(t) {
      let e = this.s.fx,
        n = t.wpos,
        s = t.heading,
        r = Math.sin(s),
        o = Math.cos(s);
      for (let a = 0; a < 54; a++) {
        let l = (Math.random() - 0.5) * 0.46,
          c = a % 3 === 0,
          h = 0.8 + Math.random() * 3.2,
          u = (Math.random() - 0.5) * (c ? 6 : 2.2),
          d = Math.random(),
          f = a % 6 === 5,
          p = n.x - r * 0.16 + o * l * (f ? 2.4 : 1),
          m = n.z - o * 0.16 - r * l * (f ? 2.4 : 1),
          g = 0.03 + Math.random() * 0.1;
        f
          ? e.spawn(
              p,
              g,
              m,
              -r * h * 0.5 + o * u * 0.5,
              0.5 + Math.random() * 1.1,
              -o * h * 0.5 - r * u * 0.5,
              0.17 + Math.random() * 0.16,
              0.6 + Math.random() * 0.45,
              1,
              1,
              1,
              0.85,
              1.3,
              1.3,
            )
          : e.spawn(
              p,
              g,
              m,
              -r * h + o * u,
              c ? 0.5 + Math.random() * 1.2 : 1.4 + Math.random() * 3.2,
              -o * h - r * u,
              0.02 + d * d * d * 0.07,
              0.4 + Math.random() * 0.5,
              0.97,
              0.985,
              1,
              1,
              7,
              0.6,
            );
      }
    }
    plant(t) {
      let e = this.s.fx,
        n = t.wpos,
        s = t.heading,
        r = Math.sin(s),
        o = Math.cos(s),
        a = n.x + r * 0.5,
        l = n.z + o * 0.5;
      for (let c = 0; c < 28; c++) {
        let h = Math.random() * 6.283,
          u = 0.1 + Math.random() * 0.3,
          d = 0.5 + Math.random() * 1.4,
          f = c % 4 === 3;
        e.spawn(
          a + Math.cos(h) * u,
          0.04,
          l + Math.sin(h) * u,
          Math.cos(h) * d + r * 1.2,
          0.8 + Math.random() * 1.5,
          Math.sin(h) * d + o * 1.2,
          f ? 0.13 + Math.random() * 0.13 : 0.02 + Math.random() * 0.05,
          0.4 + Math.random() * 0.4,
          0.97,
          0.985,
          1,
          f ? 0.8 : 1,
          f ? 1.2 : 7,
          f ? 1.4 : 0.6,
        );
      }
    }
    spill(t) {
      let e = this.s.fx,
        n = Cb(t.a, this._v),
        s = t.heading,
        r = Math.sin(s),
        o = Math.cos(s);
      for (let a = 0; a < 26; a++) {
        let l = (Math.random() - 0.5) * 2.4,
          c = 0.5 + Math.random() * 1.5,
          h = a % 5 === 4,
          u = Math.sin(l) * c,
          d = Math.cos(l) * c;
        e.spawn(
          n.x,
          0.04,
          n.z,
          r * d + o * u,
          0.8 + Math.random() * 1.6,
          o * d - r * u,
          h ? 0.07 + Math.random() * 0.08 : 0.014 + Math.random() * 0.03,
          0.3 + Math.random() * 0.4,
          0.97,
          0.985,
          1,
          h ? 0.24 : 1,
          h ? 1.2 : 7,
          h ? 1.4 : 0.6,
        );
      }
    }
    spring(t) {
      let e = this.s.fx,
        n = t.wpos;
      for (let s = 0; s < 34; s++) {
        let r = Math.random() * 6.283,
          o = 0.12 + Math.random() * 0.26,
          a = 0.5 + Math.random() * 1.1,
          l = s % 5 === 4;
        e.spawn(
          n.x + Math.cos(r) * o,
          0.03 + Math.random() * 0.06,
          n.z + Math.sin(r) * o,
          Math.cos(r) * a,
          0.9 + Math.random() * (l ? 0.6 : 2),
          Math.sin(r) * a,
          l ? 0.07 + Math.random() * 0.06 : 0.014 + Math.random() * 0.03,
          0.35 + Math.random() * 0.45,
          0.97,
          0.985,
          1,
          l ? 0.22 : 1,
          l ? 1.2 : 7,
          l ? 1.4 : 0.6,
        );
      }
    }
    skillGo(t) {
      if ((this.spring(t), !t.player)) {
        this.burst(t, 26, 3.4, jE(t.a));
        return;
      }
      (this.burst(t, 40, 3.8, [1, 0.86, 0.3]),
        !this.photo &&
          ((this.ts = 1),
          (this.slowT = 0),
          (this.s.shake = 0.5),
          (this.lines = 1.4),
          (this.s.fovKick = vc.kick),
          this.post.flash.color.set(0.6, 0.8, 1),
          (this.post.flash.a = 0.1)));
    }
    fluff(t, e, n) {
      let s = this.s.fx,
        r = t.a.coat.fur,
        o = t.heading,
        a = Math.sin(o),
        l = Math.cos(o),
        c = t.v * pn * 0.72;
      this._fur.set(r);
      let h = () => (Math.random() - 0.5) * 0.3;
      for (let u = 0; u < n; u++) {
        let d = Math.random() * 6.283,
          f = 0.6 + Math.random() * 1.8;
        s.spawn(
          e.x + h(),
          0.55 + Math.random() * 0.5,
          e.z + h(),
          a * c + Math.cos(d) * f,
          0.5 + Math.random() * 1.7,
          l * c + Math.sin(d) * f,
          0.13 + Math.random() * 0.17,
          0.5 + Math.random() * 0.45,
          this._fur.r,
          this._fur.g,
          this._fur.b,
          1,
          1.4,
          1.5,
        );
      }
    }
    sigh(t, e, n = 1, s = 0) {
      let r = this.s.fx,
        o = Cb(t.a, this._v),
        a = t.a.root.rotation.y,
        l = Math.sin(a),
        c = Math.cos(a),
        h = s + 0.25 + Math.random() * 0.5,
        u = (Math.random() - 0.5) * 0.5,
        d = () => (Math.random() - 0.5) * 0.04;
      r.spawn(
        o.x + d(),
        o.y + d(),
        o.z + d(),
        l * h + c * u,
        -0.22 + Math.random() * 0.2,
        c * h - l * u,
        (0.05 + Math.random() * 0.06) * n,
        0.8 + Math.random() * 0.8,
        1,
        1,
        1,
        e,
        -0.1,
        1.6,
      );
    }
    again() {
      (wp(),
        this.flashTo(() => {
          this.begin();
        }));
    }
    leave() {
      this.starting = null;
      (wp(), u_(), vs("ranch"), tr(0, 0, 0), su(0));
      let t = this.banked;
      ((this.banked = 0), (this.way = null), this.exit(t));
    }
    burst(t, e, n, s = [1, 1, 1]) {
      let r = this.s.fx,
        o = t.wpos;
      for (let a = 0; a < e; a++) {
        let l = Math.random() * 6.283,
          c = n * (0.4 + Math.random());
        r.spawn(
          o.x,
          0.1 + Math.random() * 0.3,
          o.z,
          Math.cos(l) * c,
          1.2 + Math.random() * n,
          Math.sin(l) * c,
          0.05 + Math.random() * 0.09,
          0.5 + Math.random() * 0.6,
          s[0],
          s[1],
          s[2],
          1,
        );
      }
    }
    kick(t, e) {
      let n = this.s.fx,
        s = t.wpos,
        r = t.heading,
        o = Math.sin(r),
        a = Math.cos(r),
        l = t.v * pn,
        c = Math.max(0.4, t.v / Bp);
      for (let h = 0; h < e; h++) {
        let u =
            s.x + (Math.random() - 0.5) * 0.7 - o * (Math.random() - 0.2) * 0.8,
          d =
            s.z + (Math.random() - 0.5) * 0.7 - a * (Math.random() - 0.2) * 0.8,
          f = l * (0.48 + Math.random() * 0.4),
          p = (Math.random() - 0.5) * 2.2,
          m = Math.random();
        h % 6 === 5
          ? n.spawn(
              u,
              0.08 + Math.random() * 0.12,
              d,
              o * f * 0.86,
              0.3 + Math.random() * 0.6,
              a * f * 0.86,
              0.1 + Math.random() * 0.1,
              0.34 + Math.random() * 0.3,
              1,
              1,
              1,
              0.16,
              1.2,
              1.2,
            )
          : n.spawn(
              u,
              0.03 + Math.random() * 0.1,
              d,
              o * f + a * p,
              0.5 + Math.random() * 2.4 * c,
              a * f - o * p,
              0.012 + m * m * m * 0.04,
              0.3 + Math.random() * 0.5,
              0.97,
              0.985,
              1,
              1,
              7,
              0.6,
            );
      }
    }
    confetti(t) {
      let e = this.s.fx,
        n = this.sim.player.wpos,
        s = [
          [1, 0.35, 0.6],
          [1, 0.82, 0.2],
          [0.35, 0.7, 1],
          [0.45, 0.9, 0.45],
          [0.75, 0.5, 1],
        ];
      for (let r = 0; r < t; r++) {
        let o = Math.random() * 6.283,
          a = 1 + Math.random() * 5,
          l = s[r % 5];
        e.spawn(
          n.x + Math.cos(o),
          2 + Math.random() * 2,
          n.z + Math.sin(o),
          Math.cos(o) * a,
          3 + Math.random() * 5,
          Math.sin(o) * a,
          0.07 + Math.random() * 0.06,
          1.6 + Math.random() * 1.2,
          l[0],
          l[1],
          l[2],
          1,
          3.2,
          0.7,
        );
      }
    }
    flakes(t) {
      let e = this.s.fx,
        n = this.s.camera.position,
        s = this._w;
      this.s.camera.getWorldDirection(s);
      let r = (t * 150) | 0 || 1;
      for (let o = 0; o < r; o++) {
        let a = 6 + Math.random() * 20;
        e.spawn(
          n.x + s.x * a + (Math.random() - 0.5) * 14,
          0.4 + Math.random() * 6,
          n.z + s.z * a + (Math.random() - 0.5) * 14,
          -1 + Math.random() * 2,
          -1.1,
          -1 + Math.random() * 2,
          0.022 + Math.random() * 0.03,
          2.2,
          1,
          1,
          1,
          0.8,
          0,
          0,
        );
      }
    }
    screen(t, e, n = 0) {
      let s = this._v.copy(t.wpos);
      ((s.y = e),
        (s.x += Math.sin(t.heading) * n),
        (s.z += Math.cos(t.heading) * n),
        s.project(this.s.camera));
      let r = Math.max(Math.abs(s.x), Math.abs(s.y));
      return {
        x: ((s.x + 1) / 2) * this.W,
        y: ((1 - s.y) / 2) * 852,
        on: r < 1 && s.z < 1,
        edge: r,
        front: s.z < 1,
      };
    }
    label(t) {
      let e = this.screen(
          t,
          Math.max(Iv.y, (t.a.gearTop ?? 0) + Iv.over),
          Iv.lead,
        ),
        n = (this.tagAt[t.num] ??= {
          x: e.x,
          y: e.y,
        }),
        s = e.front && e.edge < (n.on ? 1.06 : 0.98);
      return (s && ((n.x = e.x), (n.y = e.y)), (n.on = s), n);
    }
    fit(t, e, n) {
      let s = this.s,
        r = s.cam,
        o = this._f.subVectors(r.look, r.pos).normalize(),
        a = this._r.crossVectors(o, this._up).normalize(),
        l = this._u.crossVectors(a, o),
        c = Math.tan((r.fov * Math.PI) / 360),
        h = c * s.camera.aspect,
        u = 9,
        d = -9,
        f = 9,
        p = -9;
      for (let x of t)
        for (let b of [0.1, 1.6]) {
          let y = this._w.set(x.wpos.x, b, x.wpos.z).sub(r.pos),
            w = y.dot(o),
            S = y.dot(a) / (w * h),
            E = y.dot(l) / (w * c);
          ((u = Math.min(u, S)),
            (d = Math.max(d, S)),
            (f = Math.min(f, E)),
            (p = Math.max(p, E)));
        }
      let m = Re.clamp(
        r.pos.distanceTo(r.look) *
          Math.max((d - u) / Hp.x, (p - f) / (Hp.yHi - Hp.yLo)) *
          1.02,
        $o.min,
        $o.max,
      );
      if ((ho(this, "reach", m, m > this.reach ? Wo.out : Wo.in, e), !n))
        return;
      ho(
        this,
        "aimS",
        Re.clamp(this.aimS - ((u + d) / 2) * this.reach * h, -14, 14),
        Wo.aim,
        e,
      );
      let g = (Hp.yLo + Hp.yHi) / 2,
        v = (this.reach * c) / Math.sin(($o.up * Math.PI) / 180);
      ho(
        this,
        "lat",
        Re.clamp(this.lat + ((f + p) / 2 - g) * v, -1, 6),
        Wo.across,
        e,
      );
    }
    camera_(t) {
      let e = this.sim,
        n = e.player,
        s = this.s,
        r = t * (this.frameTs ?? this.ts) * this.rate,
        o = Math.max(t, r);
      this.focus &&
        (!n.a.skill || n.a.skill.went || this.photo) &&
        (this.focus = null);
      let a = this.focus,
        l = a ? n.a.skill.t / n.a.skill.hold : 0,
        c = a ? (vc.track * Math.sqrt(this.rate)) / n.a.skill.hold : 0;
      this.pushK = a
        ? 2 - 2 * 0.5 ** GD((l - vc.push[0]) / (vc.push[1] - vc.push[0]))
        : 0;
      let h;
      if (
        ((this.fitted = null), this.state === "run" || this.state === "finish")
      ) {
        let A = e.order.filter(($) => $.finishT == null),
          T = A.length ? A : e.order,
          N = T[0].s,
          C = T[T.length - 1].s;
        N - C > zp &&
          (N - n.s < zp * 0.72 || (N = n.s + zp * 0.72), (C = N - zp));
        let I = this.wantName === "run" || !this.wantName,
          L = T.map(($) => $.x),
          k = Math.min(...L),
          B = Math.max(...L);
        a
          ? ((this.closeK =
              a.k + (1 - a.k) * (1 - (1 - g3(l / vc.turn)) ** 2.2)),
            (this.closeKVel = 0))
          : ho(this, "closeK", I ? 0 : 1, this.shotRate * Wo.shot, t);
        let H = this.closeK,
          q = T.filter(($) => $.s >= C - 0.01 && $.s <= N + 0.01),
          z = q.length ? q : [n];
        ((h = ((N + C) / 2 + this.aimS) * (1 - H) + n.s * H),
          (this.fsV = gc(
            this.fsV,
            (z.reduce(($, K) => $ + K.v, 0) / z.length) * pn,
            3,
            r,
          )),
          (this.fs += this.fsV * r),
          ho(this, "fs", h, c || Wo.along, o),
          (this.fitted = H < 0.05 ? q : null),
          (this.steer =
            !!this.fitted &&
            (this.steer || Math.abs(this.shot.up - this.want.up) < 0.6)),
          this.steer ||
            ho(
              this,
              "lat",
              n.x * H + ((k + B) / 2) * (1 - H),
              c || Wo.across,
              o,
            ));
        let G = ($o.up * Math.PI) / 180,
          O = ($o.side * Math.PI) / 180;
        ((this.reach ??= $o.min + 3),
          (Ai.run.ahead = this.reach * Math.cos(G) * Math.sin(O)),
          (Ai.run.right = -this.reach * Math.cos(G) * Math.cos(O)),
          (Ai.run.up = this.reach * Math.sin(G) + Ai.run.ly),
          (Ai.run.fov = $o.fov),
          (Ai.run.drop = $o.drop));
      } else if (this.state === "gate")
        ((this.fs = 0), (this.lat = gc(this.lat, n.x, 2, t)));
      else {
        if (this.state === "prep") {
          let A = this.prepShot();
          (Object.assign(Ai.prep, A), (n.x = A.lat), (n.pos = A.s / pn));
        }
        ((this.fs = n.pos * pn), (this.lat = n.x));
      }
      let u = this.shot,
        d = this.want,
        f = this.camSnap ? 1e3 : this.shotRate * Wo.shot;
      for (let A of ["ahead", "right", "up", "la", "lr", "ly", "fov", "drop"])
        if (((u[A] ??= 0), a)) {
          let T = a.from[A] ?? 0;
          ((u[A] = T + ((d[A] ?? 0) - T) * this.pushK), (u[A + "Vel"] = 0));
        } else ho(u, A, d[A] ?? 0, f, t);
      if (
        ((this.camSnap = !1),
        this.state === "prep" ||
        this.state === "result" ||
        this.state === "gate"
          ? (u.drift = (u.drift || 0) + t * 0.1)
          : (u.drift = 0),
        this.photo)
      ) {
        let A = this.nose(),
          T = (this.panK =
            this.panK == null
              ? Math.max(A, -xn.hold)
              : gc(this.panK, Math.max(A, -xn.hold), 12, t)),
          N = Re.smoothstep(-T, 0, xn.leave),
          C = Math.min(0, T - xn.tail),
          I = Math.max(0, T) + (T + xn.lead) * N,
          L = (C + I) / 2,
          k = Re.clamp((n.x + xn.edge) / (2 * xn.edge), 0, 1);
        ((this.panUp =
          this.panUp == null || this.camSnapPhoto
            ? k
            : gc(this.panUp, k, 3, t)),
          (this.camSnapPhoto = !1));
        let B = s.track.at(Up - Math.min(0, T) * xn.dolly, -xn.lat, this._v);
        s.cam.pos.set(B.x, xn.up[0] + (xn.up[1] - xn.up[0]) * this.panUp, B.z);
        let H = s.track.at(Up - L, n.x, this._w);
        s.cam.look.set(H.x, xn.ly, H.z);
        let q = s.cam.pos.distanceTo(s.cam.look),
          z = Math.max(
            xn.hMin,
            ((I - C) * xn.wide + xn.pad * 2) / s.camera.aspect,
          );
        ((s.cam.fov = Re.clamp(
          (2 * Math.atan(z / 2 / q) * 180) / Math.PI,
          xn.fovLo,
          xn.fovHi,
        )),
          (s.cam.drop = u.drop));
        let G = this.post.focus;
        ((G.dist = s.cam.pos.distanceTo(
          this._w.set(n.wpos.x, xn.ly, n.wpos.z),
        )),
          (G.band = 4));
        return;
      }
      let p = s.track.heading(this.fs);
      (this.state === "run" || this.state === "finish") && this.swing != null
        ? ho(this, "swing", p, Wo.turn, o)
        : (this.swing = p);
      let g = this.swing,
        v = Math.cos(g),
        x = Math.sin(g),
        b = s.track.at(this.fs, this.lat, this._v),
        y = b.x,
        w = b.z,
        S = u.ahead + (this.state === "gate" ? -this.t * 0.5 : 0),
        E = u.right + Math.sin(u.drift * 3) * (d.sway ?? 0.4);
      (s.cam.pos.set(y + x * S - v * E, u.up, w + v * S + x * E),
        s.cam.look.set(y + x * u.la - v * u.lr, u.ly, w + v * u.la + x * u.lr),
        (s.cam.fov = u.fov),
        (s.cam.drop = u.drop),
        this.fitted && this.fit(this.fitted, r, this.steer));
      let _ = this.post.focus;
      if (this.state === "run" || this.state === "finish") {
        let A = 1e9,
          T = 0;
        for (let N of e.runners) {
          let C = s.cam.pos.distanceTo(this._w.set(N.wpos.x, u.ly, N.wpos.z));
          ((A = Math.min(A, C)), (T = Math.max(T, C)));
        }
        ((_.dist = (A + T) / 2 + 1), (_.band = Math.max(5, (T - A) / 2 + 2.6)));
      } else if (this.state === "prep" || this.state === "wipe") {
        let A = Ai.prep.s + Ai.prep.ahead;
        ((_.dist = A / 2), (_.band = A / 2 - 1.75));
      } else
        ((_.dist =
          s.cam.pos.distanceTo(this._w.set(n.wpos.x, u.ly, n.wpos.z)) - 0.2),
          (_.band = 5));
    }
    update(t) {
      let e = this.sim,
        n = this.s,
        s = this.ui;
      if (!e) return;
      if (this.fade) {
        let l = this.fade;
        ((l.t += t),
          this.post.flash.color.set(1, 1, 1),
          (this.post.flash.a = Math.max(
            this.post.flash.a,
            Math.min(1, l.t / 0.14),
          )),
          l.t >= 0.15 &&
            !l.fired &&
            ((l.fired = !0),
            l.fn(),
            (this.post.flash.a = 1),
            (this.fade = null)));
      }
      (this.slowT > 0 && ((this.slowT -= t), this.slowT <= 0 && (this.ts = 1)),
        this.photo &&
          (this.state === "run" || this.state === "finish") &&
          (this.ts = this.photoSlow()));
      let r = (this.frameTs = this.ts),
        o = t * r;
      if (
        ((this.post.flash.a = Math.max(0, this.post.flash.a - t * 2.6)),
        this.state === "gate")
      ) {
        ((this.t += t), (n.shake = Math.max(n.shake, this.count ? 0.03 : 0)));
        let l = [0.5, 1.2, 1.9];
        if (this.count < 3 && this.t >= l[this.count]) {
          let c = 3 - this.count;
          this.count++;
          for (let h of e.runners) UE(h.a, this.count);
          (s.bigText(String(c), "count", 640),
            dt.tick(1),
            ae(10),
            (n.shake = 0.18),
            (n.fovKick = -1.6),
            c === 1 && s.say("Silence on the mountain..."));
        }
        this.t >= 2.6 && (this.go(), e.step(0));
      } else if (this.state === "run" || this.state === "finish") {
        let l = o * this.rate;
        if (((this.t += l), this.fixed)) this.fixedStep(e, l);
        else if (e.done) e.coast(l);
        else {
          let u = Math.ceil(l / 0.03333333333333333);
          for (let d = 0; d < u; d++) e.step(l / u);
        }
        for (let u of e.events) this.handle(u);
        if (((e.events.length = 0), this.state === "run")) {
          this.chatter();
          let u = gi - e.player.pos,
            d = this.t < this.closeUntil ? "close" : "run";
          (d !== this.wantName && !this.photo && this.blend(d, 1.3),
            u < 26 &&
              !this.photo &&
              ((this.photo = !0),
              dt.shutter(5),
              this.cut("photo"),
              (this.panK = null),
              (this.camSnapPhoto = !0),
              s.top.classList.add("off"),
              (n.nearPost.visible = n.banner.visible = !1),
              (this.lines = 0),
              this.post.flash.color.set(1, 1, 1),
              (this.post.flash.a = 0.15)),
            e.spurt &&
              ((this.heartT -= l),
              this.heartT <= 0 && ((this.heartT = 0.62), dt.heart()),
              this.photo || (this.lines = Math.max(this.lines, 0.42))));
        }
        (this.state === "finish" &&
          ((this.t2 += t * this.rate),
          this.t2 > (this.photo ? xn.end : 2.3) &&
            (e.done || (this.unslide(), e.finish(!1, this.fixed ? Go : void 0)),
            (e.events.length = 0),
            this.flashTo(() => this.toResult()),
            (this.state = "wipe"))),
          s.hud(e));
        let c = e.player.v / Bp,
          h = this.state === "finish";
        (tr(
          h ? 0.3 : 0.4,
          h ? 0.85 : this.spurtOn ? 0.55 : 0.1,
          0.03 + 0.05 * Math.min(1.2, c) * r,
          this.spurtOn ? 1900 : 1400,
        ),
          su(
            0.6 * Math.min(1.2, c),
            Math.max(0.45, Math.min(1.3, c * r * (this.rate === 2 ? 1.12 : 1))),
          ),
          (this.gateT += t * 3),
          n.openGate(Math.min(1, this.gateT * 2.4)));
      } else this.state === "result" && (this.t += t);
      for (let l of e.runners) {
        let c = l.a;
        if (this.state === "run" || this.state === "finish") {
          l.moved && Db(c, "burst");
          let h = l.moved && l.pos < zD ? Math.max(HD, l.v / Bp) : l.v / Bp,
            u = PE(c, (gi - l.pos) * pn, h, l.place, l.player || l.rank <= 3);
          c.set({
            speed: u ? u.speed : Math.min(1.25, h * 1.02),
            dash: l.burstT > 0 ? 1 : u ? u.dash : 0,
            walk: u ? u.walk : 0,
          });
        }
        ((this.state === "prep" || this.state === "gate") &&
          c.set({
            speed: 0,
            dash: 0,
            walk: 0,
          }),
          c.skill &&
            XE(
              l,
              n.fx,
              t * (this.rate > 1 ? Math.sqrt(this.rate) : 1),
              l.v * pn,
            ),
          c.update(o * (this.rate > 1 ? Math.sqrt(this.rate) : 1)),
          (this.state === "run" || this.state === "finish") &&
            l.v > 4 &&
            this.kick(l, 12));
      }
      (n.place(o, !1),
        (n.groundU.uBlur.value = gc(
          n.groundU.uBlur.value,
          this.state === "run" || this.state === "finish"
            ? 1.1 + (e.player.v / Bp) * 1.2 * r
            : 0,
          6,
          t,
        )),
        this.state !== "off" && this.flakes(t),
        (this.lines = gc(this.lines, 0, 1.4, t)),
        (this.tint = gc(this.tint, 0, 1.1, t)),
        this.camera_(t),
        n.update(o, t));
      let a = YE(e.player.a);
      if (
        (KE(e.player.a) && !this.photo && (n.fovKick = -vc.lean * this.pushK),
        (n.ring.material.uniforms.uGlow.value = a.glow),
        (n.ring.material.uniforms.uFade.value = a.fade),
        this.state === "run" || this.state === "finish")
      ) {
        ((n.ring.visible = !0),
          n.ring.position.set(e.player.wpos.x, 0.03, e.player.wpos.z),
          n.ring.scale.setScalar(a.size));
        for (let l of e.runners) {
          let c = this.label(l);
          (s.tag(l.num, c.x, c.y, c.on),
            s.aiFollow(l.num, c.x, c.y),
            l === e.player &&
              s.follow(c.x, c.y, 1, this.screen(l, 0, Iv.lead).y - c.y));
        }
        (s.minimap(e),
          s.speedLines(this.lines),
          s.setTint("rgba(70,150,255,.75)", Math.min(1, this.tint)));
      } else
        ((n.ring.visible = this.state === "prep"),
          n.ring.visible &&
            (n.ring.position.set(e.player.wpos.x, 0.03, e.player.wpos.z),
            n.ring.scale.setScalar(0.65)),
          this.state === "gate" && s.minimap(e),
          s.follow(-200, -200, 1),
          s.hideTags(),
          s.speedLines(0),
          s.setTint("rgba(70,150,255,.75)", 0));
    }
  };
}
