import { MILESTONES, FAMILY_PLANS, SHOWCASE } from "../data/content.js";
import {
  TRIALS,
  UPGRADES,
  spotlightTrial,
  bangkokDay,
} from "../data/progression.js";
import { STAT_NAMES } from "../data/catalog.js";
import { orderReady } from "../systems/ranch-content.js";

// Shares the existing Journey panel, buttons and scene. Domain mutations remain
// session actions; this file only presents choices and their actual outcomes.
export function renderContentPanel(view, ui) {
  const {
    st,
    game,
    panel,
    footer,
    area,
    button,
    escape: h,
    goView,
    run,
    startRace,
  } = ui;
  const c = st.d3.content;
  const heading = (title, copy) =>
    panel.append(area("d3-heading", `<h1>${h(title)}</h1><p>${h(copy)}</p>`));
  const card = (title, copy) =>
    area("d3-content-card", `<h2>${h(title)}</h2><p>${h(copy)}</p>`);
  if (view === "orders") {
    heading(
      "Rosa's wool orders",
      "Choose a parcel. Accepted orders stay until you deliver or cancel them.",
    );
    if (!game.progression().wool) {
      panel.append(
        area("d3-copy", "Earn two career ribbons to open wool orders."),
      );
      return true;
    }
    for (const order of game.orders()) {
      const box = card(
        order.title,
        order.needs
          .map(
            ([color, count]) => `${color}: ${st.wool[color] || 0} / ${count}`,
          )
          .join(" · ") + ` — ${order.coins} coins`,
      );
      if (order.deliveredAt != null)
        box.append(area("d3-small", "Delivered. New offers arrive tomorrow."));
      else if (order.acceptedAt != null) {
        box.append(
          button(
            `deliver-${order.slot}`,
            "ui:coin",
            "Deliver parcel",
            () => run(() => game.changeOrder(order.id, "deliver")),
            { intent: "claim", disabled: !orderReady(st, order) },
          ),
        );
        box.append(
          button(
            `cancel-order-${order.slot}`,
            "scissors-open",
            "Cancel order · keep my wool",
            () => run(() => game.changeOrder(order.id, "cancel")),
          ),
        );
      } else {
        box.append(
          button(`accept-order-${order.slot}`, "check", "Accept order", () =>
            run(() => game.changeOrder(order.id, "accept")),
          ),
        );
        box.append(
          button(
            `replace-order-${order.slot}`,
            "scissors-open",
            "Choose another parcel",
            () => run(() => game.changeOrder(order.id, "replace")),
          ),
        );
      }
      panel.append(box);
    }
    footer.append(
      button(
        "orders-farm",
        "item-seeds",
        "Open wool trade",
        () => goView("farm"),
        { intent: "action" },
      ),
    );
    return true;
  }
  if (view === "journal") {
    const p = game.progression(),
      done = game.milestones();
    heading(
      "Your ranch journal",
      `${p.wins} career ribbons · Generation ${p.generations} · ${p.clears} / 18 Trial clears`,
    );
    panel.append(
      area(
        "d3-copy",
        "Choose what helps your next plan. These milestones are optional, one-time rewards.",
      ),
    );
    for (const item of MILESTONES) {
      const claimed = c.claimed[item.id] != null;
      const box = card(item.title, `${item.copy} +${item.reward} coins.`);
      box.append(
        button(
          `milestone-${item.id}`,
          claimed ? "check" : "ui:coin",
          claimed
            ? "Reward collected"
            : done[item.id]
              ? "Collect milestone reward"
              : "Work on this goal",
          () =>
            done[item.id]
              ? run(() => game.claimMilestone(item.id))
              : goView(item.view),
          { intent: done[item.id] ? "claim" : "action", disabled: claimed },
        ),
      );
      panel.append(box);
    }
    panel.append(
      area(
        "d3-copy",
        `Your ranch: ${UPGRADES.map((u) => `${u.name}: ${st.d3.upgrades[u.id] ? "owned" : `${u.cost} coins`}`).join(" · ")}<br>Active stalls: ${p.activeStalls}${p.activeStalls < 3 ? " · Third stall opens at 8 career ribbons" : " · All stalls open"}.`,
      ),
    );
    if (c.mail.length) {
      panel.append(area("d3-heading", "<h2>Letters from your ranch</h2>"));
      for (const letter of [...c.mail].reverse())
        panel.append(card(letter.title, letter.copy));
    }
    return true;
  }
  if (view === "showcase") {
    const status = game.showcaseStatus(),
      series = c.showcase.run,
      running = series && series.finishedAt == null;
    heading(
      "Family Showcase",
      running
        ? "Choose your runner. Each round is saved."
        : "Three courses. Your family of runners. Play one round now and return for the next.",
    );
    panel.append(
      area(
        "d3-copy",
        `${running ? "<details><summary>Series rules</summary>" : ""}Sprint → Distance → Mud<br>Use at least two different active alpacas across the three rounds. 1st: 5 points · 2nd: 3 · 3rd: 2. Earn 7 points to finish.<br>Entry is free. Retired alpacas stay home as parents and mentors.${running ? "</details>" : ""}`,
      ),
    );
    if (series) {
      const score = series.results.reduce((n, r) => n + r.points, 0);
      panel.append(
        area(
          "d3-content-card",
          running
            ? `<b>Round ${series.results.length + 1} / 3 · ${score} / ${SHOWCASE.pass} points</b>`
            : `<h2>${series.cancelled ? "Series cancelled" : series.passed ? "Family trophy earned!" : "Another plan, another try"}</h2><p>${score} / ${SHOWCASE.pass} points</p>${series.results.map((r, i) => `<p>Round ${i + 1}: ${h(st.herd.find((a) => a.id === r.who)?.name || r.who)} · Place ${r.place} · +${r.points} points</p>`).join("")}`,
        ),
      );
    }
    if (!series || series.finishedAt != null) {
      if (!status.ready)
        panel.append(
          area(
            "d3-copy",
            `Prepare your family: Generation ${status.generations}/3 · Trial clears ${status.clears}/9 · Active runners ${status.active}/2. You can raise another foal from a retired parent.`,
          ),
        );
      panel.append(
        area(
          "d3-small",
          c.showcase.completedAt != null
            ? "Your trophy is saved. Replays let you improve your score; the first-completion reward is already collected."
            : `First completion: a family trophy and ${SHOWCASE.firstReward} coins. The journal has a separate, one-time milestone.`,
        ),
      );
      footer.append(
        button(
          "start-showcase",
          "club-cup",
          series ? "Start a new series" : "Start the Showcase",
          () => run(() => game.startShowcase()),
          { intent: "action", disabled: !status.ready || !!st.training },
        ),
      );
    } else {
      const trial = TRIALS.find(
        (t) => t.id === SHOWCASE.rounds[series.results.length],
      );
      panel.append(
        area(
          "d3-copy",
          `${h(trial.name || trial.title)} · ${trial.need.map(([s, n]) => `${STAT_NAMES[s]} ${n}`).join(" / ")}<br>Choose a runner. Preparation and mood affect their chances.`,
        ),
      );
      for (const a of st.herd.filter((x) => !x.retired)) {
        const odds = game.preparation(a, trial, trial.style),
          eligible = game.canEnterShowcase(a.id);
        panel.append(
          button(
            `showcase-runner-${a.id}`,
            `cut-${a.cut || a.coat}`,
            `${a.name} · ${Math.round(odds.top3)}% Top 3 with ${trial.style}${eligible ? "" : " · Use your other runner this round"}`,
            () => run(() => game.select(a.id)),
            {
              disabled: !eligible,
              className: a.id === game.selected().id ? "selected" : "",
            },
          ),
        );
      }
      footer.append(
        button(
          "showcase-race",
          "flag",
          st.training
            ? "Finish training first"
            : `${game.selected().name} · Race round ${series.results.length + 1}`,
          () => {
            if (game.target("showcase")) startRace();
          },
          {
            intent: "action",
            disabled: !!st.training || !game.canEnterShowcase(),
          },
        ),
      );
      panel.append(
        button(
          "showcase-prepare",
          "btn-training",
          "Prepare this runner",
          () => {
            game.target("showcase");
            goView("train");
          },
        ),
      );
      panel.append(
        button(
          "cancel-showcase",
          "ui:nav-home",
          "End this series · keep my alpacas",
          () => run(() => game.cancelShowcase()),
        ),
      );
      panel.append(
        area(
          "d3-small",
          "Retirement is paused during a series. Finish or end the series to retire a runner.",
        ),
      );
    }
    panel.append(
      button("showcase-family", "breed-heart", "Plan my family", () =>
        goView("lineage"),
      ),
    );
    if (c.showcase.history.length)
      panel.append(
        area(
          "d3-small",
          `Completed series: ${c.showcase.history.length} · Best score: ${Math.max(...c.showcase.history.map((r) => r.score || 0))} / 15`,
        ),
      );
    return true;
  }
  return false;
}

