import { STAT_NAMES } from "../data/catalog.js";
import { createTutorialGuide } from "./tutorial-guide.js";

// Guides the original race UI. Full controls remain available through Details.
export function createRaceLesson(ctx, game) {
  const host = document.getElementById("race"),
    guide = createTutorialGuide(document.getElementById("ui"));
  const lessons = ctx.st.d3.learning.lessons;
  const first = !lessons.raceStart,
    second = !first && !lessons.racePlan;
  let phase = "",
    step = first ? 0 : 2,
    details = false,
    bar;
  const clear = () => {
    guide.clear();
    bar?.remove();
    bar = null;
    host?.removeAttribute("data-race-lesson");
  };
  const show = () => {
    const prep = host.querySelector(".r-prep.on");
    if (!prep) return;
    bar?.remove();
    guide.clear();
    host.dataset.raceLesson = details
      ? "details"
      : second && step === 2
        ? "plan"
        : String(step);
    const name = game.selected().name,
      spec = game.raceSpec();
    const stats = (spec?.need || []).map(([i]) => STAT_NAMES[i]);
    prep.querySelectorAll(".p-stat").forEach((el, i) =>
      el.classList.toggle(
        "d3-needed-stat",
        (spec?.need || []).some(([stat]) => stat === i),
      ),
    );
    const choices = [...prep.querySelectorAll(".p-style")];
    choices.forEach((el) =>
      el.classList.toggle("d3-recommended", !!el.querySelector(".p-star")),
    );
    if (first && step === 2 && !details) {
      const recommended = choices.find((el) =>
        el.classList.contains("d3-recommended"),
      );
      if (recommended && !recommended.classList.contains("on"))
        recommended.click();
    }
    bar = document.createElement("section");
    bar.className = "d3-race-lesson";
    const title = document.createElement("strong"),
      copy = document.createElement("p");
    const stages = [
      [
        `Meet your runner`,
        `${name} is your alpaca. Look for the highlighted portrait.`,
      ],
      [
        `What this course needs`,
        `${stats.join(" + ")} matter here. Your training changes these stats.`,
      ],
      [
        second ? "Choose your running style" : "Ready to race",
        second
          ? "Tap a style to compare its Top 3 chance. The star marks the course's preferred style."
          : `Start with the selected style. Watch ${name} and the position marker.`,
      ],
    ];
    title.textContent = stages[step][0];
    copy.textContent = stages[step][1];
    bar.append(title, copy);
    if (step < 2 && !details) {
      const next = document.createElement("button");
      next.id = "d3-race-next";
      next.textContent = "Got it →";
      next.onclick = () => {
        step++;
        show();
      };
      bar.append(next);
    }
    const toggle = document.createElement("button");
    toggle.id = "d3-race-details";
    toggle.textContent = details ? "Back to race guide" : "Show all details";
    toggle.onclick = () => {
      details = !details;
      show();
    };
    bar.append(toggle);
    prep.append(bar);
    const target =
      step === 0
        ? prep.querySelector(".p-field .me")
        : step === 1
          ? prep.querySelector(".p-stat.d3-needed-stat")
          : prep.querySelector(".p-start");
    if (target && !details) guide.show(target);
  };
  return {
    update() {
      guide.update();
      const state = ctx.race.state;
      if (state === phase) {
        if (state === "prep" && !bar) show();
        return;
      }
      phase = state;
      clear();
      if (state === "prep") show();
      else if (state === "result") {
        lessons.raceStart = true;
        if (second) lessons.racePlan = true;
        game.save();
        const result = host.querySelector(".r-result .p-back");
        if (result)
          guide.show(result, {
            text: "Take your prize home. Your next ranch task is waiting.",
          });
      } else {
        host.dataset.raceLesson = "running";
        // The existing highlight/rank/finish line remain; optional speed controls stay accessible.
      }
    },
    clear,
  };
}
