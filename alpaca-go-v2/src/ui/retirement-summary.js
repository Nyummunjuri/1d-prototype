// Markup and dimensions from mocks/retirement/retire-mock-inject.js.
// Presentation only: grade, stars, sparks and rank remain owned by the game.
import { Xv, bu, Ya } from '../systems/breeding-rank.js';

const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image = (path, cls = '') => `<img class="${cls}" src="./img/${path}.webp" alt="" draggable="false">`;
const courses = ['debut', 'snow-peak', 'meadow-mile', 'mud-run'];
const stats = ['speed', 'stamina', 'power', 'guts', 'wit'];
const placeName = p => p === 1 ? '1st' : p === 2 ? '2nd' : p === 3 ? '3rd' : p ? `${p}th` : '—';
let styled = false;

export function retirementSummary(ctx, alpaca, result, last, onReveal) {
  if (!styled) {
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = './css/retirement-summary.css';
    document.head.append(link); styled = true;
  }
  const root = ctx.root, name = escape(alpaca.name), grade = escape(result.grade);
  const stars = Math.min(3, Math.max(1, alpaca.stars || 1));
  const starsHTML = '★'.repeat(stars) + (stars < 3 ? `<u>${'★'.repeat(3-stars)}</u>` : '');
  const rank = result.rank, gained = last?.gained ?? result.pts;
  const next = rank.next ? `${rank.pts.toLocaleString()} / ${rank.next.at.toLocaleString()} to Rank ${escape(rank.next.name)}` : `${rank.pts.toLocaleString()} points · Rank ${escape(rank.name)}`;
  const places = new Map(result.log.map(row => [row.cup, row.place]));
  const stamp = document.createElement('div'); stamp.className = 'rm-stamp';
  stamp.innerHTML = `<small>GRADE</small><b>${grade}</b><div class="rm-stars" aria-label="${stars} of 3 stars">${starsHTML}</div>`;
  const card = document.createElement('div'); card.className = 'rm-card';
  card.innerHTML = `<div class="rm-hd">${image('feature/club-cup')}<div><b>${name} retires!</b><span>${Xv.length} cups · <em>Career done</em></span></div></div>
    ${Xv.map((title, index) => {const p=places.get(index); return `<div class="rm-row${p===1?' win':''}">${image('ui/course-'+courses[index],'c')}<b>${escape(title)}</b><span class="pl">${p>=1&&p<=3?image('feature/club-cup','p p'+p):'<span class="p" aria-hidden="true"></span>'}<i>${placeName(p)}</i></span></div>`;}).join('')}
    <div class="rm-chips"><div class="rm-chip gold">${image('ui/rank-badge')}<div><b>Stable Rank +${gained.toLocaleString()}</b><span>${next}</span></div></div>
    <div class="rm-chip pink">${image('feature/stat-'+stats[result.sparks[0]?.stat??0])}<div><b>Sparks</b><span>${result.sparks.map(s=>`${escape(bu[s.stat])} ${'★'.repeat(s.stars)}`).join(' · ')||'—'}</span></div></div></div>
    <div class="rm-sec">${alpaca.sex==='f'?'SHE':'HE'} STAYS ON YOUR RANCH</div>
    <div class="rm-perks"><div class="rm-perk">${image('feature/wool-'+(alpaca.wool||'cream'))}Wool every 6 h</div><div class="rm-perk">${image('feature/tr-bolt')}Training partner +${Ya*100}%</div><div class="rm-perk">${image('feature/heart')}Parent of your next foal</div></div>`;
  root.append(stamp, card);
  root.classList.add('rm-revealing'); root.inert = true;
  const veil = document.createElement('div'); veil.className = 'rm-veil';
  veil.tabIndex = 0; veil.setAttribute('role','button'); veil.setAttribute('aria-label',`${alpaca.name}: Grade ${result.grade}. Locked for good. Tap to continue`);
  veil.innerHTML = `<div class="rm-reveal-content"><div class="rm-stars" aria-label="${stars} of 3 stars">${starsHTML}</div><div class="rm-tile g${grade}">${grade}</div><div class="rm-t">${name}: Grade ${grade}</div><div class="rm-s">Locked for good.</div><div class="rm-h">Tap to continue</div></div>`;
  const fit = () => veil.firstChild.style.transform = `translate(-50%,-50%) scale(${Math.min(innerWidth/1844,innerHeight/852)})`;
  document.body.append(veil); fit(); addEventListener('resize',fit); veil.focus({preventScroll:true});
  let dismissed = false;
  const clear = () => {removeEventListener('resize',fit);veil.remove();root.classList.remove('rm-revealing');root.inert=false;};
  const reveal = () => {if(dismissed)return;dismissed=true;clear();root.querySelector('.fx-dock')?.focus?.({preventScroll:true});onReveal?.();};
  veil.onclick = reveal;
  veil.onkeydown = event => {if(event.key==='Enter'||event.key===' '){event.preventDefault();reveal();}};
  return clear;
}
