// scenes/wool-patterns — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import { M, vn } from "../ui/components.js";
var $U, qU, XU, YU, KU, jU, ZU, hA, Qp, uA, dM, cx, dA;
function JU(i) {
  let t = i.fur + ":" + i.alt;
  if (dM.has(t)) return dM.get(t);
  let e = [],
    n = 128,
    s = hA(i.alt, jU),
    r = Qp(uA(s, 0.3)),
    o = Qp(uA(s, 0.28)),
    a = Qp(hA(i.alt, ZU));
  for (let l = 0; l < 3; l++) {
    let c = document.createElement("canvas"),
      h = c.getContext("2d");
    c.width = c.height = n;
    let u = 3 + (l % 2),
      d = l * 1.1,
      f = [[0.5, 0.5, 0.25]];
    for (let m = 0; m < u; m++) {
      let g = d + (m / u) * 6.28 + Math.random() * 0.5,
        v = 0.19 + Math.random() * 0.05;
      f.push([
        0.5 + Math.cos(g) * v * 1.3,
        0.5 + Math.sin(g) * v * 0.72,
        0.15 + Math.random() * 0.05,
      ]);
    }
    ((h.strokeStyle = r),
      (h.lineCap = "round"),
      (h.lineWidth = 3),
      (h.globalAlpha = 0.4));
    for (let m = 0; m < 80; m++) {
      let [g, v, x] = f[m % f.length],
        b = Math.random() * 6.28,
        y = x * (0.94 + Math.random() * 0.12),
        w = b + 1.2 + Math.random() * 0.8,
        S = 0.03 + Math.random() * 0.03;
      (h.beginPath(),
        h.moveTo((g + Math.cos(b) * y) * n, (v + Math.sin(b) * y) * n),
        h.lineTo(
          (g + Math.cos(b) * y + Math.cos(w) * S) * n,
          (v + Math.sin(b) * y + Math.sin(w) * S) * n,
        ),
        h.stroke());
    }
    ((h.globalAlpha = 1), (h.fillStyle = Qp(s)));
    for (let [m, g, v] of f)
      (h.beginPath(), h.arc(m * n, g * n, v * n, 0, 6.29), h.fill());
    h.globalCompositeOperation = "source-atop";
    let p = h.createLinearGradient(n * 0.3, n * 0.2, n * 0.7, n * 0.82);
    (p.addColorStop(0, o),
      p.addColorStop(0.55, Qp(s)),
      p.addColorStop(1, a),
      (h.fillStyle = p),
      h.fillRect(0, 0, n, n),
      (h.strokeStyle = r),
      (h.lineWidth = 2.6),
      (h.globalAlpha = 0.5));
    for (let [m, g, v] of f)
      (h.beginPath(), h.arc(m * n, g * n, v * 0.62 * n, 3.5, 5.2), h.stroke());
    ((h.globalCompositeOperation = "source-over"),
      (h.globalAlpha = 1),
      e.push(`url(${c.toDataURL()})`));
  }
  return (dM.set(t, e), e);
}
export { JU, $U, qU, XU, YU, KU, jU, ZU, hA, Qp, uA, dM, cx, dA };
export function initialize() {
  dA = oe(() => {
    vn();
    (($U = 3.4),
      (qU = 170),
      (XU = 1.1),
      (YU = 0.5),
      (KU = 18),
      (jU = [0.93, 0.87, 0.86]),
      (ZU = [0.8, 0.75, 0.78]),
      (hA = (i, t) =>
        [(i >> 16) & 255, (i >> 8) & 255, i & 255].map((e, n) =>
          Math.round(e * t[n]),
        )),
      (Qp = (i) => `rgb(${i.join()})`),
      (uA = (i, t) => i.map((e) => Math.round(e + (255 - e) * t))),
      (dM = new Map()));
    cx = class {
      constructor(t, e, n, s) {
        ((this.box = M("div", "sd-tufts")),
          t.insertBefore(this.box, e.nextSibling),
          (this.pics = JU(n)),
          (this.floor = s),
          (this.live = []));
      }
      toss(t, e, n, s) {
        if (this.live.length >= KU) return;
        let r = M("i", "sd-tuft"),
          o = 70 + Math.random() * 28;
        ((r.style.backgroundImage =
          this.pics[Math.floor(Math.random() * this.pics.length)]),
          (r.style.width = r.style.height = o + "px"),
          (r.style.margin = -o / 2 + "px"),
          this.box.append(r),
          this.live.push({
            e: r,
            x: t,
            y: e,
            vx: n,
            vy: s,
            r: Math.random() * 360,
            spin: (Math.random() - 0.5) * 760,
            t: 0,
            life: XU + Math.random() * 0.6,
            floor: this.floor + Math.random() * 44,
          }));
      }
      update(t) {
        let e = Math.exp(-$U * t);
        this.live = this.live.filter((n) => {
          ((n.t += t),
            (n.vx *= e),
            (n.vy = n.vy * e + qU * t),
            (n.spin *= e),
            (n.x += n.vx * t),
            (n.y += n.vy * t),
            (n.r += n.spin * t),
            n.y > n.floor && ((n.y = n.floor), (n.vx = n.vy = n.spin = 0)));
          let s = n.life - n.t,
            r = Math.min(1, n.t / 0.08);
          return (
            (n.e.style.transform = `translate(${n.x}px, ${n.y}px) rotate(${n.r}deg) scale(${0.5 + 0.5 * r})`),
            (n.e.style.opacity = Math.min(1, s / YU)),
            s > 0 ? !0 : (n.e.remove(), !1)
          );
        });
      }
      swish(t, e, n, s) {
        let r = M("i", "sd-swish");
        ((r.style.height = s + "px"),
          (r.style.marginTop = -s / 2 + "px"),
          (r.style.transform = `translate(${t}px, ${e}px) rotate(${(Math.random() - 0.5) * 24}deg) scaleX(${-n})`),
          r.addEventListener("animationend", () => r.remove()),
          this.box.append(r));
      }
      clear() {
        for (let t of this.live) t.e.remove();
        ((this.live = []), this.box.remove());
      }
    };
  });
}
