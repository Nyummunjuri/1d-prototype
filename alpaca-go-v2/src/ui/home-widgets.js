import {passState,passClaimable,claimPass,memberDaily,claimMember,joinMember,MEMBER_PLANS,dayId} from '../systems/live-rewards.js';
import {PASS_REWARDS} from '../data/pass-rewards.js';
import {confirmPurchase,refreshWallet} from './live-ui.js';
import { scoutState, scoutClaimable, claimScoutTask, claimScoutReward } from "../systems/scout-goals.js";
// Home widgets (8 Dec 2026): four small entries at the right edge of Home, from the approved
// mock screen-mocks/home-compact-widgets.html (art/banner/CLAUDE-HANDOFF.md).
// 1 Breeders' membership (VIP / active + time left)  2 Medal Book (real count)
// 3 Ranch Scout Goals (7-day clock)  4 Ranch Pass (14-day clock).
// Scout, Pass and membership open view-only pages in panels/ (built by tools/build-panels.py).
import { ensureEvents, fmtLeft, memberActive } from "../systems/live-events.js";

const ART = "./img/home-widgets/";
// Design size 1844 x 852 (the mock) converted to vh: 1 px = 100 / 852 vh.
const CSS = `
.hw-group{position:fixed;right:1.76vh;top:50.5vh;z-index:40;display:none;grid-template-columns:15.5vh 15.5vh;gap:2.35vh 2.11vh;font-family:Lilita,sans-serif}
.hw-group.on{display:grid}
.hw-widget{position:relative;display:block;width:15.5vh;height:16.9vh;padding:0;border:0;background:none;text-align:center;cursor:pointer;filter:drop-shadow(0 .35vh .23vh #33261566);-webkit-tap-highlight-color:transparent}
.hw-widget:active{transform:translateY(.35vh)}
.hw-widget:focus-visible{outline:.47vh solid #fff;border-radius:1.9vh}
.hw-art{position:relative;width:15.5vh;height:13.15vh;display:block}
.hw-art>img{width:100%;height:100%;object-fit:contain}
.hw-label{display:block;font:3.52vh/3.99vh Lilita,sans-serif;color:#fff;-webkit-text-stroke:.47vh #593b24;paint-order:stroke fill;text-shadow:0 .35vh .23vh #352315aa;white-space:nowrap}
.hw-card{position:absolute;top:1.64vh;left:1.06vh;width:13.38vh;height:10.68vh;box-sizing:border-box;border:.47vh solid #ffe5a1;border-radius:1.64vh;background:linear-gradient(125deg,#70abec,#3c54b4);box-shadow:0 .59vh 0 #283e70;transform:rotate(-9deg)}
.hw-card img{position:absolute;top:-1.17vh;left:1.53vh;width:9.39vh;height:12.32vh;object-fit:contain}
.hw-check,.hw-shine{display:none}
.hw-active .hw-card{border-color:#fff5b1;box-shadow:0 .59vh 0 #a87021,0 0 2.11vh .59vh #ffdc6cbb}
.hw-active .hw-check{display:block;position:absolute;right:0;bottom:.47vh;width:3.99vh;height:3.99vh;box-sizing:border-box;border:.35vh solid #fff;border-radius:50%;background:linear-gradient(#a8e94c,#39a81d);color:#fff;font:3vh/3.3vh Lilita,sans-serif;text-shadow:0 .23vh #25771b}
.hw-active .hw-shine{display:block;position:absolute;inset:0;border-radius:1.17vh;overflow:hidden;pointer-events:none}
.hw-shine:after{content:"";position:absolute;top:-20%;bottom:-20%;width:3.29vh;background:linear-gradient(90deg,transparent,#ffffffb8,transparent);transform:translateX(-9.4vh) skewX(-20deg);animation:hw-shine 5s ease-in-out infinite}
@keyframes hw-shine{0%,70%{transform:translateX(-9.4vh) skewX(-20deg)}95%,100%{transform:translateX(20vh) skewX(-20deg)}}
@media (prefers-reduced-motion:reduce){.hw-shine:after{animation:none;display:none}}
.hw-scout .hw-board{position:absolute;width:11.5vh;height:12.79vh;left:1.76vh;top:0;object-fit:contain}
.hw-scout .hw-clover{position:absolute;width:8.8vh;height:8.8vh;left:5.4vh;top:4.23vh;object-fit:contain}
.hw-pass.ready:after,.hw-vip.ready:after,.hw-scoutw.ready:after{content:"";position:absolute;right:1vh;top:0;width:2.3vh;height:2.3vh;border:0.35vh solid white;border-radius:50%;background:#ed4255}
.hw-panel{position:fixed;inset:0;z-index:70;background:#1b2b5a66}
.hw-panel iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent}
`;

const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};

