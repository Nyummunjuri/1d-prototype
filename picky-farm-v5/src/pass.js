/** เควสต์รายวันและ Harvest Pass
 * Extracted from baseline/index.html:1900-1929.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.pass, {
    QPOOL: { enumerable: true, get: () => QPOOL },
    PASS_N: { enumerable: true, get: () => PASS_N },
    PASS_PTS: { enumerable: true, get: () => PASS_PTS },
    PF: { enumerable: true, get: () => PF },
    PP: { enumerable: true, get: () => PP },
    quests: { enumerable: true, get: () => quests },
    questAdd: { enumerable: true, get: () => questAdd },
    passTick: { enumerable: true, get: () => passTick },
    passLvl: { enumerable: true, get: () => passLvl },
    passClaimable: { enumerable: true, get: () => passClaimable },
    rwIcon: { enumerable: true, get: () => rwIcon },
    segH: { enumerable: true, get: () => segH },
    renderPass: { enumerable: true, get: () => renderPass },
  });
  // ================= daily quests + Harvest Pass =================
  const QPOOL = [
    {
      t: "sell",
      n: 20,
      pts: 40,
      ic: "icon_coin",
      txt: "Sell 20",
    },
    {
      t: "plot",
      n: 3,
      pts: 40,
      ic: "icon_star",
      txt: "Finish 3 plots",
    },
    {
      t: "claim",
      n: 1,
      pts: 30,
      ic: "icon_grandma",
      txt: "Grandma's request",
    },
    {
      t: "water",
      n: 6,
      pts: 30,
      ic: "icon_drop",
      txt: "Water 6 times",
    },
    {
      t: "seed",
      n: 1,
      pts: 30,
      ic: "icon_seed",
      txt: "Plant a seed",
    },
    {
      t: "tool",
      n: 1,
      pts: 30,
      ic: "icon_bag",
      txt: "Use a tool",
    },
  ];
  const PASS_N = 15,
    PASS_PTS = 100;
  const PF = [
    {
      energy: 20,
    },
    {
      coins: 40,
    },
    {
      hoe: 1,
    },
    {
      gems: 5,
    },
    {
      seeds: 2,
    },
    {
      energy: 30,
    },
    {
      coins: 80,
    },
    {
      tractor: 1,
    },
    {
      gems: 5,
    },
    {
      seeds: 2,
    },
    {
      energy: 40,
    },
    {
      coins: 120,
    },
    {
      hoe: 2,
    },
    {
      gems: 10,
    },
    {
      seeds: 3,
    },
  ];
  const PP = [
    {
      gems: 10,
    },
    {
      energy: 50,
    },
    {
      seeds: 3,
    },
    {
      coins: 150,
    },
    {
      tractor: 1,
    },
    {
      gems: 15,
    },
    {
      energy: 80,
    },
    {
      hoe: 3,
    },
    {
      coins: 250,
    },
    {
      seeds: 4,
    },
    {
      gems: 20,
    },
    {
      tractor: 2,
    },
    {
      energy: 120,
    },
    {
      coins: 400,
    },
    {
      gems: 40,
    },
  ];
  function quests() {
    const d = new Date().toDateString();
    if (!game.save.S.q || game.save.S.q.day !== d) {
      const p = [...QPOOL].sort(() => Math.random() - 0.5).slice(0, 3);
      game.save.S.q = {
        day: d,
        list: p.map((q) => ({
          ...q,
          got: 0,
          done: false,
        })),
      };
      game.save.saveS();
    }
    return game.save.S.q.list;
  }
  function questAdd(t, n) {
    if (typeof game.save.S === "undefined") return;
    quests().forEach((q) => {
      if (q.t !== t || q.done) return;
      q.got = Math.min(q.n, q.got + n);
      if (q.got >= q.n) {
        q.done = true;
        game.save.S.pass.pts += q.pts;
        passTick();
        if (game.save.SCREEN !== "none")
          game.tray.toast(`${game.art.artIcon("icon_ticket")} +${q.pts}`);
      }
    });
    game.save.saveS();
    if (!game.board.$("passP").hidden) renderPass();
  }
  function passTick() {
    if (!game.save.S.pass.end || Date.now() > game.save.S.pass.end) {
      game.save.S.pass = {
        pts: game.save.S.pass.end ? 0 : game.save.S.pass.pts,
        f: {},
        p: {},
        prem: false,
        end: Date.now() + 30 * game.config.DAY,
      };
    }
  }
  const passLvl = () => Math.min(PASS_N, Math.floor(game.save.S.pass.pts / PASS_PTS));
  const passClaimable = () => {
    if (typeof game.save.S === "undefined" || !game.save.S.pass) return false;
    const l = passLvl();
    for (let k = 0; k < l; k++) {
      if (!game.save.S.pass.f[k]) return true;
      if (game.save.S.pass.prem && !game.save.S.pass.p[k]) return true;
    }
    return false;
  };
  const rwIcon = (r) => {
    const k = Object.keys(r)[0],
      v = r[k],
      ic = {
        energy: game.art.artIcon("icon_energy", "normal"),
        coins: game.art.artIcon("icon_coin"),
        gems: game.art.artIcon("icon_gem"),
        hoe: game.art.artIcon("item_hoe"),
        tractor: game.art.artIcon("item_tractor"),
        seeds: game.art.artIcon("icon_seed"),
      }[k];
    return ic + (k === "hoe" || k === "tractor" || k === "seeds" ? "×" + v : v);
  };
  // the part of a segment hidden under the badges does not count: a little progress is always visible
  const segH = (k) => {
    const f = game.rules.clamp((game.save.S.pass.pts - k * PASS_PTS) / PASS_PTS, 0, 1);
    return f >= 1 ? "100%" : f <= 0 ? "0" : `${(k ? 17 : 0) + f * (k ? 26 : 16)}px`;
  };
  function renderPass() {
    passTick();
    game.board.$("passTm").innerHTML =
      game.art.artIcon("icon_clock") +
      game.shopData
        .fmtT(game.save.S.pass.end - Date.now())
        .replace(/^(\d+):/, (m, h) => (h >= 24 ? Math.floor(h / 24) + "d " + (h % 24) + "h " : m));
    const l = passLvl();
    let h = game.save.S.pass.prem
      ? ""
      : `<button class="price premBuy" data-buy="prem">Unlock Premium · $4.99</button>`;
    for (let k = 0; k < PASS_N; k++) {
      const st = (t, got) =>
        got
          ? "got"
          : k < l && (t === "f" || game.save.S.pass.prem)
            ? "can"
            : t === "p" && !game.save.S.pass.prem
              ? "lock"
              : "";
      h += `<div class="tier"><button class="rw ${st("f", game.save.S.pass.f[k])}" data-t="f" data-k="${k}">${rwIcon(PF[k])}</button><span class="lvc"><span class="seg"><i style="height:${segH(k)}"></i></span><span class="lv ${k < l ? "on" : ""}">${k + 1}</span></span><button class="rw prem ${st("p", game.save.S.pass.p[k])}" data-t="p" data-k="${k}">${rwIcon(PP[k])}</button></div>`;
    }
    game.board.$("passList").innerHTML = h.replace(/^<button[^>]*premBuy[^>]*>[^<]*<\/button>/, "");
    game.board.$("passList").insertAdjacentHTML("beforebegin", "");
    const old = game.board.$("passP").querySelector(".premBuy");
    if (old) old.remove();
    if (!game.save.S.pass.prem)
      game.board
        .$("passList")
        .insertAdjacentHTML(
          "beforebegin",
          `<button class="price premBuy" data-buy="prem">Unlock Premium · $4.99</button>`,
        );
    const inT = game.save.S.pass.pts - l * PASS_PTS;
    game.board.$("passBar").innerHTML =
      l >= PASS_N
        ? "<b>MAX</b>"
        : `${game.art.artIcon("icon_ticket").replace("<svg ", '<svg style="width:20px;height:20px" ')}<span class="bar"><i style="width:${(inT / PASS_PTS) * 100}%"></i></span><b>${inT}/${PASS_PTS}</b>`;
    game.board.$("questRow").innerHTML = quests()
      .map(
        (q) =>
          `<div class="quest${q.done ? " done" : ""}">${game.art.artIcon(q.ic).replace("<svg ", '<svg style="width:26px;height:26px" ')}<div>${q.txt}</div><div class="qb"><i style="width:${(q.got / q.n) * 100}%"></i></div><div>${q.got}/${q.n}</div><div class="pp">${game.art.artIcon("icon_ticket")}+${q.pts}</div></div>`,
      )
      .join("");
    game.progression.metaHud();
  }
  // opening the pass jumps to where you are on the track
  game.board.$("passBtn").onclick = () => {
    renderPass();
    game.board.$("passP").hidden = false;
    const t = game.board.$("passList").children[Math.min(PASS_N - 1, passLvl())];
    t &&
      t.scrollIntoView({
        block: "center",
      });
  };
  game.board.$("passP").addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) {
      if (e.target.id === "passP") game.board.$("passP").hidden = true;
      return;
    }
    if (t.dataset.close !== undefined) {
      game.board.$("passP").hidden = true;
      return;
    }
    if (t.dataset.buy === "prem") {
      game.shop.openPay("prem", t);
      return;
    }
    const tr = t.dataset.t,
      k = +t.dataset.k;
    if (tr == null) return;
    if (!(k < passLvl()) || (tr === "p" && !game.save.S.pass.prem) || game.save.S.pass[tr][k]) {
      t.animate(
        [
          {
            transform: "translateX(-4px)",
          },
          {
            transform: "translateX(4px)",
          },
          {
            transform: "none",
          },
        ],
        {
          duration: 220,
        },
      );
      return;
    }
    game.save.S.pass[tr][k] = 1;
    const r = t.getBoundingClientRect();
    game.rewards.grant((tr === "f" ? PF : PP)[k], r.left + r.width / 2, r.top + r.height / 2);
    game.save.saveS();
    renderPass();
  });

  // ---- CHEAT panel for testing (set CHEAT=false before sending) ----
}
