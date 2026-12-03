import { INGREDIENTS, ingredientById } from "./kitchen-layout.js";
import { icon } from "./icons.js";
import { ingredientTarget } from "./model.js";
export function installKitchenDrag({ root, game, onDrop, onTapHint, onLift }) {
  const ids = [
    ...INGREDIENTS.filter((i) => i.food !== "hay").map((i) => i.id),
    "grill",
    "binder",
    "blender",
    ...Array.from({ length: 4 }, (_, i) => "plate-" + i),
  ];
  let pending = null,
    drag = null,
    suppressUntil = 0,
    lastDraggedId = null;
  const byId = (id) => document.getElementById(id);
  // A new deliberate gesture is never the synthetic click from the previous drag.
  root.addEventListener(
    "pointerdown",
    () => {
      if (!pending && !drag) {
        suppressUntil = 0;
        lastDraggedId = null;
      }
    },
    true,
  );
  function descriptor(id) {
    if (!game.active) return null;
    const ingredient = ingredientById(id);
    if (ingredient) {
      const target = ingredientTarget(ingredient.food);
      return {
        food: ingredient.food,
        symbol: ingredient.symbol,
        targets: game[target] === "empty" ? [target] : [],
      };
    }
    if (id === "leaves")
      return {
        food: game.pantry.binder,
        symbol: game.pantry.binder,
        targets: game.binder === "empty" ? ["binder"] : [],
      };
    if (id.startsWith("plate-")) {
      const food = game.plates[Number(id.slice(6))];
      return food
        ? {
            symbol: food,
            targets:
              food === "fillet" && game.grill === "empty"
                ? ["grill", "trash"]
                : ["trash"],
          }
        : null;
    }
    return game[id] !== "empty"
      ? {
          symbol: game[id + "Food"],
          targets:
            game[id] === "ready" &&
            game[id + "Food"] === "fillet" &&
            game.grill === "empty"
              ? ["grill", "trash"]
              : ["trash"],
        }
      : null;
  }
  function hit(x, y, targets) {
    return (
      targets.find((id) => {
        const r = byId(id).getBoundingClientRect();
        return (
          x >= r.left - 5 &&
          x <= r.right + 5 &&
          y >= r.top - 5 &&
          y <= r.bottom + 5
        );
      }) || null
    );
  }
  function paint(x, y) {
    if (!drag) return;
    const b = root.getBoundingClientRect();
    drag.x = x;
    drag.y = y;
    drag.ghost.style.left = x - b.left + "px";
    drag.ghost.style.top = y - b.top - 22 + "px";
    const valid = descriptor(drag.id)?.targets || [];
    drag.hover = hit(x, y, valid);
    for (const id of ["grill", "binder", "blender", "trash"]) {
      byId(id).classList.toggle("drop-target", valid.includes(id));
      byId(id).classList.toggle("drop-hover", drag.hover === id);
    }
  }
  function finish(cancelled = false) {
    if (!pending) return;
    const source = pending.el,
      id = pending.id,
      pointerId = pending.pointerId;
    if (drag) {
      suppressUntil = performance.now() + 450;
      lastDraggedId = id;
      const accepted =
          !cancelled && drag.hover ? onDrop(id, drag.hover, drag.food) : false,
        ghost = drag.ghost;
      if (!accepted) {
        const r = source.getBoundingClientRect(),
          b = root.getBoundingClientRect();
        ghost.classList.add("returning");
        ghost.style.left = r.x + r.width / 2 - b.x + "px";
        ghost.style.top = r.y + r.height / 2 - b.y + "px";
        setTimeout(() => ghost.remove(), 170);
      } else ghost.remove();
      root.classList.remove("dragging-food");
      for (const el of root.querySelectorAll(
        ".drop-target,.drop-hover,.drag-origin",
      ))
        el.classList.remove("drop-target", "drop-hover", "drag-origin");
      onLift(null);
      drag = null;
    }
    pending = null;
    if (source.hasPointerCapture(pointerId))
      source.releasePointerCapture(pointerId);
  }
  for (const id of ids) {
    const el = byId(id);
    el.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || pending) return;
      if (!descriptor(id)) return;
      event.preventDefault();
      pending = {
        id,
        el,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
      };
      el.setPointerCapture(event.pointerId);
    });
    el.addEventListener("pointermove", (event) => {
      if (
        !pending ||
        pending.id !== id ||
        event.pointerId !== pending.pointerId
      )
        return;
      if (
        !drag &&
        Math.hypot(
          event.clientX - pending.startX,
          event.clientY - pending.startY,
        ) > 6
      ) {
        const item = descriptor(id);
        if (!item) {
          finish(true);
          return;
        }
        const ghost = document.createElement("div");
        ghost.className = "drag-food";
        ghost.innerHTML = icon(item.symbol);
        root.append(ghost);
        drag = { id, food: item.food, ghost, hover: null };
        root.classList.add("dragging-food");
        el.classList.add("drag-origin");
        onLift(id);
      }
      paint(event.clientX, event.clientY);
    });
    el.addEventListener("pointerup", (event) => {
      if (
        !pending ||
        pending.id !== id ||
        event.pointerId !== pending.pointerId
      )
        return;
      if (drag) paint(event.clientX, event.clientY);
      else onTapHint(id);
      finish(false);
    });
    el.addEventListener("pointercancel", (event) => {
      if (pending?.pointerId === event.pointerId) finish(true);
    });
    el.addEventListener("lostpointercapture", () => {
      if (pending?.id === id) finish(true);
    });
  }
  root.addEventListener(
    "click",
    (event) => {
      if (
        drag ||
        (event.target.closest("button")?.id === lastDraggedId &&
          performance.now() < suppressUntil)
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    { capture: true },
  );
  return {
    cancel: () => finish(true),
    refresh() {
      if (drag) {
        if (!game.active) finish(true);
        else paint(drag.x, drag.y);
      }
    },
    snapshot: () => (drag ? { source: drag.id, hover: drag.hover } : null),
  };
}
