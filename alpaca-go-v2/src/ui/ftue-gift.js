import { createStarry } from "../state/ftue-player.js";
import { retireAlpaca } from "../systems/breeding-rank.js";
import { showDialogue } from "./dialogue.js";
import { startV2Ui } from "./v2-ui.js";
import { STARTER_CARROTS, bindBalanceState } from "../data/balance-v2.js";

// FTUE beats 3–4 (agreed 6 Dec 2026):
//  - after the Mud Run win Clover retires right away (Rosa congratulates);
//  - the existing guide then teaches shearing on retired Clover;
//  - after the first shear Rosa gives the gift alpaca, Starry.
// Polls the state so it works whichever screen is open.
export function startFtueGift(ctx) {
  globalThis.__ALPACA_FTUE = true;
  const st = ctx.st;
  bindBalanceState(st);
  startV2Ui(ctx);
  let busy = false;
  const clover = () => st.herd.find((a) => a.id === "clover" || a.name === "Clover");
  const save = () => { try { ctx.original?.save(true); } catch {} };
  setInterval(() => {
    if (busy || document.querySelector(".ftue-pop, .dlg8")) return;
    const c = clover();
    if (!c) return;
    const raceOff = !["run", "result"].includes(ctx.race?.state) && ctx.originalRoute !== "race";
    if (!c.retired && (c.career?.next ?? 0) > 3 && raceOff) {
      busy = true;
      setTimeout(() => {
        let grade = "";
        try { retireAlpaca(st, c); grade = c.grade ? ` Her final Grade is ${c.grade}.` : ""; } catch { c.retired = true; }
        st.original.ftueRetired = true;
        save();
        showDialogue(
          [
            { who: "rosa", face: "smile", text: "Clover did it! Four cups out of four, and she beat <b>George</b> in the mud!" },
            { who: "george", face: "closed", text: "Hmph. Beginner's luck. Next time my alpacas will leave yours in the dust." },
            { who: "rosa", face: "open", text: `Don't mind him.${grade} Clover retires today: she still gives wool, trains the young ones, and can be a mother.` },
            { who: "rosa", face: "smile", text: "First, let's <b>shear</b> her lovely wool!" },
          ],
          () => (busy = false),
        );
      }, 800);
      return;
    }
    if (c.retired && st.original.lessons?.shorn && !st.original.ftueGift) {
      busy = true;
      showDialogue(
        [
          { who: "rosa", face: "smile", text: "Lovely wool! Clover will be a wonderful mother one day." },
          { who: "rosa", face: "open", text: "And I have a gift for you: meet <b>Starry</b>, a young racer from my farm." },
          { who: "rosa", face: "smile", text: "Here are <b>20 carrots</b> to get her started. Train her well, and together you'll grow a champion line!" },
        ],
        () => {
          if (!st.herd.some((a) => a.id === "starry"))
            st.herd.push(createStarry(ctx.now ? ctx.now() : Date.now()));
          st.carrots[0] = (st.carrots[0] || 0) + STARTER_CARROTS;
          // The real game starts here: Starry becomes the active racer and
          // the guide teaches planting, because carrots now take an hour.
          st.career.who = "starry";
          st.career.energy = 1;
          st.career.mood = 80;
          st.original.lessons.planted = false;
          st.original.ftueGift = true;
          save();
          busy = false;
        },
      );
    }
    // After the first planting at the real pace, Rosa explains the new rhythm.
    if (st.original.ftueGift && st.original.lessons?.planted && !st.original.v2Intro && ctx.originalRoute === "home") {
      busy = true;
      st.original.v2Intro = true;
      save();
      showDialogue(
        [
          { who: "rosa", face: "smile", text: "Well planted! From now on the ranch runs at its real pace: carrots take <b>one hour</b> to grow." },
          { who: "rosa", face: "open", text: "Feed Starry your 20 carrots and train her. Each session takes <b>1:48</b>, so you can do other things meanwhile." },
          { who: "george", face: "closed", text: "Train all you like. My runners will be waiting for you at the <b>Headline Cup</b>." },
          { who: "rosa", face: "smile", text: "Starry's first career race is the <b>Debut</b>. One cup a day, and a new one opens every morning at 7. Good luck!" },
        ],
        () => (busy = false),
      );
    }
  }, 1000);

  function pop(title, text, img, label, done) {
    const wrap = document.createElement("div");
    wrap.className = "ftue-pop";
    wrap.innerHTML = `
      <div class="ftue-card">
        <div class="ftue-rosa">Rosa</div>
        <h2></h2><p></p>
        <img alt="">
        <button type="button"></button>
      </div>
      <style>
      .ftue-pop{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:#0a1946a6;pointer-events:auto;font-family:Lilita,sans-serif}
      .ftue-card{position:relative;width:min(560px,86vw);max-height:92vh;overflow:auto;padding:16px 26px 16px;border-radius:28px;background:linear-gradient(#fff,#fbf6ec);box-shadow:0 14px 34px #0a194680;text-align:center;color:#4a2f1a}
      .ftue-card h2{margin:2px 0 6px;font-weight:400;font-size:clamp(22px,6vh,32px);color:#2d3f7a}
      .ftue-card p{margin:4px 0;font:600 clamp(14px,4.2vh,18px)/1.25 Signika,sans-serif}
      .ftue-card h2,.ftue-card p{padding:0 46px}
      .ftue-card img{width:clamp(56px,18vh,110px);height:clamp(56px,18vh,110px);border-radius:50%;margin:10px auto;display:block;box-shadow:0 0 0 5px #fff,0 0 0 9px #ffb61e}
      .ftue-card button{margin-top:2px;padding:10px 28px;border:0;border-radius:40px;background:linear-gradient(#ff9cc4,#ef4b8e);color:#fff;font:clamp(18px,5.5vh,26px) Lilita,sans-serif;box-shadow:0 5px #a8245a;cursor:pointer}
      .ftue-rosa{position:absolute;left:10px;top:10px;width:56px;height:56px;border-radius:50%;border:3px dashed #ef4b8e;background:#fff;display:flex;align-items:center;justify-content:center;color:#ef4b8e;font-size:14px}
      </style>`;
    wrap.querySelector("h2").textContent = title;
    wrap.querySelector("p").textContent = text;
    wrap.querySelector("img").src = img;
    wrap.querySelector("button").textContent = label;
    document.body.append(wrap);
    wrap.querySelector("button").addEventListener("click", () => {
      wrap.remove();
      done();
    });
  }
}