export function appendFamilyPlan(ui) {
  const { st, game, panel, area, button, escape: h, run } = ui,
    a = game.selected();
  const active = st.herd.filter((x) => !x.retired).length;
  panel.append(
    area(
      "d3-copy",
      `Active runners: ${active} / ${game.progression().activeStalls}. ${active >= game.progression().activeStalls ? "All stalls are full. Finish a career and retire a runner before raising another foal." : "A retired parent can raise another foal while your other runners keep racing."}`,
    ),
  );
  panel.append(
    area(
      "d3-small",
      `A plan for ${h(a.name)}${a.retired ? "'s next foal" : ""}. Choose a direction; it does not lock training or guarantee a result.`,
    ),
  );
  for (const plan of FAMILY_PLANS)
    panel.append(
      button(
        `family-plan-${plan.id}`,
        `train-${plan.id === "sprint" ? "speed" : "stamina"}`,
        `${plan.title} · ${plan.stats.map((s) => STAT_NAMES[s]).join(" + ")}`,
        () => run(() => game.planFamily(plan.id)),
        {
          className:
            st.d3.content.familyPlans[a.id] === plan.id ? "selected" : "",
        },
      ),
    );
}

export function appendSpotlight(ui) {
  const { st, game, panel, area, button, escape: h, run, goView } = ui;
  const today = spotlightTrial(game.now()),
    tomorrow = spotlightTrial(game.now() + 86400000);
  const paid = !!st.d3.daily[bangkokDay(game.now())];
  panel.append(
    area(
      "d3-content-card",
      `<h2>Today's Spotlight</h2><p>${h(today.title)} · ${paid ? "Bonus collected" : "First Top 3: +150 coins"}</p><p>Tomorrow: ${h(tomorrow.title)}. Normal Trials stay open.</p>`,
    ),
  );
  panel.append(
    button("spotlight", "club-cup", "Prepare today's Spotlight", () => {
      if (run(() => game.target(today.id))) goView("career");
    }),
  );
}
