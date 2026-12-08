// systems/mail — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import { rc, xs } from "../app/navigation.js";
import { showRaceUnlock } from "../ui/race-unlock.js";
import { Dt, GT, He, M, VT, ao, vn } from "../ui/components.js";
var JM, Ac, iz, ZM, Nx, g0;
function tC(i, t = 700) {
  clearTimeout(ZM);
  let e = () => {
    if (
      i.isOpen() ||
      xs() ||
      document.querySelector("#feat .fx-veil") ||
      document.querySelector("#race")?.classList.contains("on")
    )
      return;
    let n = iz(i.st);
    if (!n) return;
    if (!GT()) {
      ZM = setTimeout(e, 100);
      return;
    }
    i.st.letters.push(n.id);
    if (n.unlock) {
      showRaceUnlock(n.unlock, { go: (r) => i.go(r) });
      return;
    }
    let s = null,
      r = !1,
      o = i.popup((a, l) => {
        ((s = a),
          a.classList.add("lt-pop"),
          a.append(
            Dt("mail", "lt-ic", He),
            M("div", "lt-from", `A letter from ${n.from}`),
            M("div", "fx-pophead", n.title),
            M("div", "lt-body", n.body),
          ),
          a.append(
            ao(
              n.cta || "Go",
              () => {
                ((r = !0), l(), n.go && i.go(n.go));
              },
              "lt-go",
            ),
          ));
      });
    (VT(s.parentNode),
      clearInterval(Nx),
      (Nx = setInterval(() => {
        if (!s?.isConnected || s.parentNode.classList.contains("out") || r) {
          clearInterval(Nx);
          return;
        }
        (xs() ||
          i.isOpen() ||
          document.querySelector("#race")?.classList.contains("on")) &&
          (clearInterval(Nx),
          o(),
          (i.st.letters = i.st.letters.filter((l) => l !== n.id)));
      }, 150)));
  };
  ZM = setTimeout(e, t);
}
export { tC, JM, Ac, iz, ZM, Nx, g0 };
export function initialize() {
  g0 = oe(() => {
    vn();
    rc();
    ((JM = []),
      (Ac = (i) => {
        JM.some((t) => t.id === i.id) || JM.push(i);
      }),
      (iz = (i) =>
        JM.find((t) => !(i.letters ||= []).includes(t.id) && t.when(i)) ||
        null),
      (ZM = 0),
      (Nx = 0));
  });
}
