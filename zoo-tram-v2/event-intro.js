import { icon } from './icons.js';
const EVENTS = [
  { id:'school', title:'SCHOOL TRIP!', color:'#ed4d98', art:'school-trip', icon:'lollipop', line:'Catch the lollipops', active:'schoolActive', key:'school' },
  { id:'michelin', title:'MICHELIN CHEF!', color:'#9860cc', art:'michelin-chef', icon:'rat', line:'The chef is visiting', active:'michelinActive', key:'michelin' },
  { id:'race', title:'ZOO RACE!', color:'#e97920', art:'zoo-race', icon:'race', line:'Race other players', active:'raceActive', key:'race' },
];
// time left, in real time: "Ends in 23h", "Ends in 40 min"
function endsIn(ms){
  const min=Math.max(1,Math.round(ms/60000));
  if(min>=2880)return `Ends in ${Math.floor(min/1440)}d ${Math.floor(min%1440/60)}h`;
  return min>=90?`Ends in ${Math.round(min/60)}h`:`Ends in ${min} min`;
}
export function createEventIntro({root, game, getMeta, save, enabled}) {
  let host, queue=[], previousFocus, pending=false;
  const pictures = new Map(EVENTS.map(e => {
    const img=new Image();img.src=`./assets/events/${e.art}.webp`;
    return [e.id,img.decode().catch(()=>{})];
  }));
  function cancel() {
    pending=false;host?.remove();host=null;queue=[];
    game.eventIntro=false;root.classList.remove('event-intro-open');
  }
  function next() {
    host?.remove();host=null;
    const e=queue.shift();
    if(!e){cancel();if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});return;}
    const meta=getMeta();
    meta.data.eventIntros[e.id]=meta.live.d[e.key].startAt;save();
    // 2.14.13 · same white card as the reward pop-ups, with a green Start button
    host=document.createElement('div');host.id='event-intro';host.className='reward-backdrop';
    host.innerHTML=`<section class="reward-dialog event-intro-card" role="dialog" aria-modal="true" aria-labelledby="event-intro-title" style="--event-color:${e.color}"><p class="reward-eyebrow">TODAY'S EVENT</p><h2 id="event-intro-title">${e.title}</h2><img class="event-intro-art" src="./assets/events/${e.art}.webp" alt=""><p class="event-intro-benefit">${icon(e.icon)}<span>${e.line}</span></p><small class="event-intro-ends">${endsIn(meta.live.d[e.key].endAt-meta.live.now())}</small><button class="reward-continue" type="button">Start</button></section>`;
    root.append(host);
    host.addEventListener('click',event=>{event.stopPropagation();next();});
    host.addEventListener('keydown',event=>{if(['Enter',' ','Escape'].includes(event.key)){event.preventDefault();event.stopPropagation();next();}else if(event.key==='Tab'){event.preventDefault();}});
    host.querySelector('button').focus({preventScroll:true});
  }
  function open() {
    if(host)return;
    const meta=getMeta();
    // 2.14.16 · once per event run (real time), not once per in-game day
    let seen=meta.data.eventIntros;
    if(!seen || Array.isArray(seen.seen))seen=meta.data.eventIntros={};
    queue=EVENTS.filter(e=>meta.live[e.active]&&seen[e.id]!==meta.live.d[e.key].startAt);
    if(!queue.length)return;
    previousFocus=document.activeElement;game.eventIntro=true;
    root.classList.add('event-intro-open');next();
  }
  // 2.14.13 · the banner waits: the camera flies in from the globe and finishes its ride
  // past the cages first, then the banner opens. It stays until the player taps.
  function start() { if(enabled && !host) pending=true; }
  function update(cameraSettled) {
    if(!pending)return;
    if(game.mode!=='playing'){pending=false;return;}
    if(!cameraSettled || game.paused)return;
    pending=false;open();
  }
  return {start,update,cancel,get active(){return !!host;},get pending(){return pending;}};
}
