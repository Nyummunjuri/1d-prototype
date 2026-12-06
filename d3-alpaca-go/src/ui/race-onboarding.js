import { STAT_NAMES } from "../data/catalog.js";
import { createTutorialGuide } from "./tutorial-guide.js";
import { actionButton } from "./action-button.js";
import { closeButton } from "./journey-panel.js";

// Focus the original, unmoved preparation UI. Reading never shows a tapping hand.
export function createRaceLesson(ctx, game) {
  const host = document.getElementById("race"),
    guide = createTutorialGuide(host);
  const lessons = ctx.st.d3.learning.lessons;
  const first = !lessons.raceStart && !lessons.raceBriefed;
  const second =
    !first &&
    lessons.raceStart &&
    !lessons.racePlan &&
    !lessons.racePlanBriefed;
  let step = first ? 0 : 2,
    phase = "",
    bar,
    shade,
    disposeChoice,
    exit,
    leaving = false;
  const clearFocus = () => {
    guide.clear();
    bar?.remove();
    shade?.remove();
    disposeChoice?.();
    bar = shade = disposeChoice = null;
    host
      .querySelectorAll(".d3-focus-target,.d3-focus-detail")
      .forEach((el) =>
        el.classList.remove("d3-focus-target", "d3-focus-detail"),
      );
    host.removeAttribute("data-race-lesson");
  };
  const close = () => {
    if (leaving) return;
    leaving = true;
    if (ctx.race.state !== "result") game.cancelRace();
    ctx.race.leave();
  };
  const finish = () => {
    lessons[first ? "raceBriefed" : "racePlanBriefed"] = true;
    game.save();
    clearFocus(); // All original controls are visible before the player starts.
  };
  const show = () => {
    const prep = host.querySelector(".r-prep.on");
    if (!prep) return;
    clearFocus();
    host.dataset.raceLesson = String(step);
    shade = document.createElement("div");
    shade.className = "d3-race-shade";
    bar = document.createElement("section");
    bar.className = "d3-race-lesson";
    bar.setAttribute("aria-label", "Race introduction");
    const heading = document.createElement("strong"),
      copy = document.createElement("p");
    const need = game.raceSpec()?.need || [];
    const pages = [
      [
        "Find your runner",
        `${game.selected().name} has the highlighted number. Follow this number during the race.`,
      ],
      [
        "Your training matters",
        `${need.map(([i]) => STAT_NAMES[i]).join(" + ")} help on this course. These are your runner's current stats.`,
      ],
      [
        "Choose a running style",
        "Tap a style. Watch the Top 3 chance change. The star marks this course's preferred style.",
      ],
    ];
    heading.textContent = pages[step][0];
    copy.textContent = pages[step][1];
    bar.append(heading, copy);
    const next = actionButton(
      step === 2 ? "Review race" : "Next",
      "action",
      () => (step === 2 ? finish() : (step++, show())),
    );
    next.id = "d3-race-next";
    next.disabled = step === 2;
    bar.append(next);
    prep.append(shade, bar);
    const selector = [".p-field", ".p-stats", ".p-row"][step];
    prep.querySelector(selector)?.classList.add("d3-focus-target");
    if (step === 0)
      prep.querySelector(".p-field .me")?.classList.add("d3-focus-detail");
    if (step === 1)
      prep.querySelectorAll(".p-stat").forEach((el, i) => {
        if (need.some(([stat]) => stat === i))
          el.classList.add("d3-focus-detail");
      });
    if (step === 2) {
      prep.querySelector(".p-win")?.classList.add("d3-focus-target");
      const row = prep.querySelector(".p-row");
      const choose = (e) => {
        if (!e.target.closest(".p-style")) return;
        next.disabled = false;
        guide.clear();
        copy.textContent =
          "Compare another style, or review the full race screen when you're ready.";
      };
      row.addEventListener("click", choose);
      disposeChoice = () => row.removeEventListener("click", choose);
      guide.show(
        row.querySelector(".p-style.on") || row.querySelector(".p-style"),
      );
    }
  };
  return {
    update() {
      guide.update();
      if (!exit?.isConnected) {
        exit = closeButton(close, "d3-race-close");
        exit.classList.add("d3-race-close");
        host.append(exit);
      }
      const state = ctx.race.state;
      exit.setAttribute(
        "aria-label",
        ["run", "finish", "gate", "count"].includes(state)
          ? "Leave race without reward and return to ranch"
          : "Close and return to ranch",
      );
      const needsLesson =
        (first || second) &&
        !lessons[first ? "raceBriefed" : "racePlanBriefed"];
      if (state === "prep")
        host.querySelectorAll(".r-prep.on .p-stat").forEach((el, i) =>
          el.classList.toggle(
            "d3-required-stat",
            (game.raceSpec()?.need || []).some(([stat]) => stat === i),
          ),
        );
      if (state === phase) {
        if (state === "prep" && needsLesson && !bar?.isConnected) show();
        return;
      }
      phase = state;
      clearFocus();
      if (state === "prep" && needsLesson) show();
    },
    clear() {
      clearFocus();
      exit?.remove();
    },
  };
}
