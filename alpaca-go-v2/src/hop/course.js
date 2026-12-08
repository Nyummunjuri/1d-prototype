// Randomize tested blocks, not arbitrary objects. Every block has a playable route.
export function makeCourse(random=Math.random,track=10800,stage=5) {
  const out=[],types=stage===1?['hurdle','bar']:stage<4?['hurdle','bar','mud']:['hurdle','bar','mud','hole'];
  for(let i=types.length-1;i>0;i--){const j=Math.min(i,Math.floor(random()*(i+1)));[types[i],types[j]]=[types[j],types[i]];}
  let x=900+Math.round(random()*100),lane=1,group=0;
  while(x<track-(stage===5?1400:1000)){
    if(group>0)lane=lane===1?(random()<.5?0:2):1;
    const wingBlock=stage===5&&(group%3===1);
    const add=(dx,t,l=lane,extra={})=>out.push({x:x+dx,lane:l,t,group,safeLane:lane,...extra});
    if(wingBlock){
      add(0,'wings');add(300,'hurdle',lane,{wingPair:true,pairIndex:1});
      add(530,'hole',lane,{wingPair:true,pairIndex:2});add(1000,'item');
      add(300,'bar',(lane+1)%3);x+=1400+Math.round(random()*80);
    }else{
      const hazard=types[group%types.length];add(0,hazard);
      if(stage>=2)add(0,types[(group+1)%types.length],(lane+1)%3);
      if(stage>=4){
        add(stage===5?320:360,hazard==='bar'?'hurdle':'bar');
        if(stage===5)add(0,'hole',(lane+2)%3);
      }
      add(stage>=4?720:470,stage>=3&&group%2===0?'boost':'item');
      const spacing=stage===1?1280:stage===2?1180:stage===3?1120:1080;
      x+=spacing+Math.round((random()-.5)*120);
    }
    group++;
  }
  return out.sort((a,b)=>a.x-b.x);
}
