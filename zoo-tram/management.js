(() => {
  const panel=document.createElement('section');
  panel.id='zoo-management';panel.hidden=true;panel.setAttribute('aria-label','Zoo management');document.body.append(panel);
  let signature='',zt=null;
  const img=(id,cls='',alt='')=>`<img class="${cls}" src="assets/${id}.png" alt="${alt}" draggable="false">`;
  const coin=()=>img('icon_coin');
  const tramArt=()=>`<svg viewBox="0 0 76 55" aria-hidden="true"><circle cx="21" cy="46" r="7" fill="#654833" stroke="#493522" stroke-width="2"/><circle cx="57" cy="46" r="7" fill="#654833" stroke="#493522" stroke-width="2"/><rect x="5" y="12" width="66" height="30" rx="8" fill="#eec84f" stroke="#493522" stroke-width="2"/><rect x="3" y="6" width="70" height="9" rx="4" fill="#fff4bf" stroke="#493522" stroke-width="2"/><rect x="11" y="19" width="15" height="14" rx="3" fill="#e0ead3" stroke="#493522" stroke-width="2"/><rect x="31" y="19" width="15" height="14" rx="3" fill="#e0ead3" stroke="#493522" stroke-width="2"/><rect x="51" y="19" width="14" height="14" rx="3" fill="#e0ead3" stroke="#493522" stroke-width="2"/><path d="M11 38H65" stroke="#d59c3c" stroke-width="2"/></svg>`;
  const habitat={lion:'#ffe7b5',giraffe:'#f4e9bb',zebra:'#e3ecc9',hyrax:'#eee0d1',capybara:'#e0edd9',hippo:'#e4e4f3'};
  const icons={grill:'station_grill',plate:'plate',board2:'station_board',topper:'src_vitamin',launcher:'prop_launcher',robot:'char_robot'};
  const grillTimerArt=()=>`<span class="z-grill-timer-art" aria-hidden="true">${img('station_grill','z-timer-grill')}<img class="z-timer-clock" src="${zt.grillTimerIcon()}" alt="" draggable="false"></span>`;
  const descriptions={grill:'Cook faster and keep food from burning.',autogrill:'Move cooked food onto a plate automatically.',plate:'Keep one more dish ready to serve.',board2:'Prepare two dishes at the same time.',topper:'Add the right toppings automatically.',tram:'Travel between enclosures faster.',launcher:'Serve the enclosure in front automatically.',robot:'Keep your enclosures clean.'};
  const plots=[[50,56],[148,56],[246,56],[246,254],[148,254],[50,254]];
  const number=n=>n.toLocaleString('en-US');
  const stateSignature=()=>JSON.stringify([zt.save.coins,zt.save.stars,zt.save.day,zt.save.owned,zt.save.herd,zt.save.up,zt.save.muted,zt.game.manageTab,zt.game.manageSelection]);

  function moneyButton(action,id,cost,disabled,label) {
    const text=label||number(cost);
    return `<button class="z-btn z-primary" data-action="${action}" data-id="${id}" aria-label="${action} ${id}${cost!=null?' for '+cost+' coins':''}" ${disabled?'disabled':''}>${cost!=null?coin():''}<span>${text}</span></button>`;
  }
  function progress(current,max,label) {
    return `<div class="z-progress"><span>${label}</span><span class="z-levels" aria-hidden="true">${Array.from({length:max},(_,i)=>`<i class="${i<current?'on':''}"></i>`).join('')}</span></div>`;
  }
  function ticketLayout(art,title,description,status,button,attributes='') {
    return `<article class="z-ticket" ${attributes}><div class="z-ticket-summary"><div class="z-ticket-art">${art}</div><div class="z-ticket-copy"><h3>${title}</h3><p>${description}</p></div></div><div class="z-ticket-actions">${status}${button}</div></article>`;
  }
  function upgradeTicket(u) {
    const lvl=zt.save.up[u.id],full=lvl>=u.max,cost=full?null:u.cost[lvl];
    return ticketLayout(u.id==='tram'?tramArt():u.id==='autogrill'?grillTimerArt():img(icons[u.id]),u.name,full?'Every upgrade is complete.':descriptions[u.id],progress(lvl,u.max,full?'Fully upgraded':`Level ${lvl} / ${u.max}`),moneyButton('upgrade',u.id,cost,full||zt.save.coins<cost,full?'MAX':null),`data-upgrade="${u.id}"`);
  }
  function adoptionTicket(d) {
    const a=zt.data.ANIMALS[d.animal],locked=zt.save.stars<d.unlock.stars;
    const meal={smoothie:'Fresh smoothies',hay:'Bundles of hay',melon:'Freshly chopped melons'}[zt.data.DISHES[d.dish].parts[0]];
    return ticketLayout(img('char_'+d.animal+'_happy'),a.name,`${meal}. Room for ${d.max} animals.`,`<div class="z-progress"><span>${locked?'Unlock with':'Requires'}</span><strong class="z-requirement">${img('icon_star')}${d.unlock.stars} stars</strong></div>`,moneyButton('adopt',d.animal,d.unlock.coins,locked||zt.save.coins<d.unlock.coins),`data-animal="${d.animal}"`);
  }
  function heading(title,subtitle) {
    return `<div class="z-section-heading"><h2>${title}</h2>${subtitle?`<p>${subtitle}</p>`:''}</div>`;
  }
  function body(tab) {
    const {data,save,game}=zt;
    if(tab==='animals') {
      if(game.manageSelection==='robot')return heading('Park care','Automatic cleaning for your whole zoo.')+upgradeTicket(data.UPGRADES.find(u=>u.id==='robot'));
      if(game.manageSelection==='polar')return heading('Polar expansion','Your next destination.')+ticketLayout(img('icon_lock'),'A snowy new home','This zone is coming in a future update.',`<div class="z-progress"><span>${save.stars} / ${data.ZONES[1].needStars} stars</span><progress class="z-zone-progress" value="${Math.min(save.stars,data.ZONES[1].needStars)}" max="${data.ZONES[1].needStars}"></progress></div>`,moneyButton('polar','polar',null,true,'SOON'),'data-zone="polar"');
      if(game.manageSelection==='expand')return heading('A new home','Choose an animal to expand your zoo.')+`<div class="z-adoption-list">${data.ZONES[0].pool.filter(d=>!save.owned.includes(d.animal)).map(adoptionTicket).join('')}</div>`;
      const d=data.ZONES[0].pool.find(d=>d.animal===game.manageSelection),n=save.herd[d.animal]||1,cost=zt.Economy.herdCost(d),full=cost==null;
      return heading(`${data.ANIMALS[d.animal].name} enclosure`,'Care for your animals and grow the herd.')+ticketLayout(img('char_'+d.animal+'_happy'),full?'A happy full house':'Welcome one more',full?'Your enclosure is full. Keep everyone well fed.':'Add an animal to this enclosure.',progress(n,d.max,`${n} / ${d.max} animals`),moneyButton('grow',d.animal,cost,full||save.coins<cost,full?'FULL':null),'data-enclosure="'+d.animal+'"')+`<section class="z-helper">${heading('Park care','A little help around the zoo.')}${upgradeTicket(data.UPGRADES.find(u=>u.id==='robot'))}</section>`;
    }
    const upgrades=data.UPGRADES.filter(u=>tab==='kitchen'?['kitchen','prep'].includes(u.tab):u.tab==='tram');
    return heading(tab==='kitchen'?'Kitchen upgrades':'Tram upgrades',tab==='kitchen'?'Prepare more meals. Keep service moving.':'Reach your animals and serve them faster.')+`<div class="z-upgrade-list">${upgrades.map(upgradeTicket).join('')}</div>`;
  }
  function robotShortcut() {
    const level=zt.save.up.robot,selected=zt.game.manageTab==='animals'&&zt.game.manageSelection==='robot';
    return `<div class="z-park-tools"><button class="z-robot-shortcut ${selected?'is-selected':''}" data-action="robot" aria-label="Cleaning robot" aria-pressed="${selected}">${img('char_robot')}<span class="z-robot-copy"><strong>Cleaning robot</strong><small>${level?'Auto cleaning enabled':'Automatic zoo cleaning'}</small></span><span class="z-robot-status">${level?'Lv. '+level:'View'} <span aria-hidden="true">›</span></span></button></div>`;
  }
  function overview() {
    const {save,data,game}=zt;
    const nodes=plots.map(([x,y],i)=>{
      const name=save.owned[i],selected=game.manageTab==='animals'&&game.manageSelection===name;
      const position=`left:${x/3.6}%;top:${y/3.1}%`;
      if(!name)return `<button class="z-plot z-plot-empty" style="${position}" data-action="expand" aria-label="Expand enclosure ${i+1}"><span class="z-plot-plus" aria-hidden="true">+</span><span class="z-plot-label">Expand</span></button>`;
      const n=save.herd[name]||1;
      return `<button class="z-plot ${selected?'is-selected':''}" style="${position};--habitat:${habitat[name]}" data-action="enclosure" data-id="${name}" aria-pressed="${selected}" aria-label="${data.ANIMALS[name].name} enclosure, ${n} animals"><span class="z-plot-ground"></span><span class="z-plot-animals">${img('char_'+name+'_happy')}</span><span class="z-plot-label"><span>${data.ANIMALS[name].name}</span><span class="z-plot-count">${n}</span></span></button>`;
    }).join('');
    return `<section class="z-map-section" aria-label="Zoo overview"><div class="z-map-heading"><div><h2>Savanna</h2><span>${save.owned.length} of ${data.ZONES[0].maxCages} habitats</span></div><span class="z-map-total">${save.owned.reduce((n,a)=>n+(save.herd[a]||1),0)} animals</span></div><div class="z-overview" aria-label="Whole zoo map with tram route and expansion plots"><svg class="z-park-map" viewBox="0 0 360 310" aria-hidden="true"><rect width="360" height="310" rx="22" fill="#bdd590"/><path d="M0 139Q30 126 51 145T99 151M272 267Q318 253 360 270M120 0Q142 24 165 8" fill="none" stroke="#afcb7e" stroke-width="28" stroke-linecap="round"/><path d="M50 100V127M148 100V127M246 100V127M50 210V231M148 210V231M246 210V231" stroke="#d7c28b" stroke-width="8" stroke-linecap="round"/><rect x="43" y="122" width="210" height="84" rx="42" fill="none" stroke="#7d704b" stroke-width="12"/><rect x="43" y="122" width="210" height="84" rx="42" fill="none" stroke="#eddbad" stroke-width="8"/><rect x="43" y="122" width="210" height="84" rx="42" fill="none" stroke="#a58d59" stroke-width="8" stroke-dasharray="2 9"/><path d="M21 191l2-7m6 7 2-5M330 155l2-7m6 7 2-5M112 284l2-6m6 6 2-4" stroke="#86a75a" stroke-width="2" stroke-linecap="round"/><path d="M319-2C292 35 307 77 286 108S299 178 282 214S310 272 297 312H362V-2Z" fill="#b6dce5" stroke="#8dbbc9" stroke-width="1.5"/><path d="M337 27q-19-7-27 4t11 16q29 7 33-5t-17-15M326 255q-19-10-24 5t15 19q30 4 33-9t-24-15" fill="#edf6ec"/><path d="M330 73v14m-7-7 14 0m-12-5 10 10m0-10-10 10M324 221v12m-6-6h12" stroke="#e8f6f4" stroke-width="2" stroke-linecap="round"/></svg>${nodes}<button class="z-map-tram ${game.manageTab==='tram'?'is-selected':''}" data-action="tab" data-id="tram" aria-label="Upgrade tram">${tramArt()}<span>Lv. ${save.up.tram+1}</span></button><button class="z-polar-gate" data-action="polar" aria-label="Polar expansion, requires ${data.ZONES[1].needStars} stars"><strong>Polar</strong><span class="z-polar-lock">${img('icon_lock')}</span><span class="z-polar-cost">${img('icon_star')}${data.ZONES[1].needStars}</span></button></div><p class="z-map-hint">Tap a habitat to grow · Tap + to expand</p></section>`;
  }
  function render() {
    const {save,game}=zt,tab=game.manageTab||'animals',oldScroll=panel.querySelector('.z-scroll'),oldTop=oldScroll?.scrollTop||0;
    panel.innerHTML=`<div class="z-shell"><div class="z-scroll"><header class="z-head"><div class="z-head-top"><span class="z-brand">ZOO TRAM</span><button class="z-sound" data-action="mute" aria-label="${save.muted?'Unmute sound':'Mute sound'}">${img(save.muted?'btn_sound_off':'btn_sound')}</button></div><div class="z-title-row"><h1>Your zoo</h1><div class="z-wallet"><span class="z-counter" aria-label="${save.coins} coins">${coin()}${number(save.coins)}</span><span class="z-counter" aria-label="${save.stars} stars">${img('icon_star')}${number(save.stars)}</span></div></div></header>${overview()}${robotShortcut()}<nav class="z-tabs" role="tablist" aria-label="Manage your zoo">${[['animals','Zoo'],['kitchen','Kitchen'],['tram','Tram']].map(([id,label])=>`<button class="z-tab" role="tab" id="tab-${id}" aria-selected="${id===tab}" aria-controls="z-tabpanel" tabindex="${id===tab?0:-1}" data-action="tab" data-id="${id}">${id==='tram'?tramArt():img(id==='animals'?'char_lion_happy':'station_grill')}<span>${label}</span></button>`).join('')}</nav><main class="z-body" id="z-tabpanel" role="tabpanel" aria-labelledby="tab-${tab}">${body(tab)}</main></div><footer class="z-footer"><button class="z-btn z-primary" data-action="start">Start Day ${save.day+1}<span aria-hidden="true">→</span></button></footer></div>`;
    panel.querySelector('.z-scroll').scrollTop=oldTop;
    signature=stateSignature();
  }
  function revealDetails() {
    const scroller=panel.querySelector('.z-scroll'),body=panel.querySelector('.z-body'),tabs=panel.querySelector('.z-tabs');
    const firstTicket=body.querySelector('.z-ticket');
    if(firstTicket&&firstTicket.getBoundingClientRect().bottom>scroller.getBoundingClientRect().bottom-16)scroller.scrollTo({top:body.offsetTop-tabs.offsetHeight-12,behavior:'auto'});
  }
  panel.addEventListener('click',e=>{
    const b=e.target.closest('button[data-action]');if(!b||b.disabled||!zt)return;
    const {action,id}=b.dataset;zt.Sound.unlock();
    if(!['mute','grow','adopt','upgrade','start'].includes(action))zt.Sound.play(action==='polar'?'sfx_locked':'sfx_nav');
    if(action==='tab')zt.game.manageTab=id;
    if(action==='enclosure'){zt.game.manageTab='animals';zt.game.manageSelection=id;}
    if(action==='polar'){zt.game.manageTab='animals';zt.game.manageSelection='polar';}
    if(action==='expand'){zt.game.manageTab='animals';zt.game.manageSelection='expand';}
    if(action==='robot'){zt.game.manageTab='animals';zt.game.manageSelection='robot';}
    if(action==='grow')zt.Economy.grow(zt.data.ZONES[0].pool.find(d=>d.animal===id));
    let adopted=false;
    if(action==='adopt'&&zt.Economy.adopt(zt.data.ZONES[0].pool.find(d=>d.animal===id))){zt.game.manageSelection=id;adopted=true;}
    if(action==='upgrade')zt.Economy.buy(zt.data.UPGRADES.find(u=>u.id===id));
    if(action==='mute')zt.toggleSound();
    if(action==='start'){zt.startDay();panel.hidden=true;}
    signature='';
    zt.wake();
    if(adopted||(action==='tab'&&id==='animals')){render();panel.querySelector('.z-scroll').scrollTop=0;}
    else if(['enclosure','expand','tab','polar','robot'].includes(action)){render();revealDetails();}
  });
  panel.addEventListener('keydown',e=>{
    if(!e.target.matches('[role="tab"]')||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();const tabs=[...panel.querySelectorAll('[role="tab"]')],i=tabs.indexOf(e.target),next=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;
    tabs[next].click();panel.querySelectorAll('[role="tab"]')[next].focus({preventScroll:true});
  });
  window.__ZooManagement={sync(z){
    if(!z)return false;zt=z;const active=z.game.state==='manage';panel.hidden=!active;if(!active)return false;
    if(!z.game.manageTab)z.game.manageTab='animals';
    if(!['expand','polar','robot'].includes(z.game.manageSelection)&&!z.save.owned.includes(z.game.manageSelection))z.game.manageSelection=z.save.owned[0];
    if(z.game.manageSelection==='expand'&&z.save.owned.length>=z.data.ZONES[0].maxCages)z.game.manageSelection=z.save.owned[0];
    const next=stateSignature();
    if(next!==signature){signature=next;render();}return true;
  }};
})();
