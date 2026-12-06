import { mountLoadingScene } from "./loading-scene.js";
import { GAME_VERSION } from "./version.js";
const completed = new Set();
const failures = [];
const total = 19; // Six animals + habitat kit + twelve audio downloads.
const el = document.getElementById("loading");
if (el)
  el.innerHTML = `<header class="lp-title"><h1><img class="lp-logo" src="assets/loading/logo.webp" alt="Zoo Tram" width="640" height="500" draggable="false"></h1><p>A little kindness. A big adventure.</p></header><div id="loading-actions" class="loading-actions"><button id="loading-start" class="loading-action" disabled>Loading your zoo…</button><button id="loading-new-game" class="loading-action secondary" hidden>New Game</button></div><small class="lp-version">v${GAME_VERSION}</small><div class="lp-gauge" role="progressbar" aria-label="Loading"><span class="lp-fill" id="loading-fill"></span><b id="loading-percent" role="status">0%</b></div><section id="loading-confirm" class="loading-confirm" role="alertdialog" aria-modal="true" aria-labelledby="loading-confirm-title" aria-describedby="loading-confirm-detail" hidden><h2 id="loading-confirm-title">Start a new zoo?</h2><p id="loading-confirm-detail">Return to Day 1. This replaces your saved zoo, upgrades and rewards.</p><button id="loading-cancel" class="loading-action secondary">Cancel</button><button id="loading-confirm-new" class="loading-action">Start New Game</button></section>`;
const scene = el
  ? mountLoadingScene(el, {
      actions: document.getElementById("loading-actions"),
      fill: document.getElementById("loading-fill"),
      label: document.getElementById("loading-percent"),
    })
  : null;
export function loaded(key) {
  completed.add(key);
  const p = Math.min(1, completed.size / total);
  if (scene) scene.setProgress(p);
  else { const label = document.getElementById("loading-percent"); if (label) label.textContent = Math.round(p * 100) + "%"; }
}
export function loadFailed(key, error) {
  failures.push({ key, error });
}
export async function welcome(sound, testMode, {hasSave=false,onNewGame=()=>{}}={}) {
  await Promise.all(sound.downloads);
  if (failures.length)
    throw new Error("Unable to load " + failures.map((f) => f.key).join(", "));
  if (!testMode) await scene?.complete();
  const percent = document.getElementById("loading-percent");
  if (percent) percent.textContent = "100%";
  el?.classList.add("load-ready");
  const button = document.getElementById("loading-start");
  const actions = document.getElementById("loading-actions"),
    newGame = document.getElementById("loading-new-game"),
    confirm = document.getElementById("loading-confirm"),
    cancel = document.getElementById("loading-cancel"),
    confirmNew = document.getElementById("loading-confirm-new");
  button.disabled = false;
  button.textContent = hasSave ? "Continue" : "New Game";
  newGame.hidden = !hasSave;
  let unlocking = null;
  if (!testMode) {
    const choice = await new Promise(resolve => {
      const listeners = new AbortController();
      const listen = (target,type,fn) => target.addEventListener(type,fn,{signal:listeners.signal});
      // Start audio inside the tap itself: iOS only lets an AudioContext start during a user gesture.
      const choose = action => {listeners.abort();unlocking=sound.unlock();resolve(action);};
      const closeConfirm = () => {
        confirm.hidden=true;actions.hidden=false;newGame.focus();
      };
      listen(button,'click',()=>choose(hasSave?'continue':'new'));
      listen(newGame,'click',()=>{actions.hidden=true;confirm.hidden=false;cancel.focus();});
      listen(cancel,'click',closeConfirm);
      listen(confirmNew,'click',()=>choose('new'));
      listen(el,'click',event=>{if(event.target===el&&!confirm.hidden)closeConfirm();});
      listen(el,'keydown',event=>{
        if(confirm.hidden)return;
        if(event.key==='Escape'){event.preventDefault();closeConfirm();}
        if(event.key==='Tab'){
          event.preventDefault();(document.activeElement===cancel?confirmNew:cancel).focus();
        }
      });
    });
    button.disabled=newGame.disabled=confirmNew.disabled=cancel.disabled=true;
    if(choice==='new')await onNewGame();
  }
  if (!testMode) {
    // Never let audio hold the game back (iOS can leave resume() pending): wait briefly, then go.
    unlocking ??= sound.unlock();
    await Promise.race([unlocking, new Promise((resolve) => setTimeout(resolve, 1500))]);
    unlocking.then(() => sound.updateMusic(true));
  }
  el?.classList.add("load-exit");
  await new Promise((resolve) => setTimeout(resolve, testMode ? 0 : 400));
  el?.remove();
}
