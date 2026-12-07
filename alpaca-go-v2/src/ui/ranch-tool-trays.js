import { CROP_TYPES, STAT_NAMES } from "../data/catalog.js";
import { D3_BALANCE } from "../data/progression.js";
import { GA as CARE_ACTIONS } from "./screens/care.js";
import { closeButton } from "./journey-panel.js";

export const TOOL_VIEWS = ["feed", "care", "farm", "train"];
export function createToolTray(root, name, close) {
  const shell = document.createElement("section");
  shell.className = "d3-tool-tray";
  shell.dataset.tool = name;
  shell.setAttribute("aria-label", name);
  const content = document.createElement("div"),
    footer = document.createElement("div");
  content.className = "d3-tool-content";
  footer.className = "d3-tool-footer";
  shell.append(content, footer, closeButton(close));
  root.append(shell);
  return { content, footer };
}
export function renderRanchTools(view, ui) {
  const {
    game,
    st,
    panel,
    footer,
    button,
    area,
    goView,
    run,
    feed,
    care,
    chooseCare,
    careTool,
    feedTarget,
    addDragFeed,
    farmPlots,
    petTarget,
    time,
  } = ui;
  const a = game.selected();
  const title = area("d3-tool-title");
  panel.append(title);
  const row = area("d3-tool-items");
  panel.append(row);
  const item = (id, icon, label, detail, action, disabled = false) => {
    const el = button(id, icon, label, action, { disabled });
    el.querySelector("span").append(area("d3-tool-detail", detail));
    row.append(el);
    return el;
  };
  if (view === "feed") {
    title.textContent = `Feed ${a.name}`;
    const target = feedTarget(),
      full = a.energy >= 1 && a.mood >= 100;
    CROP_TYPES.forEach((crop, index) => {
      const el = item(
        `feed-${index}`,
        crop.icon,
        crop.name,
        `${st.carrots[index]} left · ${crop.hint}`,
        () => {},
        !st.carrots[index] || full,
      );
      el.classList.add("d3-food-action");
      el.setAttribute(
        "aria-label",
        `Feed 1 ${crop.name}. ${st.carrots[index]} left. ${crop.hint}`,
      );
      addDragFeed(el, index, target);
    });
    if (!st.carrots.some((n) => n > 0))
      title.textContent = "No food left · grow free carrots";
    else if (full) title.textContent = `${a.name} is full and happy`;
    footer.append(
      button("grow-food", "item-seeds", "Grow food", () => goView("farm")),
      button("open-sell-food", "ui:coin", "Sell food", () =>
        goView("sell-food"),
      ),
    );
  } else if (view === "care") {
    title.textContent = `${a.name} · ${careTool === "brush" ? "stroke the coat with your brush" : "rub to pet"}`;
    petTarget();
    for (const option of CARE_ACTIONS) {
      const left = game.careRemaining(option.id);
      const tool = item(
        `care-${option.id}`,
        option.icon,
        option.id === "treat" ? "Give juice" : option.name,
        `+${option.hearts} Bond · ${left} left${option.carrot != null ? " · 1 carrot" : ""}`,
        () => chooseCare(option.id),
        !left || (option.carrot != null && !st.carrots[option.carrot]),
      );
      if (option.id !== "treat") {
        tool.setAttribute("aria-pressed", String(careTool === option.id));
        tool.classList.toggle("selected", careTool === option.id);
      }
    }
  } else if (view === "farm") {
    title.textContent = "Plant food";
    if (st.carrots.reduce((sum, n) => sum + n, 0) >= st.cap)
      title.textContent = "Pantry full · feed or sell carrots";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "Choose seeds");
    CROP_TYPES.forEach((crop, index) => {
      if (index > Math.min(3, game.progression().wins)) return;
      const selected = index === st.d3.crop;
      const el = item(
        `crop-${index}`,
        crop.icon,
        crop.name,
        `${D3_BALANCE.seedCosts[index] ? `${D3_BALANCE.seedCosts[index]} coins / bed` : "Free seeds"} · ${selected ? "✓ Selected" : "Select"}`,
        () => {
          st.d3.crop = index;
          game.save();
          ui.render();
        },
      );
      el.classList.add("d3-seed-choice");
      el.classList.toggle("selected", selected);
      el.setAttribute("aria-pressed", String(selected));
    });
    farmPlots();
    footer.append(button("use-food", "carrot-1", "Feed", () => goView("feed")));
    if (game.progression().wool)
      footer.append(
        button("orders-board", "ui:coin", "Orders", () => goView("orders")),
      );
  } else if (view === "train") {
    title.textContent = st.training
      ? `${a.name} is training`
      : "Choose one drill";
    if (st.training) {
      row.remove();
      ui.trainingProgress();
    } else
      for (const drill of game.drills()) {
        const plan = game.trainingInfo(drill.id);
        const need = game
          .preparation()
          ?.needs.find((n) => n.stat === drill.main && n.have < n.want);
        const action = item(
          `train-${drill.id}`,
          `train-${drill.id}`,
          STAT_NAMES[drill.main],
          `+${plan.gains[drill.main]} ${STAT_NAMES[drill.main]} · +${plan.gains[drill.side]} ${STAT_NAMES[drill.side]}<br>20 energy · ${time(plan.ms)}`,
          () => run(() => game.train(drill.id)),
          a.retired || a.energy < 0.2,
        );
        if (need) {
          action.classList.add("d3-recommended-drill");
          action
            .querySelector("span")
            .prepend(
              area("d3-drill-target", `Next cup · ${need.have} / ${need.want}`),
            );
        }
      }
    if (a.energy < 0.2)
      footer.append(
        button("training-feed", "carrot-1", "Feed first", () => goView("feed")),
      );
  }
  footer.append(
    button("tool-details", "info", "Details", () => goView(`${view}-details`)),
  );
}
