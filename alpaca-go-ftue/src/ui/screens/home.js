// ui/screens/home — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { ou, rc } from "../../app/navigation.js";
import { Qt, vn } from "../components.js";
var mD, ks, Bo, lu, A_, $T, qT, R_, gD;
function XT(i, t) {
  let e = ks("div", "screen home");
  i.appendChild(e);
  let n = (f) => (e.appendChild(f), f);
  n(A_(Bo(ks("div", "rank"), 14, 8, 208, 194), 0.85)).append(
    lu("rank-badge", 0, 0, 208),
    Bo(ks("div", "rank-t", "STABLE<br>RANK"), 0, 20, 208),
    Bo(ks("div", "rank-b", "B"), 0, 64, 208),
    Bo(ks("div", "rank-n", "48,200"), 0, 145, 208),
  );
  let r = n(ks("div", "top hg-goal")),
    o = (f, p, m, g, v, x, b, ...y) => {
      let w = n(Bo(ks("div", "hw " + f), p, m, g, v)),
        S = A_(ks("div", "hw-in"), x);
      return (
        S.append(...y),
        w.append(S),
        Qt(w, () => (b ? t(b) : ou(w)), !!b)
      );
    },
    a = Bo(ks("div", "cup-s"), 120, 93, 194);
  (o(
    "hw-cup",
    10,
    192,
    237,
    97,
    0.77,
    "races",
    lu("cup-banner", 0, 0, 308),
    Bo(ks("div", "cup-t", "CHAMPIONS<br>CUP"), 112, 31, 190),
    a,
  ),
    o(
      "hw-breed",
      10,
      296,
      234,
      78,
      0.77,
      "parents",
      lu("breed-banner", 0, 0, 304),
      Bo(ks("div", "breed-t", "BREED<br>NOW"), 160, 20, 138),
    ));
  let l = [
      o("hw-mail", 0, R_, 98, 78, 1, null, lu("mail", 0, 0, 98)),
      o("hw-task", 0, R_ + 96, 76, 96, 1, null, lu("clipboard", 0, 0, 76)),
      o("hw-gift", 0, R_ + 208, 100, 99, 1, null, lu("gift", 0, 0, 100)),
    ],
    c = 0,
    h = n(ks("div", "toast"));
  return {
    root: e,
    toast: (f) => {
      ((h.textContent = f),
        h.classList.add("go"),
        clearTimeout(c),
        (c = setTimeout(() => h.classList.remove("go"), 1300)));
    },
    layout: (f) => {
      let p = f - $T - 26 - 14 - 240,
        m = Math.min(1, p / qT);
      ((A_(r, m).style.left = f - $T - 26 - 14 - qT * m + "px"),
        (r.style.top = "10px"));
      for (let g of l) g.style.left = f - gD + (100 - g.offsetWidth) / 2 + "px";
    },
    goal: r,
    cupLine: a,
  };
}
export { mD, ks, Bo, lu, A_, $T, qT, R_, gD, XT };
export function initialize() {
  vn();
  rc();
  mD = "./img/ui/";
  ks = (i, t, e) => {
    let n = document.createElement(i);
    return (t && (n.className = t), e != null && (n.innerHTML = e), n);
  };
  Bo = (i, t, e, n, s) => (
    (i.style.left = t + "px"),
    (i.style.top = e + "px"),
    n != null && (i.style.width = n + "px"),
    s != null && (i.style.height = s + "px"),
    i
  );
  lu = (i, t, e, n, s = "") => {
    let r = ks("img", "pic " + s);
    return ((r.src = mD + i + ".webp"), (r.draggable = !1), Bo(r, t, e, n));
  };
  A_ = (i, t) => (
    (i.style.transform = `scale(${t})`),
    (i.style.transformOrigin = "0 0"),
    i
  );
  $T = 538;
  qT = 745;
  R_ = 98;
  gD = 122;
}
