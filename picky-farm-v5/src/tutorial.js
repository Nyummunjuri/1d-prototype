/** ลำดับมือสอนและ game loop
 * Extracted from baseline/index.html:1549-1584.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.tutorial, {
    hopT: {
      enumerable: true,
      get: () => hopT,
      set: (value) => {
        hopT = value;
      },
    },
    hopScr: {
      enumerable: true,
      get: () => hopScr,
      set: (value) => {
        hopScr = value;
      },
    },
    hopFirst: { enumerable: true, get: () => hopFirst },
    seedTeachStack: { enumerable: true, get: () => seedTeachStack },
    metaTutTarget: { enumerable: true, get: () => metaTutTarget },
    loop: { enumerable: true, get: () => loop },
  });
  // ---- tutorial targets for the meta (ghost hand, no text) ----
  // grandma's wanted veg hops first, then the hand heads for the shop
  let hopT = 0,
    hopScr = "";
  function hopFirst(k) {
    if (hopScr !== game.save.SCREEN) {
      hopScr = game.save.SCREEN;
      hopT = 0;
    }
    const now = performance.now();
    if (!hopT) {
      hopT = now;
      const el = document.querySelector(
        `${game.save.SCREEN === "mk" ? "#balloon" : "#reqCard"} .ri[data-k="${k}"] canvas`,
      );
      if (el) {
        el.animate(
          [
            {
              transform: "none",
            },
            {
              transform: "translateY(-14px) scale(1.18)",
              offset: 0.22,
            },
            {
              transform: "none",
              offset: 0.45,
            },
            {
              transform: "translateY(-9px) scale(1.1)",
              offset: 0.68,
            },
            {
              transform: "none",
            },
          ],
          {
            duration: 1000,
            easing: "ease-out",
          },
        );
        game.audio.sfx(660, 0.08, 0.12, "triangle", 1.2);
      }
    }
    return now - hopT < 1300;
  }
  function seedTeachStack() {
    if (
      game.input.tut.seed ||
      game.board.won ||
      (game.board.state !== "edit" && game.board.state !== "fail")
    )
      return null;
    return document.querySelector(".cw .swap:not(.off)");
  }
  function metaTutTarget() {
    const needK = Object.keys(game.economy.curReq().need).find(
      (k) => !(game.save.S.seeds[k] > 0) && !game.save.S.seen.includes(k),
    );
    if (!game.board.$("shopP").hidden && needK && !game.input.tut.seedBuy) {
      const bt = document.querySelector(`#shopP [data-seedbuy="${needK}"]`);
      if (bt)
        return {
          tap: game.input.elXY(bt),
        };
      const tb = document.querySelector('#shopP .tabs [data-t="seeds"]');
      if (tb)
        return {
          tap: game.input.elXY(tb),
        };
    }
    const fd = document.querySelector(
      "#shopP:not([hidden]) [data-freedeal],#noEnP:not([hidden]) [data-freedeal]",
    );
    if (fd && !game.save.S.dealFree)
      return {
        tap: game.input.elXY(fd),
      };
    if (!game.board.$("shopP").hidden && !game.save.S.dealFree && game.progression.unl("pass")) {
      const pt = document.querySelector('#shopP .tabs [data-t="pack"]');
      if (pt && game.shop.shopTab !== "pack")
        return {
          tap: game.input.elXY(pt),
        };
    }
    if ([...document.querySelectorAll(".ovl")].some((o) => !o.hidden)) return null;
    if (!game.board.$("lvUp").hidden) {
      const c = game.board.$("lvCards").children[1];
      return game.progression.lvReady && c
        ? {
            tap: game.input.elXY(c),
          }
        : null;
    }
    if (
      game.save.S.teachTractor &&
      game.progression.unl("bag") &&
      (game.save.S.items.tractor || 0) > 0 &&
      game.save.SCREEN === "plot" &&
      (game.board.state === "edit" || game.board.state === "fail") &&
      !game.board.won &&
      !game.board.$("bagP").hidden
    ) {
      const ts = document.querySelector('.slot[data-k="tractor"]');
      if (ts)
        return {
          tap: game.input.elXY(ts),
        };
    }
    if (game.inventory.itemDrag || !game.board.$("bagP").hidden || !game.board.$("seedP").hidden)
      return null;
    if (game.save.SCREEN === "mk") {
      if (game.board.$("intro").hidden === false) return null;
      const cb = game.board.$("balloon").querySelector(".claim");
      if (game.routing.repAfford() && !game.input.tut.repair && !game.board.$("repBtn").hidden)
        return {
          tap: game.input.elXY(game.board.$("repBtn")),
        };
      if (cb && !cb.disabled && !game.input.tut.claim)
        return {
          tap: game.input.elXY(cb),
        };
      if (
        !game.board.$("wheelBtn").hidden &&
        game.board.$("wheelBtn").classList.contains("ok") &&
        !game.input.tut.wheel
      )
        return {
          tap: game.input.elXY(game.board.$("wheelBtn")),
        };
      const su = document.querySelector(".stallUp.ok");
      if (su && !game.input.tut.stallUp)
        return {
          tap: game.input.elXY(su),
        };
      {
        const nk = Object.keys(game.economy.curReq().need).find(
          (k) => !(game.save.S.seeds[k] > 0) && !game.save.S.seen.includes(k),
        );
        if (nk && game.progression.unl("seeds") && !game.input.tut.seedBuy)
          return hopFirst(nk)
            ? null
            : {
                tap: game.input.elXY(game.board.$("shopBtn")),
              };
      }
      if (
        game.input.tut.seedBuy &&
        !game.input.tut.seed &&
        Object.values(game.save.S.seeds).some((v) => v > 0)
      )
        return {
          tap: game.input.elXY(game.board.$("btnPlot")),
        };
      if (!game.input.tut.enter)
        return {
          tap: game.input.elXY(game.board.$("btnPlot")),
        };
      // first stall fixed: back to the plot
      if (
        game.input.tut.repair &&
        !game.input.tut.enterRep &&
        !game.board.$("repBtn").dataset.busy &&
        game.board.$("pickP").hidden
      )
        return {
          tap: game.input.elXY(game.board.$("btnPlot")),
        };
      return null;
    }
    if (game.save.repTeach && !game.save.chest)
      return {
        tap: game.input.elXY(game.board.$("goHome")),
      };
    // grandma wants a veg we have no seed for: go buy it right here (first packet is free)
    if (
      game.progression.unl("seeds") &&
      needK &&
      !game.input.tut.seedBuy &&
      (game.board.state === "edit" || game.board.state === "fail") &&
      !game.board.won &&
      !game.board.$("hudShop").hidden
    )
      return hopFirst(needK)
        ? null
        : {
            tap: game.input.elXY(game.board.$("hudShop")),
          };
    if (
      game.save.S.teachTractor &&
      game.progression.unl("bag") &&
      (game.save.S.items.tractor || 0) > 0 &&
      (game.board.state === "edit" || game.board.state === "fail") &&
      !game.board.won
    ) {
      if (game.board.$("bagP").hidden)
        return {
          tap: game.input.elXY(game.board.$("bagBtn")),
        };
      const ts = document.querySelector('.slot[data-k="tractor"]');
      if (ts)
        return {
          tap: game.input.elXY(ts),
        };
    }
    if (
      game.progression.unl("pass") &&
      !game.save.S.dealFree &&
      game.board.state === "edit" &&
      !game.board.won &&
      !game.board.$("hudShop").hidden
    )
      return {
        tap: game.input.elXY(game.board.$("hudShop")),
      };
    if (
      game.progression.unl("bag") &&
      !game.input.tut.uBag &&
      game.input.tut.seed &&
      game.board.state === "edit" &&
      !game.board.won
    )
      return {
        tap: game.input.elXY(game.board.$("bagBtn")),
      };
    if (game.input.infoAsk && !game.board.won)
      return {
        tap: game.input.elXY(game.board.$("info")),
      };
    if (game.save.chest && game.save.chest.phase === "wait" && !game.input.tut.chest) {
      const r = game.board.cv.getBoundingClientRect();
      return {
        tap: [r.left + game.save.chest.x, r.top + game.save.chest.y - game.board.lay.ts * 0.2],
      };
    }
    const ss = seedTeachStack();
    if (ss && game.input.tut.plant)
      return {
        tap: game.input.elXY(ss),
      };
    if (game.board.won) return null;
    return undefined;
  }
  function loop(now) {
    requestAnimationFrame(loop);
    game.input.drawHand(now);
    if (game.save.SCREEN === "plot") game.boardView.frame(now);
    else game.market.mkFrame(now);
  }

  // ================= market scene =================
}
