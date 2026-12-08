// ui/screens/race-hud — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { statRowHTML, capsOf } from "../stat-cell.js";
import { boundState } from "../../data/balance-v2.js";
import { ae, dn, dt } from "../../audio/engine.js";
import { Ev, bs, co, nr } from "../../data/equipment.js";
import { Av, _s, initRaceSimulation, uc } from "../../race/simulation.js";
import { fc, rr } from "../../platform/image-loading.js";
var h3,
  courseIcon,
  FD,
  u3,
  he,
  or,
  Xa,
  O_,
  c3,
  Vo,
  z_,
  DD,
  B_,
  pc,
  mu,
  Op,
  UD,
  OD,
  Lv,
  Pv,
  BD;
export {
  h3,
  FD,
  u3,
  he,
  or,
  Xa,
  O_,
  c3,
  Vo,
  z_,
  DD,
  B_,
  pc,
  mu,
  Op,
  UD,
  OD,
  Lv,
  Pv,
  BD,
};
export function initialize() {
  initRaceSimulation();
  initRaceSimulation();
  dn();
  fc();
  bs();
  h3 = "./img/ui/";
  FD = ["style-front", "style-pace", "style-late", "style-end", "coin"];
  u3 = new Map();
  he = (i, t, e) => {
    let n = document.createElement(i);
    return (t && (n.className = t), e != null && (n.innerHTML = e), n);
  };
  or = (i, t, e, n, s) => (
    (i.style.left = t + "px"),
    (i.style.top = e + "px"),
    n != null && (i.style.width = n + "px"),
    s != null && (i.style.height = s + "px"),
    i
  );
  // course icon for the race name pill: by course name, else by ground
  courseIcon = (l) => {
    const t = `${l?.title || ""} ${l?.name || ""}`;
    if (/Debut/.test(t)) return "course-debut";
    if (/Snow Peak/.test(t)) return "course-snow-peak";
    if (/Meadow/.test(t)) return "course-meadow-mile";
    if (/Mud/.test(t)) return "course-mud-run";
    return { Snow: "course-snow-peak", Mud: "course-mud-run", Grass: "course-meadow-mile" }[l?.ground] || "course-snow-peak";
  };
  Xa = (i, t = "") => {
    let e = he("img", t);
    return (
      (e.src = u3.get(i)?.src ?? h3 + i + ".webp"),
      (e.draggable = !1),
      e
    );
  };
  O_ = (i) => {
    let t = he("img");
    return ((t.src = i), (t.draggable = !1), t);
  };
  c3 = (i, t = "") => {
    let e = he("img", t);
    return ((e.src = `./img/gear/${i}.webp`), (e.draggable = !1), e);
  };
  Vo = (i, t) => {
    (i.classList.remove(t), i.offsetWidth, i.classList.add(t));
  };
  z_ = {
    1: ["#fff", "#2c2c35"],
    2: ["#3b3b46", "#fff"],
    3: ["#ee3f3b", "#fff"],
    4: ["#2f8ee8", "#fff"],
    5: ["#ffcb2e", "#fff"],
    6: ["#3fbb4c", "#fff"],
    7: ["#f8922a", "#fff"],
    8: ["#a26be6", "#fff"],
    9: ["#f25fa8", "#fff"],
  };
  DD = 58;
  B_ = 352;
  pc = 540;
  mu = 380;
  Op = (i) => `<svg viewBox="0 0 24 24"><path d="${i}"/></svg>`;
  UD = [
    [
      "Speed",
      Op(
        "M3 17h16c1.500 0 2-1 2-2 0-1.300-1-2-2.500-2.300L13 11.500 9.500 5.500 6.500 7l1 3-2.500 1L3.500 8.500 2 9.500z",
      ),
    ],
    [
      "Stamina",
      Op(
        "M12 21C5 15.500 2.500 12 2.500 8.500 2.500 5.700 4.700 3.500 7.300 3.500c1.900 0 3.700 1.100 4.700 2.900 1-1.800 2.800-2.900 4.700-2.900 2.600 0 4.800 2.200 4.800 5 0 3.500-2.500 7-9.500 12.500z",
      ),
    ],
    [
      "Power",
      Op("M4 19c0-5 1-8 3-11l-1-3 4-2 3 3-2 3c3-1 7 0 8 3 1 4-2 7-7 7z"),
    ],
    [
      "Guts",
      Op(
        "M12 2c1 4 6 6 6 12 0 4-3 7-6 7s-6-3-6-7c0-3 2-5 3-7 0 2 1 3 2 3 1-2 0-5 1-8z",
      ),
    ],
    [
      "Wit",
      Op(
        "M12 5 1 10l11 5 9-4.100V16h2v-6zM6 14v3.500c0 1.500 3 3 6 3s6-1.500 6-3V14l-6 2.700z",
      ),
    ],
  ];
  OD =
    '<svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.8l-6.3 3.4 1.3-7.1L1.8 9.2l7.1-.9z"/></svg>';
  Lv = (i, t) => {
    let e = he("div", "chip" + (t ? " big" : ""), String(i));
    return ((e.style.background = z_[i][0]), (e.style.color = z_[i][1]), e);
  };
  Pv = class {
    constructor(t, e) {
      ((this.root = t), (this.on = e), t.classList.add("race-ui"));
      let n = (h, u = t) => (u.appendChild(h), h);
      ((this.lines = n(he("canvas", "r-lines"))),
        (this.lines.width = 960),
        (this.lines.height = 426),
        (this.lg = this.lines.getContext("2d")),
        (this.tint = n(he("div", "r-tint"))));
      let s = (this.top = n(he("div", "r-top"))),
        r = (this.mid = n(he("div", "r-mid"), s));
      (n(or(he("div", "r-fin", "FINISH"), -296, -6), r),
        n(or(he("div", "r-sta", "START"), 186, -6), r),
        n(or(he("div", "r-bar"), -176, 14, B_, 20), r),
        n(or(he("i", "r-tick"), -60, 16, 3, 16), r),
        n(or(he("i", "r-tick"), 58, 16, 3, 16), r),
        (this.seg = n(or(he("div", "r-seg"), 0, 18, 100, 12), r)),
        (this.chips = {}));
      for (let h = 1; h <= 9; h++) {
        let u = n(Lv(h), r);
        (h === 4 && u.classList.add("me"),
          (this.chips[h] = u),
          (u.style.top = "56px"));
      }
      n(or(he("div", "r-info"), 22, 18, 592, 56), s).append(
        (this.mtEl = or(Xa("course-snow-peak", "r-mt"), 12, -5, 84)),
        (this.itEl = or(he("div", "r-it", ""), 104, 11)),
        (this.rankEl = or(he("div", "r-rank", "4th"), 482, 7, 102, 42)),
      );
      let a = (this.mapBox = n(
        or(he("div", "r-map"), 0, 14, pc / 2, mu / 2),
        s,
      ));
      ((this.mapC = n(he("canvas"), a)),
        (this.mapC.width = pc),
        (this.mapC.height = mu),
        (this.mapG = this.mapC.getContext("2d")));
      let l = (this.bottom = n(he("div", "r-bottom")));
      ((this.com = n(
        he("div", "r-com", "<b>Commentary:</b> <span></span>"),
        l,
      )),
        (this.comT = this.com.querySelector("span")),
        n(Xa("skip-btn", "r-skip tap"), l).addEventListener("click", () => {
          (dt.click(), e.skip());
        }),
        (this.x2 = n(he("div", "r-x2 tap", "x2"), l)),
        this.x2.addEventListener("click", () => {
          (dt.click(), e.x2());
        }),
        (this.marker = n(Xa("marker", "r-marker"))),
        (this.skill = n(he("div", "r-skill"))),
        this.skill.append(Xa("skill-icon"), he("span")),
        (this.ai = [0, 1, 2].map(() => n(he("div", "r-ai")))),
        (this.aiI = 0),
        (this.tags = {}));
      for (let h = 1; h <= 9; h++) {
        let u = n(Lv(h));
        (u.classList.add("r-tag"), (this.tags[h] = u));
      }
      ((this.hits = [0, 1, 2, 3].map(() => n(Xa("impact", "r-hit")))),
        (this.hitI = 0),
        (this.big = n(he("div", "r-big"))),
        (this.pop = n(he("div", "r-pop"))),
        (this.prep = n(he("div", "r-prep"))),
        (this.result = n(he("div", "r-result"))),
        this.setHud(!1));
    }
    setHud(t) {
      if (
        (this.top.classList.toggle("off", !t),
        this.bottom.classList.toggle("off", !t),
        (this.marker.style.display = t ? "" : "none"),
        (this.mapBox.style.display = t ? "" : "none"),
        !t)
      ) {
        (this.hideTags(), clearTimeout(this._b));
        for (let e of [this.skill, this.big, this.pop, ...this.ai])
          e.classList.remove("go");
        this.tint.style.opacity = 0;
      }
    }
    setX2(t) {
      this.x2.classList.toggle("on", t);
    }
    layout(t) {
      let e = Math.min(1, t / 1700),
        n = t / e;
      ((this.W = t),
        (this.H = 852),
        (this.root.style.height = "852px"),
        this.root.style.setProperty("--hud", e),
        (this.top.style.width = n + "px"),
        (this.bottom.style.width = n - 56 + "px"),
        (this.mid.style.left = Math.max(n / 2, 918) + "px"),
        this.prep.style.setProperty(
          "--chips",
          Math.round(640 + Math.max(0, t - 1363) * 0.13) + "px",
        ),
        (this.mapBox.style.left = n - pc / 2 - 18 + "px"));
    }
    say(t) {
      this.comText !== t &&
        ((this.comText = t), (this.comT.textContent = t), Vo(this.com, "hit"));
    }
    steady(t) {
      let e = (this.shown ??= t.order.slice());
      for (let n = 0; n < 8; n++)
        for (let s = 0; s < 8 - n; s++) {
          let r = e[s],
            o = e[s + 1];
          (r.place || o.place
            ? o.place && (!r.place || o.place < r.place)
            : o.pos - r.pos > 0.6) && ((e[s] = o), (e[s + 1] = r));
        }
      return e;
    }
    hud(t) {
      let n = this.steady(t);
      n.forEach((c, h) => {
        let u = this.chips[c.num],
          d = DD * (h - 4);
        u._x !== d && ((u._x = d), (u.style.left = d - 25 + "px"));
      });
      let s = Math.min(1, n[0].pos / 1200),
        r = Math.min(1, n[8].pos / 1200),
        o = 174 - B_ * s,
        a = 174 - B_ * r;
      ((this.seg.style.left = o + "px"),
        (this.seg.style.width = Math.max(30, a - o) + "px"));
      let l = n.indexOf(t.player) + 1;
      l !== this.lastRank &&
        ((this.lastRank = l),
        (this.rankEl.textContent = _s(l)),
        Vo(this.rankEl, "punch"),
        Vo(this.chips[t.player.num], "punch"));
    }
    tag(t, e, n, s) {
      let r = this.tags[t];
      (r._on !== s && ((r._on = s), (r.style.opacity = s ? 1 : 0)),
        (r.style.transform = `translate(${e - 19}px, ${n - 19}px)`));
    }
    hideTags() {
      for (let t = 1; t <= 9; t++) {
        let e = this.tags[t];
        e._on !== !1 && ((e._on = !1), (e.style.opacity = 0));
      }
    }
    hit(t, e, n) {
      let s = this.hits[this.hitI++ % 4];
      ((s.style.left = t + "px"),
        (s.style.top = e + "px"),
        (s.style.width = (n ? 150 : 86) + "px"),
        Vo(s, "go"));
    }
    setTrack(t, e) {
      let n = [];
      for (let w = 0; w <= 300; w++) {
        let S = t.at((e * w) / 300, 0);
        n.push([-S.x, -S.z]);
      }
      let o = n.map((w) => w[0]),
        a = n.map((w) => w[1]),
        l = Math.min(...o),
        c = Math.max(...o),
        h = Math.min(...a),
        u = Math.max(...a),
        d = Math.min((pc - 88) / (c - l), (mu - 88) / (u - h)),
        f = pc / 2 - ((l + c) / 2) * d,
        p = mu / 2 - ((h + u) / 2) * d;
      ((this.mapP = n.map((w) => [w[0] * d + f, w[1] * d + p])),
        (this.len = e));
      let m = (this.mapBg = document.createElement("canvas"));
      ((m.width = pc), (m.height = mu));
      let g = m.getContext("2d"),
        v = () => {
          (g.beginPath(),
            this.mapP.forEach((w, S) => {
              S ? g.lineTo(w[0], w[1]) : g.moveTo(w[0], w[1]);
            }));
        };
      ((g.lineCap = g.lineJoin = "round"),
        v(),
        (g.strokeStyle = "rgba(32,52,120,.5)"),
        (g.lineWidth = 38),
        g.stroke(),
        v(),
        (g.strokeStyle = "#f4f8ff"),
        (g.lineWidth = 28),
        g.stroke());
      let x = this.mapP[300],
        b = this.mapP[296],
        y = Math.atan2(x[1] - b[1], x[0] - b[0]);
      (g.save(), g.translate(x[0], x[1]), g.rotate(y));
      for (let w = -3; w < 3; w++)
        for (let S = 0; S < 2; S++)
          ((g.fillStyle = (w + S) & 1 ? "#fff" : "#1b2a5a"),
            g.fillRect((S - 1) * 8, w * 8, 8, 8));
      g.restore();
    }
    minimap(t) {
      let e = this.mapG,
        n = this.mapP,
        s = n.length - 1,
        r = t.order,
        o = 30;
      (e.clearRect(0, 0, pc, mu), e.drawImage(this.mapBg, 0, 0));
      let a = r.map((f) => Math.min(1, f.pos / 1200) * s),
        l = a.reduce((f, p) => f + p, 0) / 9,
        c = o / this.mapStep_(),
        h = a.slice();
      for (let f = 1; f < 9; f++) h[f] = Math.min(h[f], h[f - 1] - c);
      let u = Math.max(
          0,
          Math.min(l - h.reduce((f, p) => f + p, 0) / 9, s - h[0]),
        ),
        d = (f) => {
          let p = r[f],
            m = Math.max(0, Math.min(s - 0.001, h[f] + u)),
            g = m | 0,
            v = m - g,
            x = n[g][0] + (n[g + 1][0] - n[g][0]) * v,
            b = n[g][1] + (n[g + 1][1] - n[g][1]) * v,
            y = p.player ? 22 : 17,
            w = z_[p.num];
          (p.player &&
            (e.beginPath(),
            e.arc(x, b, y + 5, 0, 6.283),
            (e.fillStyle = "#ffc62e"),
            e.fill()),
            e.beginPath(),
            e.arc(x, b, y, 0, 6.283),
            (e.fillStyle = w[0]),
            e.fill(),
            (e.lineWidth = 3),
            (e.strokeStyle = p.num === 1 ? "#b8c2da" : "#fff"),
            e.stroke(),
            (e.fillStyle = w[1]),
            (e.font = (p.player ? 30 : 24) + "px Lilita"),
            (e.textAlign = "center"),
            (e.textBaseline = "middle"),
            e.fillText(p.num, x, b + 1));
        };
      for (let f = 8; f >= 0; f--) r[f].player || d(f);
      d(r.indexOf(t.player));
    }
    mapStep_() {
      return (this._ms ??= Math.hypot(
        this.mapP[1][0] - this.mapP[0][0],
        this.mapP[1][1] - this.mapP[0][1],
      ));
    }
    follow(t, e, n, s = 0) {
      let r = this.marker.style;
      ((r.transform = `translate(${t - 31}px, ${e - 94}px) scale(${n})`),
        (this.skill.style.transform = `translate(${Math.max(20, Math.min(t - 150, this.W - 350))}px, ${Math.max(140, Math.min(e + Math.max(226, s * 1.14), this.H - 170))}px)`));
    }
    aiTag(t, e, n, s) {
      let r = this.ai[this.aiI++ % 3];
      ((r.textContent = s), (r._n = t), this.aiPut(r, e, n), Vo(r, "go"));
    }
    aiFollow(t, e, n) {
      for (let s of this.ai) s._n === t && this.aiPut(s, e, n);
    }
    aiPut(t, e, n) {
      t.style.translate = `${Math.max(10, Math.min(e - 100, this.W - 280))}px ${n - 34}px`;
    }
    showSkill(t) {
      ((this.skill.querySelector("span").textContent = t + "!"),
        Vo(this.skill, "go"));
    }
    bigText(t, e = "", n = 900) {
      let s = this.big;
      ((s.textContent = t),
        (s.className = "r-big " + e),
        s.offsetWidth,
        s.classList.add("go"),
        clearTimeout(this._b),
        (this._b = setTimeout(() => s.classList.remove("go"), n)));
    }
    popup(t, e = "") {
      let n = this.pop;
      ((n.textContent = t),
        (n.className = "r-pop " + e),
        n.offsetWidth,
        n.classList.add("go"));
    }
    setTint(t, e) {
      ((this.tint.style.background = `radial-gradient(ellipse at center, transparent 42%, ${t} 110%)`),
        (this.tint.style.opacity = e));
    }
    speedLines(t) {
      let e = this.lg,
        n = 960,
        s = 426;
      if (t < 0.02) {
        this._lines && (e.clearRect(0, 0, n, s), (this._lines = !1));
        return;
      }
      ((this._lines = !0), e.clearRect(0, 0, n, s));
      let r = Math.round(46 * t);
      e.lineCap = "round";
      for (let o = 0; o < r; o++) {
        let a = 40 + Math.random() * 330,
          l = Math.random() * n,
          c = 60 + Math.random() * 230;
        ((e.strokeStyle = `rgba(255,255,255,${(0.1 + Math.random() * 0.35) * t})`),
          (e.lineWidth = 0.6 + Math.random() * 1.8),
          e.beginPath(),
          e.moveTo(l, a),
          e.lineTo(l + c, a - c * 0.1),
          e.stroke());
      }
    }
    warm() {
      for (let t of co) rr(`./img/gear/${t.prize}.webp`);
      return Promise.all(
        FD.map(async (t) => {
          let e = await rr(h3 + t + ".webp");
          e && u3.set(t, e);
        }),
      );
    }
    markMe(t) {
      for (let e in this.chips) this.chips[e].classList.toggle("me", +e === t);
    }
    showPrep(t, e, n, s, r) {
      let o = this.prep;
      ((o.innerHTML = ""), (o.className = "r-prep on"));
      let a = he("div", "p-head"),
        l = nr(),
        c = Ev(),
        h = l.d3 ? `${l.ground} · ${l.m}m` : l === co[0] ? "1200m" : "";
      ((this.itEl.innerHTML = `${l.title}&ensp;${h}`),
        this.mtEl && (this.mtEl.src = h3 + courseIcon(l) + ".webp"),
        a.append(
          Xa(courseIcon(l), "p-mt"),
          he("div", "p-t", `${l.title}&ensp;&ensp;${h}`),
        ));
      let u = he("div", "p-field");
      t.runners.forEach((S, E) => {
        let _ = Lv(S.num);
        (S.player && _.classList.add("me"),
          or(_, E * 72, 0),
          (_.style.animationDelay = E * 40 + "ms"),
          u.appendChild(_));
      });
      let d = l.style || uc,
        f = l.win,
        p = he("div", "p-row"),
        m = {};
      for (let S of Object.keys(Av)) {
        let E = he(
          "div",
          "p-style tap",
          `<b>${S}</b><span>${Av[S].note}</span>`,
        );
        (E.appendChild(Xa("style-" + S.toLowerCase(), "p-art")),
          S === d && E.appendChild(he("div", "p-star", OD)));
        let _ = f ? f(d).pct - f(S).pct : 0;
        (_ > 0 && E.appendChild(he("div", "p-off", `-${_}%`)),
          E.addEventListener("click", () => {
            (dt.pick(), ae(8));
            for (let A of Object.values(m)) A.classList.remove("on");
            (E.classList.add("on"), Vo(E, "bump"), n(S), v(S, !0));
          }),
          p.appendChild(E),
          (m[S] = E));
      }
      m[e].classList.add("on");
      let g = f ? he("div", "p-win") : null,
        v = (S, E) => {
          if (!g) return;
          let _ = f(S);
          g.innerHTML = `<small>${_.label}</small><b>${_.pct}%</b>`;
          let A = O_("./img/feature/club-cup.webp");
          ((A.className = "p-win-cup"),
            g.prepend(A),
            g.classList.toggle("off", S !== d && _.pct < f(d).pct),
            E && Vo(g, "bump"));
        };
      v(e);
      let x = he("div", "p-stats sc-row"),
        b = t.player;
      {
        // shared stat cell (stat-cell.js): grade from % of cap, bar to cap, pink need line for the race's key stats
        const al = boundState()?.herd?.find((a) => a.name === b.name);
        x.innerHTML = statRowHTML(b.st, al ? capsOf(al) : [500, 500, 500, 500, 500], { cellCls: "p-stat", needs: l.need || l.keys || [] });
      }
      let y = he("div", "p-back tap", "Back"),
        w = he("div", "p-start tap", "START");
      if (
        (y.addEventListener("click", () => {
          (dt.click(), r());
        }),
        w.addEventListener("click", () => {
          (w.classList.add("gone"), dt.whoosh(), ae(16), s());
        }),
        o.append(a, u, p, x, y, w),
        c)
      ) {
        let S = he("div", "p-prize");
        (S.append(
          c3(c.id),
          he("div", "", `<small>1st wins</small><b>${c.name}</b>`),
        ),
          o.append(S));
      } else if (l.note?.()) {
        let S = l.note(),
          E = he("div", "p-prize");
        (E.append(
          O_(S.img),
          he("div", "", `<small>${S.small}</small><b>${S.big}</b>`),
        ),
          o.append(E));
      }
      g && o.append(g);
    }
    hidePrep() {
      (this.prep.classList.add("out"),
        setTimeout(() => {
          this.prep.className = "r-prep";
        }, 320));
    }
    showResult(t, e, { cup: n, offered: s, won: r, way: o }, a, l) {
      let c = this.result;
      ((c.innerHTML = ""), (c.className = "r-result on"));
      let h = t.player,
        u = h.rank === 1,
        d = he("div", "x-stamp " + (h.rank <= 3 ? "gold" : "blue"), _s(h.rank)),
        f = he("div", "x-panel");
      // 8 Dec 2026 result card (prep-screen language): course icon + title + mode line
      const slug = String(n.title || "").toLowerCase().replace(/ cup$/, "").replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
      const CAREER_ICON = { debut: 1, "snow-peak": 1, "meadow-mile": 1, "mud-run": 1 };
      const icon = n.headline ? `./img/headline/${slug}.webp` : CAREER_ICON[slug] ? `./img/ui/course-${slug}.webp` : "";
      const modeLine = n.headline
        ? `Headline Cup${h.rank <= 3 ? ` · <b>${["Gold", "Silver", "Bronze"][h.rank - 1]} medal!</b>` : ""}`
        : `Career Cup${h.rank <= 3 ? " · <b>Top 3!</b>" : ""}`;
      f.append(
        he(
          "div",
          "x-cup x-hd",
          `${icon ? `<img class="${n.headline ? "pic" : ""}" src="${icon}" alt="">` : ""}<div><span>${n.title} Result</span><small>${modeLine}</small></div>`,
        ),
      );
      let p = t.order.slice(0, 3);
      h.rank > 3 && p.push(h);
      let m = t.order[0].finishT;
      for (let w of p) {
        let S = he("div", "x-row" + (w.player ? " me" : "")),
          E =
            w.place === 1
              ? BD(w.finishT)
              : "+" + (w.finishT - m).toFixed(2) + "s";
        // places 1-3: the course's medal on the Headline Cup, gold / silver / bronze cups elsewhere
        const pi = he("i", "x-p", _s(w.place));
        if (w.place <= 3)
          pi.innerHTML = n.headline
            ? `<img src="./img/medals/${slug}-${w.place}.webp" alt="">`
            : `<img class="cup p${w.place}" src="./img/feature/club-cup.webp" alt="">`;
        (S.append(
          pi,
          Lv(w.num),
          he("b", "", w.name),
          he("em", "", E),
        ),
          f.appendChild(S));
      }
      let g = he(
        "div",
        "x-rev",
        `<b>${u ? "How you won" : "Where it was lost"}</b>`,
      );
      for (let w of t.review()) g.appendChild(he("p", "", w));
      f.appendChild(g);
      let v = he("div", "x-gain"),
        x = he("span", "", "+0");
      const coinChip = he("div", "x-chip");
      coinChip.append(Xa("coin"), he("div", "", "<b>Prize</b>"));
      coinChip.lastChild.append(x);
      if(this.rewardAd&&e>0){const ad=he('button','x-double','AD · Prize ×2');ad.onclick=()=>this.rewardAd();coinChip.append(ad);}
      if ((v.append(coinChip), s)) {
        let w = he("div", "x-hat" + (r ? " got" : ""));
        (w.append(
          c3(s.id),
          he(
            "div",
            "",
            `<small>${r ? "New head gear!" : "Win 1st for"}</small><b>${s.name}</b>`,
          ),
        ),
          v.classList.add("split"),
          v.append(w));
      } else if (n.note?.(h.rank)) {
        let w = n.note(h.rank),
          S = he("div", "x-hat" + (w.got ? " got" : ""));
        (S.append(
          O_(w.img),
          he("div", "", `<small>${w.small}</small><b>${w.big}</b>`),
        ),
          v.classList.add("split"),
          v.append(S));
      }
      f.appendChild(v);
      // buttons where Back / ENTER sit on the prep screens: Again (white), DONE (green)
      let b = he("div", "p-back tap x-again", "Again"),
        y = he("div", "p-start tap x-done", "DONE");
      (b.addEventListener("click", () => {
        (dt.click(), a());
      }),
        y.addEventListener("click", () => {
          (dt.click(), l());
        }),
        c.append(d, f, y),
        n.once || c.append(b),
        setTimeout(() => {
          (dt.stamp(), ae(26), d.classList.add("hit"), this.on.stamp?.());
        }, 200),
        setTimeout(() => f.classList.add("in"), 620),
        setTimeout(() => {
          let w = 0,
            S = 24,
            E = () => {
              (w++,
                (x.textContent =
                  "+" + Math.round((e * w) / S).toLocaleString("en-US")),
                dt.coin(w),
                w < S ? setTimeout(E, 34) : Vo(v, "bump"));
            };
          E();
        }, 1250));
    }
    hideResult() {
      ((this.result.className = "r-result"), (this.result.innerHTML = ""));
    }
  };
  BD = (i) => `${Math.floor(i / 60)}:${(i % 60).toFixed(2).padStart(5, "0")}`;
}
