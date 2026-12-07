// ui/legacy-mock — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { dn, dt } from "../audio/engine.js";
var zo, Mv;
function YT(i, t) {
  let e = document.createElement("div");
  e.id = "fake";
  let n = document.createElement("div");
  n.className = "f-bg";
  let s = document.createElement("div");
  ((s.className = "f-page"), e.append(n, s), i.append(e));
  let r = null,
    o = () => {
      if (!r) return;
      let a = Mv[r],
        l = Math.min(e.clientWidth / a.w, e.clientHeight / a.h);
      ((s.style.width = a.w + "px"),
        (s.style.height = a.h + "px"),
        (s.style.transform = `translate(-50%, -50%) scale(${l})`));
    };
  return {
    has: (a) => a in Mv,
    tab: (a) => Mv[a].tab ?? null,
    get open() {
      return r != null;
    },
    show(a) {
      r = a;
      let l = Mv[a],
        c = `./img/screens/${a}.webp`;
      ((n.style.backgroundImage = `url(${c})`), (s.innerHTML = ""));
      let h = new Image();
      if (
        ((h.src = c),
        (h.className = "f-pic"),
        (h.draggable = !1),
        s.append(h),
        l.back)
      ) {
        let u = new Image();
        ((u.src = "./img/screens/back.webp"),
          (u.className = "f-back"),
          (u.style.left = l.back[0] + "px"),
          (u.style.top = l.back[1] + "px"),
          l.back[2] && (u.style.width = l.back[2] + "px"),
          s.append(u));
      }
      for (let [u, d, f, p, m] of l.hot) {
        let g = document.createElement("button");
        ((g.className = "f-hot"),
          (g.dataset.to = m),
          (g.style.cssText = `left:${u}px;top:${d}px;width:${f - u}px;height:${p - d}px`),
          g.addEventListener("click", () => {
            (dt.click(), t(m));
          }),
          s.append(g));
      }
      (e.classList.add("on"), o());
    },
    hide() {
      ((r = null), e.classList.remove("on"), (s.innerHTML = ""));
    },
    fit: o,
  };
}
export { zo, Mv, YT };
export function initialize() {
  dn();
  zo = {
    w: 1846,
    h: 852,
  };
  Mv = {
    parents: {
      ...zo,
      hot: [
        [25, 735, 157, 818, "home"],
        [1517, 738, 1821, 823, "career"],
      ],
    },
    career: {
      ...zo,
      back: [22, 771, 122],
      hot: [
        [1194, 246, 1418, 449, "train"],
        [1615, 465, 1828, 634, "race"],
        [14, 768, 156, 852, "home"],
      ],
    },
    train: {
      ...zo,
      hot: [
        [854, 732, 1009, 809, "career"],
        [880, 458, 1058, 625, "inspire"],
      ],
    },
    inspire: {
      ...zo,
      hot: [
        [37, 749, 249, 806, "career"],
        [270, 749, 449, 806, "career"],
      ],
    },
    shear: {
      ...zo,
      tab: "home",
      hot: [[38, 723, 204, 812, "home"]],
    },
    herd: {
      ...zo,
      tab: "herd",
      hot: [],
    },
    shop: {
      ...zo,
      tab: "home",
      hot: [],
    },
    club: {
      ...zo,
      tab: "club",
      hot: [],
    },
    ranch: {
      ...zo,
      tab: "ranch",
      hot: [],
    },
  };
}
