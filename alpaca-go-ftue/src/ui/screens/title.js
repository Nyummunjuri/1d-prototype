import { RANCH_VIEW } from "../../scenes/ranch-camera.js";
import { setButtonIntent } from "../action-button.js";

// Entry choices own no game state. Session/save work starts only after a choice.
export function createTitleScreen(ctx) {
  const { root, S } = ctx;
  let confirming = false,
    busy = false,
    error = "",
    previousDrift;
  const button = (id, label, action, primary = false) => {
    const el = document.createElement("button");
    el.id = id;
    setButtonIntent(el, primary ? "action" : "secondary");
    el.textContent = label;
    el.disabled = busy;
    el.onclick = action;
    return el;
  };
  const play = () => {
    if (busy) return;
    busy = true;
    if (ctx.startPlaying() === false) {
      busy = false;
      return;
    }
    ctx.go(ctx.startRoute || "journey");
  };
  const replace = () => {
    if (busy) return;
    busy = true;
    render();
    if (!ctx.replaceRanch()) {
      busy = false;
      error =
        "Could not start a new ranch. Your current ranch is still available.";
      render();
    }
  };
  const render = () => {
    root.replaceChildren();
    root.dataset.mode = "title";
    const screen = document.createElement("section");
    screen.className = "d3-title";
    screen.setAttribute("aria-label", "Alpaca Go main menu");
    // FTUE: the loading key art is not reused as a logo; a text logo until art exists.
    const logo = document.createElement("div");
    logo.className = "ftue-logo";
    logo.innerHTML = "Alpaca <b>Go!</b>";
    logo.setAttribute("aria-label", "Alpaca Go!");
    const choices = document.createElement("div");
    choices.className = "d3-title-choices";
    if (confirming) {
      choices.setAttribute("role", "alertdialog");
      choices.setAttribute("aria-labelledby", "d3-new-title");
      const heading = document.createElement("h1");
      heading.id = "d3-new-title";
      heading.textContent = "Start a new ranch?";
      const copy = document.createElement("p");
      copy.textContent = ctx.tutorial
        ? "This replaces your practice ranch. Your main ranch stays saved."
        : "This replaces your saved ranch and its progress.";
      choices.append(
        heading,
        copy,
        button("d3-confirm-new", "Start New Game", replace, true),
        button("d3-cancel-new", "Keep My Ranch", () => {
          confirming = false;
          error = "";
          render();
        }),
      );
    } else {
      if (ctx.hasRanch() || ctx.needsRecovery) {
        const summary = document.createElement("p");
        summary.className = "d3-title-summary";
        const selected =
          ctx.session?.selected() ||
          ctx.st.herd.find((a) => a.id === ctx.st.d3?.selected) ||
          ctx.st.herd[0];
        summary.textContent = ctx.saveBlocked
          ? "Your saved ranch needs attention."
          : `${selected.name} · Generation ${selected.generation || 1}`;
        choices.append(
          summary,
          button(
            ctx.needsRecovery ? "d3-title-recover" : "d3-title-continue",
            ctx.needsRecovery ? "Recover save" : "Continue",
            play,
            true,
          ),
        );
      }
      choices.append(
        button(
          "d3-title-new",
          "New Game",
          () => {
            if (busy) return;
            if (ctx.hasRanch() || ctx.needsRecovery) {
              confirming = true;
              render();
            } else play();
          },
          !ctx.hasRanch(),
        ),
      );
      if (ctx.tutorial) {
        const label = document.createElement("p");
        label.textContent = "Practice ranch";
        choices.append(label);
      }
      if (ctx.original && (ctx.hasRanch() || ctx.needsRecovery))
        choices.append(
          button("original-save-options", "Save options", () =>
            ctx.original.options(),
          ),
        );
    }
    if (error) {
      const message = document.createElement("p");
      message.className = "d3-title-error";
      message.setAttribute("role", "alert");
      message.textContent = error;
      choices.append(message);
    }
    screen.append(logo, choices);
    root.append(screen);
    if (confirming)
      root.querySelector("#d3-cancel-new")?.focus({ preventScroll: true });
  };
  return {
    title: {
      tab: null,
      keepW: 4,
      enter() {
        ctx.session?.suspend();
        ctx.original?.suspend();
        ctx.feedback?.clear();
        document.body.classList.remove("d3-ftue");
        root.classList.remove("d3-alpaca-moving", "d3-caring");
        delete root.dataset.interaction;
        confirming = busy = false;
        error = "";
        previousDrift = S.drift;
        S.drift = 0;
        S.settle(RANCH_VIEW, 1.02, 600);
        render();
      },
      leave() {
        S.drift = previousDrift ?? 1;
      },
    },
  };
}
