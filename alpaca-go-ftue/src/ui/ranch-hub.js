// ui/ranch-hub — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import { Ie, P, Ra, Re, Ue, yt } from "../vendor/three-runtime.js";
import { ae, dn, dt } from "../audio/engine.js";
import { An, Dt, M, Qt, vn } from "./components.js";
var sA, rA, Eu, Sc, oM, sx, rx;
function oA(i) {
  let { ranch: t, st: e, B: n, home: s } = i,
    r = Object.keys(n),
    o = (O) => !!n[O].locked && !e.built[O],
    a = ["stable", "pond", "field2", "field3"],
    l = {
      value: a.map((O) => {
        let $ = n[O];
        return new Ie(
          $.x,
          $.z,
          $.r ?? $.a / 2 + 0.25,
          $.r ? -1 : $.b / 2 + 0.25,
        );
      }),
    },
    c = {
      value: a.map(() => 1),
    },
    h = {
      value: a.map(() => 0),
    },
    u = `
    uniform vec4 uLK[4]; uniform float uLV[4]; uniform float uLB[4];
    float lkIn(vec4 r, vec2 p){ vec2 d = p - r.xy; if (r.w < 0.0) return 1.0 - smoothstep(r.z - 0.15, r.z + 0.15, length(d));
      vec2 q = abs(vec2(d.x - d.y, d.x + d.y) / (1.4142 * 0.88)); return (1.0 - smoothstep(r.z - 0.1, r.z + 0.1, q.x)) * (1.0 - smoothstep(r.w - 0.1, r.w + 0.1, q.y)); }
  `;
  (t.scene.traverse((O) => {
    let $ = O.material;
    !$?.uniforms?.uTint ||
      !$.uniforms.uCol ||
      (($.uniforms.uLK = l),
      ($.uniforms.uLV = c),
      ($.uniforms.uLB = h),
      ($.vertexShader =
        u +
        $.vertexShader.replace(
          "vec4(position, 1.0)",
          "vec4(position + vec3(0.0, position.y * (lkIn(uLK[0], position.xz) * uLB[0] + lkIn(uLK[1], position.xz) * uLB[1] + lkIn(uLK[2], position.xz) * uLB[2] + lkIn(uLK[3], position.xz) * uLB[3]), 0.0), 1.0)",
        )),
      ($.fragmentShader =
        u +
        $.fragmentShader.replace(
          "gl_FragColor = vec4(invGrade(c) * l, 1.0);",
          `
      float kk = max(max(lkIn(uLK[0], vW.xz) * uLV[0], lkIn(uLK[1], vW.xz) * uLV[1]), max(lkIn(uLK[2], vW.xz) * uLV[2], lkIn(uLK[3], vW.xz) * uLV[3]));
      float gg = dot(c, vec3(0.3, 0.59, 0.11));
      c = mix(c, vec3(gg * 0.8 + 0.12, gg * 0.82 + 0.13, gg * 0.86 + 0.16), kk * 0.92);
      gl_FragColor = vec4(invGrade(c) * l, 1.0);`,
        )),
      ($.needsUpdate = !0));
  }),
    t.scene.traverse((O) => {
      let $ = O.material;
      $?.uniforms?.tSoil &&
        (($.uniforms.uLK = l),
        ($.uniforms.uLV = c),
        ($.uniforms.uLB = h),
        ($.fragmentShader =
          u +
          $.fragmentShader.replace(
            "gl_FragColor = vec4(invGrade(c) * lmDec",
            `
      float kk = max(max(lkIn(uLK[0], vW.xz) * uLV[0], lkIn(uLK[1], vW.xz) * uLV[1]), max(lkIn(uLK[2], vW.xz) * uLV[2], lkIn(uLK[3], vW.xz) * uLV[3]));
      float gg = dot(c, vec3(0.3, 0.59, 0.11));
      c = mix(c, vec3(gg * 0.8 + 0.12, gg * 0.82 + 0.13, gg * 0.86 + 0.16), kk * 0.88);
      gl_FragColor = vec4(invGrade(c) * lmDec`,
          )),
        ($.needsUpdate = !0));
    }));
  let d = new Ra(),
    f = new yt();
  t.spotAt = (O, $) => {
    (f.set((O / t.W) * 2 - 1, 1 - ($ / t.H) * 2), d.setFromCamera(f, t.camera));
    let { origin: K, direction: it } = d.ray;
    for (let et = 0; et < 140; et += 0.15) {
      let st = K.x + it.x * et,
        W = K.y + it.y * et,
        Y = K.z + it.z * et;
      if (W < 0) break;
      for (let j of r) {
        let Mt = n[j];
        if (W > Mt.h) continue;
        let _t = st - Mt.x,
          Pt = Y - Mt.z;
        if (
          Mt.r
            ? Math.hypot(_t, Pt) < Mt.r
            : Math.abs((_t - Pt) / sA / rA) < Mt.a / 2 &&
              Math.abs((_t + Pt) / sA / rA) < Mt.b / 2
        )
          return {
            to: j,
          };
      }
    }
    return null;
  };
  let p = M("div", "hub-tags");
  (s.root.append(p), An(s.root, e));
  let m = {};
  for (let O of r) {
    let $ = M("div", "hub-tag"),
      K = Qt(M("div", "hub-bub"), () => G.tap(O));
    ($.append(K),
      p.append($),
      (m[O] = {
        t: $,
        b: K,
        key: null,
        x: n[O].pin?.[0] ?? n[O].x,
        y: n[O].pin?.[1] ?? n[O].h + 0.25,
        z: n[O].pin?.[2] ?? n[O].z,
      }),
      ($.style.display = "none"));
  }
  let g = {
    t: M("div", "hub-tag"),
    b: M("div", "hub-bub hub-note"),
    id: null,
    until: 0,
  };
  (g.t.append(g.b), (g.t.style.display = "none"), p.append(g.t));
  let v = (O) =>
      (!n[O].need || e.ranchLvl >= n[O].need) && e.coins >= n[O].cost,
    x = (O) => (i.fields.F[O] ? i.fields.ripe(O) : 0),
    b = (O) => {
      if (o(O)) {
        let K = v(O);
        return {
          key: "lock" + K,
          cls: "lock" + (K ? " nudge" : ""),
          draw: (it) => it.append(Dt("padlock")),
        };
      }
      if (O === "barn" && e.herd.length > 1)
        return {
          key: "heart",
          cls: "heart nudge",
          draw: (K) => K.append(Dt("heart")),
        };
      let $ = x(O);
      return $
        ? {
            key: "ripe" + $,
            cls: "ripe nudge",
            draw: (K) => K.append(Dt("carrot-1"), M("b", "", $)),
          }
        : O === "ring" && e.training
          ? e.training.start + e.training.ms - Date.now() <= 0
            ? {
                key: "trained",
                cls: "done nudge",
                draw: (it) => it.append(Dt("check")),
              }
            : {
                key: "training",
                cls: "clock",
                draw: (it) => it.append(M("i"), M("b")),
              }
          : null;
    },
    y = () => {
      for (let O of r) {
        let $ = m[O],
          K = b(O),
          it = K?.key ?? null;
        if (it !== $.key) {
          let et =
            !$.key ||
            $.key.replace(/\d+$/, "") !== (it ?? "").replace(/\d+$/, "");
          (($.key = it),
            ($.b.className = "hub-bub tap fx-tap"),
            $.b.replaceChildren(),
            K &&
              ($.b.classList.add(...K.cls.split(" ")),
              K.draw($.b),
              $.b.classList.add(et ? "fresh" : "fx-bump")));
        }
        if (it === "training") {
          let et = e.training,
            st = Math.ceil((et.start + et.ms - Date.now()) / 1e3),
            W = Math.floor(st / 60);
          (($.b.lastChild.textContent = W
            ? `${W}m ${String(st % 60).padStart(2, "0")}s`
            : `${st}s`),
            $.b.firstChild.style.setProperty(
              "--k",
              Math.min(1, 1 - (st * 1e3) / et.ms).toFixed(3),
            ));
        }
      }
    };
  i.paintHub = y;
  let w = 1,
    S = 1846,
    E = 0,
    _ = !1,
    A = [],
    T = new P(),
    N = 188,
    C = 736,
    I = 220,
    L = 480,
    k = (O, $) => {
      let K = t.toScreen(T.set(O.x, O.y, O.z)),
        it = Math.max(K.y / w, N),
        et = it < L ? Math.min(K.x / w, S - I) : K.x / w,
        st =
          K.z < 1 &&
          K.y / w > -170 &&
          et > 60 &&
          K.x / w < S - 60 &&
          it < C &&
          (et > 290 || it > 450);
      (($.style.display = st ? "" : "none"),
        st && ($.style.transform = `translate(${et}px, ${it}px)`));
    },
    B = (O, $) => {
      let K = t.toScreen(T.set(O.x, O.y, O.z));
      (($.style.display = ""),
        ($.style.transform = `translate(${Sc(K.x / w, 420, S - 320)}px, ${Sc(K.y / w, N + 40, C)}px)`));
    };
  s.track = () => {
    (A.length && !_ && t.live() && G.unlock(A.shift()),
      (E++ & 15) === 0 && y());
    let O = t.z > 0.42 && !_;
    if (
      (p.classList.toggle("hide", !O),
      g.id &&
        performance.now() > g.until &&
        ((g.id = null), (g.t.style.display = "none")),
      !!O)
    ) {
      for (let $ of r) {
        let K = m[$];
        K.key ? k(K, K.t) : (K.t.style.display = "none");
      }
      g.id && B(m[g.id], g.t);
    }
  };
  let H = (O) => {
      let $ = n[O];
      ((g.id = O),
        (g.until = performance.now() + 2e3),
        (g.b.innerHTML = `<b>${$.name}</b><span>${$.blurb}</span>`),
        g.b.classList.remove("fresh"),
        g.b.offsetWidth,
        g.b.classList.add("fresh"),
        dt.pick?.());
    },
    q = null,
    G = {
      tap(O, $) {
        let K = n[O];
        if (o(O))
          return i.go(
            "locked",
            {
              id: O,
            },
            {
              lean: O,
            },
          );
        if (K.to)
          return i.go(
            K.to,
            $ ?? {
              id: O,
              from: "hub",
            },
            {
              lean: O,
            },
          );
        H(O);
      },
      opened(O) {
        ((e.built[O] = !0), A.push(O));
      },
      unlock(O) {
        y();
        let $ = n[O],
          K = a.indexOf(O),
          it = () => {
            (s.toast(`${$.name} unlocked!`), dt.fanfare?.(), ae(30));
            let Mt = performance.now(),
              _t = 1100,
              Pt = (Xt) => {
                let rt = Sc((Xt - Mt) / _t, 0, 1);
                ((c.value[K] = 1 - oM(Sc(rt * 1.6, 0, 1))),
                  (h.value[K] = Math.sin(rt * Math.PI * 3) * (1 - rt) * 0.26),
                  rt < 1
                    ? requestAnimationFrame(Pt)
                    : ((c.value[K] = 0), (h.value[K] = 0)));
              };
            requestAnimationFrame(Pt);
          },
          et = {
            z: t.z,
            x: t.T.x,
            y: t.T.z,
          },
          st = Sc(et.z, 0.46, 0.62),
          W = performance.now(),
          Y = 560;
        ((_ = !0), i.hold(!0));
        let j = (Mt) => {
          let _t = Sc((Mt - W) / Y, 0, 1),
            Pt = oM(_t);
          (t.jump(Eu(et.z, st, Pt), Eu(et.x, $.x, Pt), Eu(et.y, $.z, Pt)),
            _t < 1 ? requestAnimationFrame(j) : ((_ = !1), i.hold(!1), it()));
        };
        requestAnimationFrame(j);
      },
      isLocked: o,
      lean: (O, $) => {
        let K = {
          z: t.z,
          x: t.T.x,
          y: t.T.z,
        };
        ((q ??= K), (_ = !0));
        let it = Math.max(0.3, t.z - 0.22),
          et = performance.now(),
          st = (W) => {
            let Y = Sc((W - et) / $, 0, 1),
              j = oM(Y);
            (t.jump(
              Eu(K.z, it, j),
              Eu(K.x, O.x, j * 0.85),
              Eu(K.y, O.z, j * 0.85),
            ),
              Y < 1 ? requestAnimationFrame(st) : (_ = !1));
          };
        requestAnimationFrame(st);
      },
      back() {
        (q && (t.jump(q.z, q.x, q.y), (q = null)), (_ = !1), y());
      },
      layout(O, $) {
        ((S = O), (w = $));
      },
    };
  return (
    (t.onTap = (O) => G.tap(O)),
    (t.onPick = (O) => {
      i.go(
        "herd",
        {
          coat: O.num,
        },
        {
          lean: {
            x: O.x,
            z: O.z,
          },
        },
      ) && dt.hum();
    }),
    y(),
    G
  );
}
export { oA, sA, rA, Eu, Sc, oM, sx, rx };
export function initialize() {
  rx = oe(() => {
    Ue();
    vn();
    dn();
    ((sA = Math.SQRT2),
      (rA = 0.88),
      ({ lerp: Eu, clamp: Sc } = Re),
      (oM = (i) => i * i * (3 - 2 * i)));
    sx = {
      barn: "icon-barn",
      shed: "icon-shed",
      silo: "icon-silo",
      ring: "icon-ring",
      field1: "icon-field",
      field2: "icon-field",
      field3: "icon-field",
      trough: "icon-trough",
      pond: "icon-pond",
      stable: "icon-stable",
    };
  });
}
