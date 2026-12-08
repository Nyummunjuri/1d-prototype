// One stat cell for every screen (v2, 8 Dec 2026, option B).
// Header (icon + name), grade badge + number, a bar to the alpaca's cap,
// an optional pink need line (race requirement) and a small label below.
// The grade comes from % of the alpaca's own cap, so it reads the same for
// Clover in the FTUE and for Starry after it.
import { statCap } from "../data/balance-v2.js";

export const STAT_NAMES5 = ["Speed", "Stamina", "Power", "Guts", "Wit"];
export const gradeOf = (v, cap) => {
  const r = (v || 0) / Math.max(1, cap || 1);
  return r >= 0.9 ? "S" : r >= 0.7 ? "A" : r >= 0.5 ? "B" : r >= 0.3 ? "C" : "D";
};
export const capsOf = (alpaca) => STAT_NAMES5.map((_, i) => statCap(alpaca, i));

const CSS = `
.sc-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-radius:20px;overflow:hidden;background:#fff;box-shadow:inset 0 0 0 3px #e3e9f5}
.sc-cell{position:relative;padding:0 0 10px;text-align:center;min-width:0}
.sc-cell+.sc-cell{box-shadow:inset 2px 0 #e3e9f5}
.sc-h{display:flex;align-items:center;justify-content:center;gap:4px;height:40px;font:400 25px/40px Lilita,sans-serif;color:#fff;background:linear-gradient(#5b9af0,#2f6fd6);text-shadow:0 2px 0 #1d4f9f;white-space:nowrap}
.sc-cell.key .sc-h{text-shadow:0 2px 0 #b5600a}
.sc-h img{height:24px}
.sc-v{display:flex;align-items:center;justify-content:center;gap:6px;height:52px;font:400 38px/52px Lilita,sans-serif;color:#2d3f7a;white-space:nowrap}
.sc-v em{font:400 22px Lilita,sans-serif;font-style:normal;color:#3a9a1e}
.sc-v em.cap{color:#f08a1d}
.sc-g{display:inline-block;width:32px;height:32px;border-radius:10px;color:#fff;font:400 22px/32px Lilita,sans-serif;text-align:center;flex:none}
.sc-g.S{background:#ef8a10}.sc-g.A{background:#e8458a}.sc-g.B{background:#3a9a1e}.sc-g.C{background:#2b92ea}.sc-g.D{background:#7a5be0}
.sc-bar{position:relative;height:10px;margin:0 12px;border-radius:8px;background:#e3e7f1}
.sc-bar u{position:absolute;left:0;top:0;bottom:0;border-radius:8px;background:linear-gradient(#77e0ff,#2c9be8);transition:width .3s}
.sc-bar s{position:absolute;top:-7px;bottom:-7px;width:4px;margin-left:-2px;border-radius:2px;background:#e0467c}
.sc-l{display:block;margin-top:5px;font:600 16px/18px Signika,sans-serif;color:#a99c88;white-space:nowrap}
.sc-l.need{color:#e0467c}
.sc-cell.key{background:#fff8e1}.sc-cell.key .sc-h{background:linear-gradient(#ffc24a,#f08a1d)}
.sc-cell.met .sc-bar u{background:linear-gradient(#a9ee55,#49c317)}.sc-cell.met .sc-l.need{color:#3a9a1e}
.sc-cell.dim{opacity:.5}
.hl-keys{display:flex;gap:6px;margin-top:4px}.sc-chip{display:inline-flex;align-items:center;gap:4px;padding:0 12px 0 8px;height:34px;border-radius:11px;background:linear-gradient(#ffc24a,#f08a1d);color:#fff;font:400 23px/34px Lilita,sans-serif;font-style:normal;text-shadow:0 2px 0 #b5600a;white-space:nowrap}.sc-chip img{height:24px}
.ah-v i[data-g],.tr-g[data-g]{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:10px;color:#fff!important;font:400 22px/32px Lilita,sans-serif;font-style:normal;-webkit-text-stroke:0}
.ah-v i[data-g=S],.tr-g[data-g=S]{background:#ef8a10}.ah-v i[data-g=A],.tr-g[data-g=A]{background:#e8458a}.ah-v i[data-g=B],.tr-g[data-g=B]{background:#3a9a1e}.ah-v i[data-g=C],.tr-g[data-g=C]{background:#2b92ea}.ah-v i[data-g=D],.tr-g[data-g=D]{background:#7a5be0}
.ah-v{height:80px!important;align-items:flex-start!important;padding-top:8px!important;gap:5px!important}
.ah-v i[data-g]{width:26px;height:26px;margin-top:6px;border-radius:8px;font-size:17px;line-height:26px}
.ah-v .pf-plus{position:absolute!important;right:2px;top:-13px;margin:0!important;z-index:2;font-size:17px!important;line-height:22px!important}
.ah-v .sc-bar.ah-bar{position:absolute;left:10px;right:10px;bottom:25px;height:7px;margin:0}
.ah-l{position:absolute;left:0;right:0;bottom:4px;margin:0!important;font-size:15px!important;line-height:18px!important;text-align:center}
.ah-th div.key{background:linear-gradient(#ffc24a,#f08a1d)}.ah-tv div.key{background:#fff8e1}
.ah-tv div.met .sc-bar u{background:linear-gradient(#a9ee55,#49c317)}.ah-tv div.met .sc-l.need{color:#3a9a1e}
.tr-cell{position:relative}.sc-bar.tr-bar{position:absolute;left:26px;right:26px;bottom:18px;height:8px;margin:0}
.sc-gb[data-g]{display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:28px;padding:0 4px;border-radius:9px;color:#fff!important;font-style:normal;-webkit-text-stroke:0}
.sc-gb[data-g=S]{background:#ef8a10}.sc-gb[data-g=A]{background:#e8458a}.sc-gb[data-g=B]{background:#3a9a1e}.sc-gb[data-g=C]{background:#2b92ea}.sc-gb[data-g=D]{background:#7a5be0}
`;
let styled = false;
export function statStyle() {
  if (styled || typeof document === "undefined") return;
  styled = true;
  const s = document.createElement("style");
  s.textContent = CSS;
  document.head.append(s);
}