export function startHomeWidgets(ctx, { openMedalBook, medalCount }) {
  const st = ctx.st;
  document.head.append(el("style", "", CSS));
  const group = el("div", "hw-group");
  const vip = el("button", "hw-widget hw-vip",
    `<span class="hw-art"><span class="hw-card"><img src="${ART}member-crest.webp" alt=""><span class="hw-shine"></span></span><span class="hw-check" aria-hidden="true">✓</span></span><span class="hw-label">VIP</span>`);
  const medal = el("button", "hw-widget hw-medal",
    `<span class="hw-art"><img src="${ART}medal-book-banner-cutout-v1.webp" alt=""></span><span class="hw-label"></span>`);
  const scout = el("button", "hw-widget hw-scoutw",
    `<span class="hw-art hw-scout"><img class="hw-board" src="${ART}scout-clipboard.webp" alt=""><img class="hw-clover" src="${ART}scout-clover.webp" alt=""></span><span class="hw-label"></span>`);
  const pass = el("button", "hw-widget hw-pass",
    `<span class="hw-art"><img src="${ART}ranch-pass-ticket-v1.webp" alt=""></span><span class="hw-label"></span>`);
  group.append(vip, medal, scout, pass);
  document.body.append(group);

  const save = () => { try { ctx.original?.save(true); } catch {} };
  const setText = (n, t) => { if (n.textContent !== t) n.textContent = t; };
  const setLabel = (b, t, aria) => { setText(b.querySelector(".hw-label"), t); if (b.getAttribute("aria-label") !== aria) b.setAttribute("aria-label", aria); };

  let panel = null;
  const closePanel = () => { panel?.remove(); panel = null; update(); };
  const openPanel = (page, params) => {
    closePanel();
    const q = new URLSearchParams({ embed: "1", ...params });
    panel = el("div", "hw-panel");
    const frame = el("iframe");
    frame.title = page;
    frame.src = `./panels/${page}.html?${q}`;
    panel.append(frame);
    document.body.append(panel);
  };
  addEventListener("message", (e) => {
    if (!panel || e.source !== panel.querySelector("iframe")?.contentWindow) return;
    const m = e.data || {}, page=panel.querySelector('iframe')?.title;
    if((m.hw==='member'&&page==='breeders-card')||(m.hw==='pass'&&page==='ranch-pass')){
      ensureEvents(st);memberDaily(st);
      const send=()=>{refreshWallet(ctx);update();e.source.postMessage({hw:m.hw+'-state',member:st.member,pass:passState(st),gems:st.gems,tickets:st.hop?.tickets||0,now:Date.now()},location.origin);};
      if(m.hw==='member'){
        if(m.action==='claim')claimMember(st);
        if(m.action==='join'&&MEMBER_PLANS[m.days]){const p=MEMBER_PLANS[m.days];confirmPurchase(ctx,{title:'Breeders’ Card',price:p.price,contents:m.days+' days · '+p.now+' gems now · '+p.daily+' gems daily + member perks',onConfirm:()=>{const ok=joinMember(st,m.days);send();return ok;}});}
      }else{
        const p=passState(st);
        if(m.action==='claim')claimPass(st,m.track,+m.tier,PASS_REWARDS);
        if(m.action==='all')for(let n=1;n<=20;n++)for(const t of ['free','premium'])claimPass(st,t,n,PASS_REWARDS);
        if(m.action==='buy'&&p&&!p.paid&&Date.now()<p.end)confirmPurchase(ctx,{title:'Ranch Pass Premium',price:'4.99',contents:'Premium rewards across all 20 tiers · this season',art:'gear/crown',onConfirm:()=>{if(p.paid||Date.now()>=p.end)return false;p.paid=true;send();return true;}});
      }
      send();
    }
    if (panel.querySelector("iframe")?.title === "scout-goals" && m.hw === "scout") {
      ensureEvents(st);
      let claimed = false;
      if (m.action === "task") claimed = claimScoutTask(st, Number(m.day), m.id);
      if (m.action === "reward") claimed = claimScoutReward(st, Number(m.at));
      if (claimed) ctx.addGems(0); // Refresh both wallet displays after a Scout claim.
      const progress = scoutState(st); save(); update();
      e.source.postMessage({hw:"scout-state", progress, coins:st.coins, gems:st.gems, claimed}, location.origin);
    }
    if (m.hw === "close") closePanel();

  });

  vip.onclick = ctx.openMember = () => openPanel("breeders-card", st.member && memberActive(st) ? { exp: st.member.exp, plan: st.member.plan, layout: "f" } : { layout: "f" });
  medal.onclick = () => openMedalBook(ctx);
  scout.onclick = ctx.openScout = () => { const e = ensureEvents(st).scout; if (!e) return; openPanel("scout-goals", { start: e.start, end: e.end }); };
  pass.onclick = ctx.openPass = () => { const e = ensureEvents(st).pass; openPanel("ranch-pass", { start: e.start, end: e.end }); };

  // Called by the v2 UI loop (twice a second). Times are recomputed from the save every call.
  function update(show = group.classList.contains("on")) {
    const now = Date.now();
    group.classList.toggle("on", !!show && !panel);
    if (!show) return;
    const had = !!st.events?.scout;
    const ev = ensureEvents(st, now);
    if (!had && ev.scout) save();
    scout.classList.toggle("ready", scoutClaimable(st, now));
    pass.classList.toggle("ready",passClaimable(st));
    const active = memberActive(st, now);
    vip.classList.toggle("ready",active&&st.member.claimDay!==dayId(now)&&(st.member.claims||0)<st.member.plan);
    vip.classList.toggle("hw-active", active);
    setLabel(vip, active ? fmtLeft(st.member.exp - now) : "VIP", active ? "Breeders' membership active" : "Breeders' membership");
    const n = medalCount(st);
    setLabel(medal, `${n}/21`, `Medal Book, ${n} of 21 medals`);
    setLabel(scout, fmtLeft((ev.scout?.end || now) - now), "Ranch Scout Goals time remaining");
    setLabel(pass, fmtLeft((ev.pass?.end || now) - now), "Ranch Pass time remaining");
  }
  return { update, isOpen: () => !!panel };
}
