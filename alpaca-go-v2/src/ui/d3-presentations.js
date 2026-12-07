import { COAT_CATALOG } from "../scenes/alpaca/model.js";
import { SKILL_CATALOG } from "../data/catalog.js";
import { $i } from "../scenes/breeding-stage.js";

// Adapts saved D3 outcomes to the original presentation-only routes.
export function pendingPresentation(ctx) {
  const pending = ctx.st.d3.pendingPresentation;
  if (!pending) return null;
  const who = ctx.st.herd.find((a) => a.id === pending.who);
  if (pending.kind === "retire" && who?.retired)
    return { route: "retire", data: { id: who.id } };
  if (pending.kind !== "born" || !who || pending.parents?.length !== 2)
    return null;
  const [A, B] = pending.parents;
  if (![A.coat, B.coat, who.coat].every((id) => COAT_CATALOG[id])) return null;
  const main = pending.source === B.id ? B : A;
  const coat = COAT_CATALOG[who.cut] || COAT_CATALOG[who.coat];
  const skill = SKILL_CATALOG.find((s) => who.skills.includes(s.id));
  return {
    route: "born",
    data: {
      A,
      B,
      foal: who,
      n: who.coat,
      final: COAT_CATALOG[who.coat],
      mutated: !!who.mut,
      M: {
        ...coat,
        pa: coat.pa ?? coat.fur,
        pb: coat.pb ?? coat.alt,
        rim: coat.rim ?? coat.sock,
      },
      mk: who.cut,
      main,
      coatName: COAT_CATALOG[who.coat].name.replace(/ Baby$/, ""),
      starP: null,
      skill,
      skillFrom: skill && (A.skills.includes(skill.id) ? A : B),
      stood: () => [$i.A, $i.B],
    },
  };
}

export function leavePresentation(ctx, view) {
  ctx.session.finishPresentation();
  return ctx.go("journey", { view });
}