// st: 5 values. caps: 5 caps. needs: [[statIndex, value], ...]. plus: {i: n}.
// mode "cap": the big number is the cap (Golden Horseshoe), label shows the current value.
export function statCellHTML(i, v, cap, o = {}) {
  const need = o.need ?? null, met = need != null && v >= need;
  const cls = ["sc-cell", o.cls || "", o.key ? "key" : "", met ? "met" : "", o.dim ? "dim" : ""].join(" ");
  const g = gradeOf(v, cap);
  const big = o.range ? o.range.join("–") : o.mode === "cap" ? `${cap}${o.capTo ? `<em class="cap">→ ${o.capTo}</em>` : ""}` : `${v}${o.plus ? `<em>+${o.plus}</em>` : ""}`;
  const label =
    o.mode === "cap" ? `now ${v}` : need != null ? `${met ? "✓ " : ""}need ${need}` : o.noCap ? "" : `/ ${cap}`;
  return `<div class="${cls}" data-stat="${i}"><div class="sc-h"><img src="./img/feature/stat-${STAT_NAMES5[i].toLowerCase()}.webp" draggable="false">${STAT_NAMES5[i]}</div>
    <div class="sc-v">${o.mode === "cap" || o.noGrade ? "" : `<span class="sc-g ${g}">${g}</span>`}${big}</div>
    <div class="sc-bar">${o.parentSplit ? o.parentSplit.map((p,j) => `<u class="${j ? "f" : "m"}" style="width:${Math.min(100,100*p/Math.max(1,cap)).toFixed(1)}%"></u>`).join("") : `<u style="width:${Math.min(100, (100 * v) / Math.max(1, cap)).toFixed(1)}%"></u>`}${need != null ? `<s style="left:${Math.min(100, (100 * need) / Math.max(1, cap)).toFixed(1)}%"></s>` : ""}</div>
    ${label ? `<span class="sc-l${need != null ? " need" : ""}">${label}</span>` : ""}</div>`;
}
export function statRowHTML(st, caps, o = {}) {
  statStyle();
  const needs = new Map((o.needs || []).map(([k, v]) => [k, v]));
  return STAT_NAMES5.map((_, i) =>
    statCellHTML(i, st?.[i] ?? 0, caps?.[i] ?? 500, {
      cls: o.cellCls,
      need: needs.has(i) ? needs.get(i) : null,
      key: needs.has(i),
      dim: o.dimOthers && needs.size && !needs.has(i),
      plus: o.plus?.[i],
      noCap: o.noCap,
    }),
  ).join("");
}

statStyle();
