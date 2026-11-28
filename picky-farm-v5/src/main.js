import { install as levels } from "./levels.js";
import { install as plants } from "./plants.js";
import { install as rules } from "./rules.js";
import { install as art } from "./art.js";
import { install as board } from "./board.js";
import { install as audio } from "./audio.js";
import { install as tray } from "./tray.js";
import { install as input } from "./input.js";
import { install as harvest } from "./harvest.js";
import { install as boardView } from "./boardView.js";
import { install as config } from "./config.js";
import { install as save } from "./save.js";
import { install as energy } from "./energy.js";
import { install as routing } from "./routing.js";
import { install as economy } from "./economy.js";
import { install as progression } from "./progression.js";
import { install as plots } from "./plots.js";
import { install as seeds } from "./seeds.js";
import { install as tutorial } from "./tutorial.js";
import { install as market } from "./market.js";
import { install as chests } from "./chests.js";
import { install as inventory } from "./inventory.js";
import { install as shopData } from "./shopData.js";
import { install as rewards } from "./rewards.js";
import { install as shop } from "./shop.js";
import { install as pass } from "./pass.js";
import { install as debug } from "./debug.js";
import { install as boot } from "./boot.js";
// One synchronous composition root: no game loop runs before every system is installed.
const game = Object.fromEntries(
  [
    "levels",
    "plants",
    "rules",
    "art",
    "board",
    "audio",
    "tray",
    "input",
    "harvest",
    "boardView",
    "config",
    "save",
    "energy",
    "routing",
    "economy",
    "progression",
    "plots",
    "seeds",
    "tutorial",
    "market",
    "chests",
    "inventory",
    "shopData",
    "rewards",
    "shop",
    "pass",
    "debug",
    "boot",
  ].map((name) => [name, {}]),
);
levels(game);
plants(game);
rules(game);
art(game);
board(game);
audio(game);
tray(game);
input(game);
harvest(game);
boardView(game);
config(game);
save(game);
energy(game);
routing(game);
economy(game);
progression(game);
plots(game);
seeds(game);
tutorial(game);
market(game);
chests(game);
inventory(game);
shopData(game);
rewards(game);
shop(game);
pass(game);
debug(game);
boot(game);
if (/[?&](dev|test)(?:[=&]|$)/.test(location.search)) window.__game = game;
