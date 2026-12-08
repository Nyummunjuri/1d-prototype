import { mockAd } from "../ui/live-ui.js";
import { passXP, settleTrainingProgress } from "./live-rewards.js";
import { scoutAction } from "./scout-goals.js";
import { COAT_CATALOG } from "../scenes/alpaca/model.js";
import { n_ } from "../scenes/ranch.js";
import {
  encodeOriginalSave,
  writeOriginalSave,
} from "../state/original-save.js";
import { createOriginalOnboarding } from "../ui/original-onboarding.js";
import { M, ao, _v } from "../ui/components.js";
import { trainingDurationMs } from "../data/training.js";

// Native screens own actions. This adapter persists their results and provides
// lesson/unlock metadata; it never substitutes D3 gameplay or reward formulas.
export function createOriginalSession(ctx, storage, key, loaded) {
  const { st, ranch, S } = ctx;
  // Keep the original start and cost when resuming an older, longer timer.
  // A result already paid stays intact so reopening cannot grant it twice.
  if (st.training && !st.training.paid)
    st.training.ms = Math.min(st.training.ms, trainingDurationMs(st));
  let active = false,
    signature = "",
    warned = false,
    herdKey = "";
  const pool = [...ranch.herd];
  const download = (raw, name) => {
    const url = URL.createObjectURL(
      new Blob([raw], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  function syncHerd() {
    const next = st.herd.map((a) => a.id + ":" + a.coat).join("|");
    if (next === herdKey) return;
    herdKey = next;
    for (const actor of pool) {
      ranch.scene.remove(actor.lo.root);
      if (actor.hi) ranch.scene.remove(actor.hi.root);
    }
    const used = new Set();
    ranch.herd = st.herd.map((a, index) => {
      let actor = pool.find((x) => x.num === a.coat && !used.has(x));
      if (!actor) {
        actor = new n_(
          ranch,
          a.id,
          -2 + (index % 4),
          2 + Math.floor(index / 4),
          "a",
          a.coat,
        );
        pool.push(actor);
      }
      used.add(actor);
      actor.originalId = a.id;
      ranch.scene.add(actor.cur.root);
      return actor;
    });
    ranch.hero = ranch.herd[0];
    if (!ranch.herd.includes(ranch.sel)) ranch.dropSel();
    S.ownedCoats = new Set(st.herd.map((a) => a.coat));
  }
  syncHerd();
  const guide = createOriginalOnboarding(ctx);
  // Original Home's three decorative buttons only bounced; their actual native
  // popups already exist. Connect them so the teaching sequence can reach them.
  for (const [selector, route] of [
    [".hw-task", "missions"],
    [".hw-mail", "mail"],
    [".hw-gift", "gift"],
  ])
    ctx.home.root
      .querySelector(selector)
      ?.addEventListener("click", () => ctx.go(route));
  function save(force = false, fromMenu = false) {
    if ((!active && !fromMenu) || loaded.blocked) return false;
    st.plots = ctx.fields.snapshot();
    // Clock samples are not progress. Persist action/timer checkpoints, not every idle frame.
    const stateSignature = JSON.stringify(st, (key, value) =>
      key === "lastNow" ? undefined : value,
    );
    if (!force && signature === stateSignature) return true;
    try {
      writeOriginalSave(
        storage,
        encodeOriginalSave(st, COAT_CATALOG, ctx.now()),
        key,
      );
      signature = stateSignature;
      warned = false;
      return true;
    } catch {
      if (!warned)
        ctx.home.toast(
          "Could not save. Keep this tab open and export a backup from the main menu.",
        );
      warned = true;
      return false;
    }
  }
  ctx.race.ui.rewardAd = () => {const prize=st.lastRacePrize;if(!prize||prize.doubled||prize.amount<=0)return;mockAd(ctx,'race','Double your race prize?','ui/coin',()=>{prize.doubled=true;st.coins+=prize.amount;ctx.race.ui.result.querySelector('.x-double')?.remove();},()=>st.lastRacePrize===prize&&!prize.doubled);};
  const settled = new WeakSet();
  ctx.race.settleOriginal = (spec, place, amount) => {
    if (settled.has(ctx.race.sim)) return 0;
    settled.add(ctx.race.sim);
    passXP(st,20);
    st.lastRacePrize={id:Date.now(),amount,doubled:false};
    if (place <= 3) { scoutAction(st, "wins"); if (ctx.race.way === "Headline") scoutAction(st, "headline"); }
    spec.after?.(place);
    st.coins += amount;
    st.original.lessons.raced = true;
    _v(st);
    guide.observe();
    save(true);
    return amount;
  };
  const click = () =>
    queueMicrotask(() => {
      if (active) {
        guide.observe();
        save();
      }
    });
  document.addEventListener("click", click);
  window.addEventListener("pagehide", () => save(true));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) save(true);
  });
  setInterval(() => {
    if (!active) return;
    settleTrainingProgress(st);
    guide.observe();
    syncHerd();
    save();
  }, 750);
  return {
    save,
    guide,
    get active() {
      return active;
    },
    selected: () => ctx.who(),
    returnFromShearing(id) {
      // The shed renders a separate model. Rejoin with the owned ranch actor,
      // awake and on the walkable path, rather than its old/off-camera nap spot.
      // An active training job still owns that actor's movement.
      if (st.training?.who === id && !st.training.paid) return;
      const actor = ranch.herd.find((a) => a.originalId === id);
      if (!actor) return;
      actor.update(0, ranch.herd); // Release a finished native training hook first.
      actor.stand();
      actor.up = ranch.t;
      actor.held = actor.hurry = false;
      actor.x = -4.4;
      actor.z = 1.1;
      actor.yaw = Math.PI / 2;
      actor.goal = [-1.7, 1.1];
      actor.wait = 0;
      actor.vis = actor.cur.root.visible = true;
      if (actor.cur.root.parent !== ranch.scene)
        ranch.scene.add(actor.cur.root);
      actor.place();
    },
    start() {
      if (loaded.blocked) {
        this.options();
        return false;
      }
      active = true;
      st.original.started = true;
      guide.start();
      save(true);
      return true;
    },
    suspend() {
      save(true);
      active = false;
      guide.stop();
    },
    allowRoute: (route) => !active || guide.allowRoute(route),
    routeChanged(route) {
      ctx.originalRoute = route;
      guide.routeChanged(route);
      save();
    },
    options() {
      ctx.popup((panel, close) => {
        panel.append(
          M(
            "div",
            "fx-pophead",
            loaded.blocked ? "Saved ranch needs attention" : "Saved ranch",
          ),
        );
        panel.append(
          M(
            "p",
            "fx-popt",
            loaded.blocked
              ? "Your saved file is kept. Export it before starting a new ranch."
              : "Progress saves automatically on this device.",
          ),
        );
        panel.append(
          ao("Export backup", () =>
            download(
              loaded.blocked
                ? loaded.raw
                : encodeOriginalSave(st, COAT_CATALOG, ctx.now()),
              "alpaca-go-original-save.json",
            ),
          ),
        );
        if (!loaded.blocked)
          panel.append(
            ao(
              st.original.hints ? "Pause hints" : "Resume hints",
              () => {
                st.original.hints = !st.original.hints;
                save(true, true);
                close();
              },
              "plain",
            ),
          );
      }, "small");
    },
  };
}
