import {
  SPECIES,
  FOODS,
  SETTINGS,
  moodFor,
  ingredientTarget,
  hasPond,
} from "./model.js";
import { BALANCE as B, dayInfo, weekNumber } from "./balance.js";
import { STATIONS } from "./model.js";
import {
  INGREDIENTS,
  ingredientById,
  unlockedIngredients,
} from "./kitchen-layout.js";
import { icon, EVENT_ART, BOOST_ART } from "./icons.js";

// UI owns its DOM cache. Model values are sampled at 20 Hz; input feedback is immediate.
export function createHud({
  root,
  game,
  view,
  orderButtons,
  animalButtons,
  mapDots,
  renderOverlay,
}) {
  const elements = new Map(),
    values = new WeakMap(),
    labelSizes = new WeakMap(),
    poopButtons = new Map(),
    candyButtons = [];
  let writes = 0,
    width = 0,
    height = 0,
    positionedMapTram = null;
  const $ = (id) => {
    if (!elements.has(id)) elements.set(id, document.getElementById(id));
    return elements.get(id);
  };
  function put(el, key, value, apply) {
    let cache = values.get(el);
    if (!cache) {
      cache = new Map();
      values.set(el, cache);
    }
    if (cache.get(key) === value) return;
    cache.set(key, value);
    apply(value);
    writes++;
  }
  const text = (el, value) =>
    put(el, "text", String(value), (v) => (el.textContent = v));
  const html = (el, value) => put(el, "html", value, (v) => (el.innerHTML = v));
  const style = (el, key, value) =>
    put(el, "style:" + key, value, (v) =>
      key.startsWith("--") ? el.style.setProperty(key, v) : (el.style[key] = v),
    );
  const attr = (el, key, value) =>
    put(el, "attr:" + key, String(value), (v) => el.setAttribute(key, v));
  const prop = (el, key, value) =>
    put(el, "prop:" + key, value, (v) => (el[key] = v));
  const toggle = (el, key, value) => {
    value = !!value;
    if (el.classList.contains(key) !== value) {
      el.classList.toggle(key, value);
      writes++;
    }
  };
  const percent = (n) => (n * 100).toFixed(2) + "%";
  let audienceUntil = 0,
    audienceDownUntil = 0;
  const audienceSeen = new Map();
  // 2.10.3 · recipe hints on order bubbles: ingredient(s) + the station that makes it
  const RECIPE_ICONS = {
    steak: ["raw", "grill"],
    chicken: ["raw-chicken", "grill"],
    corn: ["raw-corn", "grill"],
    fish: ["raw-fish", "board-tight", "grill"],
    leaves: ["leaves", "board-tight"],
    carrot: ["raw-carrot", "board-tight"],
    vegetables: ["vegetables", "board-tight"],
    salad: ["salad", "board-tight"],
    "smoothie-banana": ["banana", "blender"],
    "smoothie-apple": ["apple", "blender"],
    "smoothie-orange": ["orange", "blender"],
    smoothie: ["banana", "apple", "orange"],
  };
  const fillScale = (el, value) =>
    style(
      el,
      "transform",
      "scaleX(" + Math.max(0, Math.min(1, value)).toFixed(4) + ")",
    );
  const moodIcon = (m) => (m === "show" ? "star" : m);
  const meterId = { grill: "cook-meter", binder: "bind-meter", blender: "blend-meter" };
  const stations = Object.keys(STATIONS).map((id) => ({
    id,
    el: $(id),
    badge: $(id).querySelector(".action-badge"),
    meter: $(meterId[id]),
    fill: $(meterId[id]).firstElementChild,
  }));
  const trays = Array.from({ length: 4 }, (_, i) => i).map((i) => ({
    el: $("plate-" + i),
    badge: $("plate-" + i).querySelector(".plate-badge"),
  }));
  const orders = orderButtons.map((el, i) => ({
    el,
    bubble: el.querySelector(".bubble"),
    bar: el.querySelector(".patience i"),
    patience: el.querySelector(".patience"),
    target: animalButtons[i],
    dot: mapDots[i],
  }));
  const anchors = Object.entries(view.anchors).map(([id, anchor]) => ({
    id,
    anchor,
    el: $(id),
  }));
  for (const a of anchors) {
    const { id, el } = a;
    const ingredient = !!ingredientById(id);
    a.w =
      (id === "grill" ? 30 : id === "food-crate" ? 15 : id.startsWith("plate") ? 21 : ingredient ? 20 : id === "blender" ? 18 : 24) / 100;
    a.h =
      (id.startsWith("plate") || id === "food-crate" || ingredient ? 7 : id === "binder" ? 8 : id === "blender" ? 10 : 8.5) / 100;
    style(
      el,
      "width",
      id === "grill"
        ? "30%"
        : id === "food-crate"
          ? "15%"
        : id.startsWith("plate")
          ? "21%"
          : ingredient
            ? "20%"
            : id === "blender"
              ? "18%"
              : "24%",
    );
    style(
      el,
      "height",
      id.startsWith("plate") || id === "food-crate"
        ? "7%"
        : ingredient
          ? "7%"
          : id === "binder"
            ? "8%"
            : id === "blender"
              ? "10%"
              : "8.5%",
    );
  }
  function sync() {
    text($("coins"), game.mode === "playing" ? game.displayCoins : game.coins);
    const sec = Math.ceil(game.inPrep ? game.prep : game.time);
    text(
      $("timer"),
      Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"),
    );
    text($("rating"), game.stars);
    const info = dayInfo(game.round);
    html(
      $("round-number"),
      info.short + (game.event ? " " + icon(EVENT_ART[game.event]) : ""),
    );
    attr($("round-info"), "aria-label", info.name + ", week " + weekNumber(game.round));
    // Prep banner: the depot countdown with a Go button.
    prop($("prep-banner"), "hidden", !game.inPrep);
    if (game.inPrep) {
      const left = Math.ceil(game.prep);
      text($("prep-left"), "0:" + String(left).padStart(2, "0"));
    }
    toggle(root, "prepping", game.inPrep);
    text($("served"), game.served);
    prop(
      $("active-boost"),
      "hidden",
      !game.activeBoost || game.mode !== "playing",
    );
    html(
      $("active-boost"),
      game.activeBoost ? icon(BOOST_ART[game.activeBoost]) : "",
    );
    attr(
      $("active-boost"),
      "aria-label",
      game.activeBoost
        ? B.boosts[game.activeBoost].name +
            ": " +
            B.boosts[game.activeBoost].detail
        : "No boost",
    );
    fillScale($("progress-fill"), game.elapsed / game.dayLength);
    // 2.10.3 · the day's progress lives in the timer pill at the top
    fillScale($("timer-fill"), game.elapsed / game.dayLength);
    toggle($("timer-pill"), "urgent", game.mode === "playing" && game.started && !game.inPrep && game.time <= 10 && game.time > 0);
    toggle(root, "traveling", game.travel > 0);
    for (const { id, el, badge, meter, fill } of stations) {
      const status = game[id],
        food =
          game[id + "Food"] ||
          game.pantry[id] ||
          { grill: "steak", binder: "leaves", blender: "smoothie" }[id],
        total = game.foodSeconds(food),
        progress = game[STATIONS[id]];
      toggle(meter, "visible", status !== "empty");
      toggle(
        meter,
        "burn-warning",
        id === "grill" && ["ready", "burnt", "flip"].includes(status),
      );
      fillScale(
        fill,
        status === "flip"
          ? 1 - game.burn / B.flipSeconds
          : id === "grill" && status === "ready"
          ? 1 - game.burn / game.burnSeconds(game.grillFood)
          : status === "burnt"
            ? 1
            : progress / total,
      );
      prop(badge, "hidden", status === "empty");
      // 2.9 · flip the corn / tap fast to chop
      const symbol =
        status === "burnt"
          ? "trash"
          : status === "ready"
            ? "check"
            : status === "flip"
              ? "replay"
              : status === "chop"
                ? "knife"
                : status === "blend"
                  ? "blender"
                  : "clock";
      toggle(el, "needs-flip", status === "flip");
      toggle(el, "needs-chop", status === "chop");
      html(badge, icon(symbol));
      attr(badge, "data-icon", symbol);
      // the cooking clock sweeps a coloured ring as the food cooks
      style(
        badge,
        "--p",
        symbol === "clock" ? Math.min(1, progress / total).toFixed(3) : "0",
      );
      toggle(
        el,
        "destination",
        status === "empty" && game.held && FOODS[game.held]?.station === id,
      );
      toggle(el, "has-food", status !== "empty");
    }
    trays.forEach(({ el, badge }, i) => {
      const food = game.plates[i];
      el.hidden = i >= game.plates.length;
      toggle(el, "filled", !!food);
      toggle(el, "has-food", !!food);
      text(badge, ""); // 2.10.3: no arrows on tray food
      attr(
        el,
        "aria-label",
        food
          ? (food === "fillet"
              ? "Tap raw fish skewer to grill from tray "
              : "Serve " + food + " from tray ") +
              (i + 1)
          : "Empty holding tray " + (i + 1),
      );
    });
    attr(
      $("raw-steak"),
      "aria-label",
      "Drag " +
        game.pantry.grill +
        " to " +
        (ingredientTarget(game.pantry.grill) === "binder"
          ? "preparation board"
          : "grill"),
    );
    attr(
      $("leaves"),
      "aria-label",
      "Drag " + game.pantry.binder + " to preparation board",
    );
    const fishRecipe = game.pantry.grill === "fish";
    prop($("recipe-hint"), "hidden", true);
    html(
      $("recipe-hint"),
      game.held
        ? icon(FOODS[game.held].raw) +
            " › " +
            icon(FOODS[game.held].station === "grill" ? "fire" : "bundle")
        : fishRecipe
          ? icon("fish") + " <span>Prep → Grill</span> " + icon("fire")
          : "",
    );
    const owned = game.owned;
    prop($("pantry"), "hidden", true);
    const sources = unlockedIngredients(game);
    for (const item of INGREDIENTS) {
      const el = $(item.id),
        visible = sources.includes(item);
      prop(el, "hidden", !visible);
      style(el, "width", Math.min(22, 92 / sources.length) + "%");
      style(el, "height", "44px");
      attr(el, "aria-label", "Tap or drag " + item.food);
      toggle(
        el,
        "first-tap",
        item.food === "steak" && game.round === 1 && !game.started,
      );
    }
    prop($("hay"), "disabled", game.animalCounts[1] === 0 || !game.active);
    attr($("hay"), "data-locked", String(game.animalCounts[1] === 0));
    attr(
      $("hay"),
      "aria-label",
      game.animalCounts[1] ? "Take hay" : "Hay · add zebras to unlock",
    );
    const water = game.orders[game.station],
      pond = hasPond(game.station),
      value = pond ? water.waterClean : water.waterLevel;
    prop($("water-care"), "hidden", !B.care.water || game.mode !== "playing" || game.travel > 0);
    prop($("water-care"), "disabled", !game.active || water.waterTask > 0);
    toggle($("water-care"), "needs-care", value < 0.35);
    toggle($("water-care"), "working", water.waterTask > 0);
    text($("water-value"), Math.round(value * 100) + "%");
    text(
      $("water-action"),
      water.waterTask > 0
        ? pond
          ? "Cleaning"
          : "Filling"
        : pond
          ? "Clean pond"
          : "Refill",
    );
    attr(
      $("water-care"),
      "aria-label",
      (pond ? "Clean pond" : "Refill drinking water") +
        ", " +
        Math.round(value * 100) +
        "%",
    );
    fillScale(
      $("water-fill"),
      water.waterTask > 0 ? 1 - water.waterTask / water.waterDuration : value,
    );
    toggle($("raw-steak"), "selected", game.held === game.pantry.grill);
    toggle($("leaves"), "selected", game.held === game.pantry.binder);
    orders.forEach(({ el, bubble, bar, patience, target, dot }, i) => {
      const o = game.orders[i],
        eating = !!o.feed,
        isOwned = game.animalCounts[i] > 0,
        mood = o.active ? moodFor(o.patience / o.maxPatience) : o.reaction,
        symbol =
          o.reactionLeft > 0
            ? moodIcon(o.reaction)
            : o.active
              ? o.food
              : "clock";
      // 2.9 · a two-dish order shows the second dish as a small side bubble
      const combo = o.active && o.reactionLeft <= 0 && o.extra;
      // 2.10.3 · how to make it, as small icons under the dish (instead of a walkthrough)
      const how = null; // 2.12.5 · recipe icons removed: a ghost hand walks each new dish once instead
      html(
        bubble,
        icon(symbol) +
          (combo ? `<span class="combo-extra">${icon(o.extra)}</span>` : "") +
          (how ? `<span class="recipe">${how.map((n) => icon(n)).join("")}</span>` : ""),
      );
      attr(bubble, "data-food", symbol);
      toggle(el, "combo", !!combo);
      prop(
        el,
        "hidden",
        !isOwned || eating || (!o.active && o.reactionLeft === 0),
      );
      prop(target, "hidden", !isOwned);
      prop(dot, "hidden", !isOwned);
      attr(el, "data-mood", mood || "");
      toggle(el, "neighbor", i !== game.station);
      fillScale(bar, o.patience / o.maxPatience);
      style(
        bar,
        "background",
        mood === "show"
          ? "linear-gradient(90deg,#ffe95b,#ffbd29)"
          : mood === "happy"
            ? "linear-gradient(90deg,#8bea53,#31bf58)"
            : mood === "angry"
              ? "#fa655f"
              : "linear-gradient(90deg,#ffd85c,#f9943e)",
      );
      style(patience, "opacity", o.active ? "1" : "0");
      toggle(dot, "active", i === game.station);
      toggle(dot, "rat", !!game.rat && !game.rat.done && game.rat.station === i);
      style(
        dot,
        "background",
        o.dirty ? "#f76762" : o.active ? "#ffd440" : "#8adcb1",
      );
      const a = (owned.indexOf(i) / owned.length) * Math.PI * 2;
      style(dot, "left", percent(0.5 + 0.34 * Math.sin(a)));
      style(dot, "top", percent(0.5 - 0.34 * Math.cos(a)));
      style(dot, "right", "auto");
      style(dot, "bottom", "auto");
    });
    syncLive();
    const o = game.orders[game.station];
    // 2.14.5 · the income pill lingers 3.5 s after the crowd recovers or the tram moves on,
    // and turns red with a down arrow while the crowd is shrinking
    {
      const now = performance.now(),
        want = o.dirty || o.visitors <= 0.99,
        prev = audienceSeen.get(game.station);
      if (want) audienceUntil = now + 3500;
      if (prev !== undefined && o.visitors < prev - 0.0005) audienceDownUntil = now + 1400;
      audienceSeen.set(game.station, o.visitors);
      prop($("audience"), "hidden", !want && now > audienceUntil);
      toggle($("audience"), "down", now < audienceDownUntil);
    }
    html(
      $("audience"),
      icon("run") +
        "<b>" +
        Math.round(o.visitors * 100) +
        "%</b><small>Income ×" +
        (0.4 + 0.6 * o.visitors).toFixed(2) +
        "</small>",
    );
    for (const id of ["left", "right"])
      prop($(id), "disabled", game.travel > 0 || !game.active);
    // 2.8.15 · peek bubbles on the arrows: what the nearest hungry cage that way wants
    {
      const owned = game.owned,
        n = owned.length,
        at = owned.indexOf(game.station);
      for (const [id, dir, steps] of [["right", 1, Math.ceil((n - 1) / 2)], ["left", -1, Math.floor((n - 1) / 2)]]) {
        let peek = $(id).querySelector(".arrow-peek");
        if (!peek) {
          peek = document.createElement("span");
          peek.className = "arrow-peek";
          peek.innerHTML = '<i></i><em></em>';
          $(id).append(peek);
        }
        const hungry = [];
        for (let k = 1; k <= steps; k++) {
          const i = owned[(at + dir * k + n * 2) % n],
            o = game.orders[i];
          if (o?.active && !o.feed) hungry.push(o);
        }
        const show = game.mode === "playing" && game.active && !game.inPrep && hungry.length > 0;
        toggle(peek, "show", show);
        if (!show) continue;
        const o = hungry[0],
          left = o.patience / o.maxPatience;
        html(peek.firstChild, icon(o.food));
        text(peek.lastChild, hungry.length > 1 ? "+" + (hungry.length - 1) : "");
        attr(peek, "data-mood", left > 0.5 ? "ok" : left > 0.25 ? "warn" : "late");
        // 2.14.3 · the ring drains with the animal's patience (quantised so the style rarely changes)
        style(peek, "--left", (Math.round(Math.max(0, left) * 60) / 60).toFixed(3));
      }
    }
    renderOverlay();
    // Shop changes replace the overlay while the static 3D scene does not redraw.
    if (
      game.mode === "upgrades" &&
      document.getElementById("mini-tram") !== positionedMapTram
    )
      layout();
  }
  // ---- 2.7 LiveOps HUD: ad extension, mini tram boxes, chef rat, event chips ----
  const clockText = (ms) => {
    const t = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
  };
  function syncLive() {
    const live = game.meta?.live,
      playing = game.mode === "playing";
    if (!live) return;
    prop($("extend-time"), "hidden", !game.canExtend);
    prop($("blender"), "hidden", !(game.shelfFruits.length || game.blender !== "empty"));
    // 2.9 · cookie jar (from day 7): glows when the animal here is free for a treat
    prop($("cookie-jar"), "hidden", !game.cookiesUnlocked || game.mode !== "playing" || game.inPrep);
    text($("cookie-left"), game.cookiesLeft);
    toggle($("cookie-jar"), "can-treat", game.canTreat());
    toggle($("cookie-jar"), "empty", !game.cookiesLeft);
    text($("extend-left"), live.adsLeft + " left today");
    // 2.10.3 · fruit shelf under the counter and the blender gauge
    {
      const shelf = game.mode === "playing" ? game.shelfFruits : [];
      $("fruit-shelf").hidden = !shelf.length;
      for (const f of ["banana", "apple", "orange"]) {
        const b = $("fruit-" + f);
        b.hidden = !shelf.includes(f);
        toggle(b, "in-jug", game.fruits.includes(f));
      }
      const g = $("blend-gauge"),
        on = game.mode === "playing" && game.blender === "blend";
      g.hidden = !on;
      if (on) {
        const zone = game.blendZone;
        const z = g.querySelector(".zone");
        style(z, "display", zone ? "block" : "none");
        if (zone) (style(z, "left", percent(zone[0])), style(z, "width", percent(zone[1] - zone[0])));
        const key = game.fruits.join(",");
        if (g.dataset.jug !== key) {
          g.dataset.jug = key;
          html(g.querySelector(".jug"), game.fruits.map((f) => icon(f)).join(""));
        }
      }
    }
    // 2.10 · the food crate on the tray rail is its own tap target
    $("food-crate").hidden = !(view.crateReady && playing && !game.inPrep);
    // Event chips: never more than two at once.
    const chips = [];
    if (game.rat || live.michelinActive)
      chips.push(
        '<span class="live-chip chef">' + icon("chef") + "<b>" + clockText(live.d.michelin.endAt - live.now()) + "</b><small>Lv" + Math.min(5, live.d.michelin.level + 1) + "</small></span>",
      );
    if (live.schoolActive)
      chips.push('<span class="live-chip candy">' + icon("lollipop") + "<b>" + live.d.school.candy + "</b></span>");
    if (live.raceActive && chips.length < 2) {
      const r = live.d.race;
      chips.push(
        '<span class="live-chip race">' + icon("race") + "<b>" + r.paws + "/" + B.live.race.targets[r.round] + "</b><small>#" + (live.standings().findIndex((x) => x.player) + 1) + "</small></span>",
      );
    }
    html($("live-chips"), playing ? chips.slice(0, 2).join("") : "");
    // Chef Rat request: a glass bubble like the animals', every dish at once.
    const rat = game.rat,
      ratEl = $("chef-rat");
    prop(ratEl, "hidden", !playing || !rat || rat.done);
    if (rat && !rat.done) {
      text($("rat-level"), "Lv" + (rat.level + 1));
      const left = {};
      rat.dishes.forEach((f, k) => {
        if (!rat.served.includes(k)) left[f] = (left[f] || 0) + 1;
      });
      html(
        $("rat-dishes"),
        Object.entries(left)
          .map(([f, n]) => "<i>" + icon(f) + (n > 1 ? "<b>×" + n + "</b>" : "") + "</i>")
          .join(""),
      );
      fillScale($("rat-progress"), rat.served.length / rat.dishes.length);
      toggle(ratEl, "neighbor", rat.station !== game.station);
    }
  }
  function position(el, x, y, anchor = "-50%,-50%") {
    style(el, "left", "0px");
    style(el, "top", "0px");
    style(
      el,
      "transform",
      "translate3d(" +
        (x * width).toFixed(2) +
        "px," +
        (y * height).toFixed(2) +
        "px,0) translate(" +
        anchor +
        ")",
    );
  }
  function layout() {
    if (game.mode === "upgrades") {
      const map = view.mapPositions(),
        p = map.tram,
        el = document.getElementById("mini-tram");
      positionedMapTram = el;
      if (el) {
        style(el, "visibility", p?.visible ? "visible" : "hidden");
        if (p) position(el, p.x, p.y);
      }
      const placed = [];
      const sprites = [...(map.pens || []), p]
        .filter((point) => point?.visible)
        .map((point) => ({
          x: point.x - 0.06,
          y: point.y - 0.035,
          w: 0.12,
          h: 0.07,
        }));
      const overlap = (a, b) =>
        Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
        Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      for (const z of map.zones) {
        const label = document.getElementById("zone-" + z.id);
        if (!label) continue;
        style(label, "visibility", z.visible ? "visible" : "hidden");
        if (!z.visible) continue;
        let size = labelSizes.get(label);
        if (!size || size.viewport !== width) {
          size = {
            w: label.offsetWidth / width,
            h: label.offsetHeight / height,
            viewport: width,
          };
          labelSizes.set(label, size);
        }
        const dy = z.y < 0.48 ? -0.05 : 0.05;
        const candidates = [
          [0, dy],
          [0, -dy],
          [-0.12, 0],
          [0.12, 0],
          [0, dy * 1.8],
          [0, -dy * 1.8],
        ];
        let best = null;
        for (let i = 0; i < candidates.length; i++) {
          const [dx, offset] = candidates[i],
            x = Math.max(
              size.w / 2 + 0.03,
              Math.min(0.97 - size.w / 2, z.x + dx),
            ),
            y = Math.max(0.29, Math.min(0.66, z.y + offset)),
            rect = {
              x: x - size.w / 2,
              y: y - size.h / 2,
              w: size.w,
              h: size.h,
            };
          const score =
            [...sprites, ...placed].reduce(
              (sum, r) => sum + overlap(rect, r),
              0,
            ) *
              10000 +
            i;
          if (!best || score < best.score) best = { x, y, rect, score };
        }
        placed.push(best.rect);
        position(label, best.x, best.y);
      }
      for (const f of map.facilities || []) {
        const pin = document.getElementById("fac-pin-" + f.type),
          hit = document.getElementById("fac-hit-" + f.type);
        if (!pin) continue;
        style(pin, "visibility", f.visible ? "visible" : "hidden");
        if (f.visible) position(pin, f.x, f.y, "-50%,-100%");
        if (hit) {
          style(hit, "visibility", f.base?.visible ? "visible" : "hidden");
          if (f.base?.visible) position(hit, f.base.x, f.base.y);
        }
        // 2.13 · coins waiting in the shop: a coin bubble to tap; full = it bounces
        const m = game.meta,
          stored = m ? m.facilityStored(f.type) : 0;
        toggle(pin, "has-coins", stored > 0);
        toggle(pin, "full", !!m?.facilityFull(f.type));
      }
      const active = document.getElementById("zone-savanna");
      if (active) {
        style(active, "visibility", map.active.visible ? "visible" : "hidden");
        if (map.active.visible) position(active, map.active.x, map.active.y);
      }
      return;
    }
    // 2.14.6 · kitchen controls stay inside the screen (no hit area past an edge), and
    // they wait out the camera flight from the globe instead of sliding past the edge
    // 2.14.7 · also while the day-start tour lifts the camera off the kitchen (the fruit
    // shelf and trash used to stay pinned to the bottom edge during the pan)
    const settling = game.mode === "playing" && ((view.blend ?? 0) > 0.02 || (game.tourLift || 0) > 0.02);
    toggle(document.getElementById("game"), "kitchen-settling", settling);
    for (const { el, anchor, w, h } of anchors) {
      const p = view.project(anchor);
      style(el, "left", percent(Math.max(w / 2 + 0.004, Math.min(1 - w / 2 - 0.004, p.x))));
      style(el, "top", percent(Math.min(1 - h / 2 - 0.004, p.y)));
    }
    // 2.14.3 · the fruit shelf and the trash sit right under the counter (tall phones used to
    // leave a big empty gap above them at the very bottom of the screen)
    {
      const board = view.project(view.anchors.binder),
        lowest = 1 - 0.022 - (0.12 * width) / height, // the old spot, 2.2% above the bottom
        // tall phones: a clear gap above the red rail edge, so the shelf never sits on it
        top = Math.min(lowest, board.y + (height / width > 16 / 9 + 0.05 ? 0.058 : 0.08));
      style($("fruit-shelf"), "top", percent(top));
      style($("fruit-shelf"), "bottom", "auto");
      style($("trash"), "top", percent(top + 0.004));
      style($("trash"), "bottom", "auto");
      // 2.14.16 · the active-boost badge rides in the same row, left of the trash
      style($("active-boost"), "top", percent(top + 0.008));
      style($("active-boost"), "bottom", "auto");
    }
    // 2.10.3 · the blender gauge follows the blender and its needle moves every frame
    if (game.blender === "blend") {
      const g = $("blend-gauge"),
        p = view.project(view.anchors.blender);
      style(g, "left", percent(Math.max(0.2, Math.min(0.8, p.x))));
      style(g, "top", percent(p.y - 0.085));
      style(g.querySelector(".needle"), "left", percent(game.gauge));
    }
    const positions = view.orderPositions(),
      targets = view.enclosurePositions();
    const audience = new Map();
    for (const el of $("effects").querySelectorAll("[data-effect-station]")) {
      const station = Number(el.dataset.effectStation);
      let p = positions[station];
      if (el.dataset.effectVisitor !== undefined) {
        if (!audience.has(station))
          audience.set(station, view.audiencePositions(station));
        p = audience.get(station)[Number(el.dataset.effectVisitor)];
        style(el, "--to-x", `${(0.14 - p.x) * width}px`);
        style(el, "--to-y", `${(0.052 - p.y) * height}px`);
      }
      // Keep the projected anchor separate from each effect's CSS transform animation.
      // Otherwise coin-burst replaces translate3d and launches coins from screen (0, 0).
      style(el, "left", "0px");
      style(el, "top", "0px");
      style(
        el,
        "translate",
        `${((p.x + Number(el.dataset.effectDx || 0)) * width).toFixed(2)}px ${((p.y + Number(el.dataset.effectOffset)) * height).toFixed(2)}px`,
      );
      style(el, "visibility", p.x < -0.15 || p.x > 1.15 ? "hidden" : "visible");
    }
    let chefBounds = null;
    const ratAt = game.rat && !game.rat.done ? view.ratAnchor() : null,
      ratVisible = !!ratAt && ratAt.x > 0.04 && ratAt.x < 0.96;
    style($("chef-rat"), "visibility", ratVisible ? "visible" : "hidden");
    if (ratVisible) {
      const el = $("chef-rat"),
        content = values.get($("rat-dishes"))?.get("html"),
        neighbor = game.rat.station !== game.station;
      let size = labelSizes.get(el);
      // Measure only after content, neighbor sizing or viewport changes, not each frame.
      if (!size || size.viewport !== width || size.height !== height || size.content !== content || size.neighbor !== neighbor) {
        size = { w: el.offsetWidth, h: el.offsetHeight, viewport: width, height, content, neighbor };
        labelSizes.set(el, size);
      }
      const margin = Math.max(8, width * 0.03),
        x = Math.max(size.w / 2 + margin, Math.min(width - size.w / 2 - margin, ratAt.x * width)),
        y = Math.max(height * 0.2 + size.h + margin, Math.min(height - margin, ratAt.y * height));
      position(el, x / width, y / height, "-50%,-100%");
      chefBounds = { left: x - size.w / 2, right: x + size.w / 2, top: y - size.h - width * 0.024, bottom: y };
    }
    orders.forEach(({ el, target }, i) => {
      const p = positions[i],
        visible = game.animalCounts[i] > 0 && p.x > -0.14 && p.x < 1.14;
      style(el, "visibility", visible ? "visible" : "hidden");
      style(target, "visibility", visible ? "visible" : "hidden");
      if (!visible) return;
      let x = Math.max(0.045, Math.min(0.955, p.x)) * width;
      const y = Math.max(0.2, p.y) * height;
      if (chefBounds && i === game.station && game.orders[i].active) {
        let size = labelSizes.get(el);
        if (!size || size.viewport !== width || size.height !== height || size.className !== el.className) {
          size = { w: el.offsetWidth, h: el.offsetHeight, viewport: width, height, className: el.className };
          labelSizes.set(el, size);
        }
        if (x + size.w / 2 > chefBounds.left - 8 && x - size.w / 2 < chefBounds.right + 8 && y > chefBounds.top - 8 && y - size.h < chefBounds.bottom + 8) {
          const candidates = [chefBounds.left - 8 - size.w / 2, chefBounds.right + 8 + size.w / 2]
            .filter(c => c - size.w / 2 >= 8 && c + size.w / 2 <= width - 8)
            .sort((a, b) => Math.abs(a - x) - Math.abs(b - x));
          if (candidates.length) x = candidates[0];
        }
      }
      position(el, x / width, y / height, "-50%,-100%");
      style(el, "pointerEvents", game.travel > 0 ? "none" : "auto");
      const a = targets[i];
      position(target, Math.max(0.025, Math.min(0.975, a.x)), a.y);
      style(target, "width", i === game.station ? "27%" : "13%");
      style(target, "height", "18%");
      prop(target, "disabled", !game.active || game.travel > 0);
    });
    const live = game.meta?.live,
      candyCount =
        live && game.active && game.travel === 0 && game.mode === "playing"
          ? live.pile(game.station)
          : 0,
      sweets = candyCount ? view.candyPositions(game, candyCount) : [];
    while (candyButtons.length < sweets.length) {
      const el = document.createElement("button");
      el.className = "candy-target";
      // 2.13.6 · the 3D lollipop is the art; this is only its tap area
      el.setAttribute("aria-label", "Pick up lollipop");
      $("candies").append(el);
      candyButtons.push(el);
    }
    while (candyButtons.length > sweets.length) candyButtons.pop().remove();
    sweets.forEach((p, k) => {
      const el = candyButtons[k];
      el.dataset.candy = k;
      style(el, "--tilt", ((k * 47) % 70) - 35 + "deg");
      // Keep every lollipop on screen and above the counter.
      position(el, Math.max(0.05, Math.min(0.95, p.x)), Math.max(0.3, Math.min(0.56, p.y)));
    });
    const piles =
      game.active && game.travel === 0 ? view.poopPositions(game) : [];
    // Keep care controls in the HUD, clear of animal performances and cleanup targets.
    position($("water-care"), 0.875, 0.255);
    for (const [id, el] of poopButtons)
      if (!piles.some((p) => p.id === id)) {
        el.remove();
        poopButtons.delete(id);
      }
    for (const p of piles) {
      let el = poopButtons.get(p.id);
      if (!el) {
        el = document.createElement("button");
        el.className = "poop-target";
        el.dataset.poop = p.id;
        $("poops").append(el);
        poopButtons.set(p.id, el);
      }
      attr(el, "aria-label", "Clean poop, " + p.hits + " taps remaining");
      text(el, p.hits);
      position(el, p.x, p.y);
    }
  }
  return {
    sync,
    layout,
    resize() {
      width = root.clientWidth;
      height = root.clientHeight;
      layout();
    },
    get writes() {
      return writes;
    },
  };
}
