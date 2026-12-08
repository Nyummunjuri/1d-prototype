// Demo-shell audio. The embedded race still delegates sound to its caller.
export function createStadiumAudio(base='./assets/audio/', onStatus=()=>{}) {
  let ctx, master, bed, loading, active=false, paused=false, enabled=true, error=false;
  const buffers=new Map(), voices=new Set(), counts={};
  const levels={step:.10,jump:.38,land:.28,slide:.32,hit:.42,boost:.34,finish:.40,cheer:.16};
  function status(){onStatus({enabled,error,ready:buffers.size===9});}
  function init(){
    if(ctx)return;
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Audio unavailable');
    ctx=new AC();master=ctx.createGain();master.gain.value=enabled?.65:0;
    const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-8;limiter.knee.value=12;limiter.ratio.value=5;
    master.connect(limiter);limiter.connect(ctx.destination);
  }
  function loopBuffer(original){
    const fade=Math.min(Math.floor(original.sampleRate*.8),Math.floor(original.length/4));
    const length=original.length-fade,b=ctx.createBuffer(original.numberOfChannels,length,original.sampleRate);
    for(let c=0;c<b.numberOfChannels;c++){
      const src=original.getChannelData(c),out=b.getChannelData(c);out.set(src.subarray(fade));
      for(let j=0;j<fade;j++){const t=j/fade;out[length-fade+j]=src[length+j]*Math.cos(t*Math.PI/2)+src[j]*Math.sin(t*Math.PI/2);}
    }return b;
  }
  async function load(){
    if(buffers.size===9)return;
    if(!loading)loading=(async()=>{
      const res=await fetch(base+'manifest.json');if(!res.ok)throw Error('Audio manifest');
      const manifest=await res.json();
      await Promise.all(Object.entries(manifest).map(async([name,file])=>{
        const response=await fetch(base+file);if(!response.ok)throw Error(name);
        let b=await ctx.decodeAudioData(await response.arrayBuffer());if(name==='crowd')b=loopBuffer(b);buffers.set(name,b);
      }));
    })().finally(()=>loading=null);
    await loading;
  }
  function stopBed(){if(bed){bed.stop();bed.disconnect();bed=null;}}
  function sync(){
    if(!ctx)return;
    master.gain.setTargetAtTime(enabled?.65:0,ctx.currentTime,.025);
    if(!active||paused||!enabled){stopBed();return;}
    if(!bed&&buffers.has('crowd')){bed=ctx.createBufferSource();bed.buffer=buffers.get('crowd');bed.loop=true;
      const gain=ctx.createGain();gain.gain.value=.12;bed.connect(gain);gain.connect(master);bed.onended=()=>gain.disconnect();bed.start();}
  }
  async function unlock(){
    try{init();await ctx.resume();await load();error=false;sync();}catch(e){error=true;stopBed();}status();
  }
  function play(name){
    if(!ctx||!enabled||paused||ctx.state!=='running'||!buffers.has(name))return;
    if(voices.size>=10&&name==='step')return;
    const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffers.get(name);gain.gain.value=levels[name]??.25;
    // Audio variation must not consume the gameplay/course random stream.
    if(name==='step')source.playbackRate.value=1+Math.sin(ctx.currentTime*13)*.05;
    source.connect(gain);gain.connect(master);voices.add(source);source.onended=()=>{voices.delete(source);source.disconnect();gain.disconnect();};source.start();counts[name]=(counts[name]||0)+1;
  }
  function pause(){paused=true;stopBed();for(const v of voices)v.stop();}
  return {
    start(){active=true;paused=false;return unlock();},
    retry(){return unlock();},
    end(){active=false;stopBed();},
    toggle(){enabled=!enabled;if(enabled)return unlock();sync();status();},
    sound(name){play(name);if(name==='finish'){play('cheer');active=false;stopBed();}else if(name==='boost'&&(counts.boost||0)%3===1)play('cheer');},
    motion(name){if(name==='pause')pause();else if(name==='resume'){paused=false;sync();}else if(name==='lane')play('step');else play(name);},
    inspect(){return {enabled,error,ready:buffers.size===9,context:ctx?.state,active,paused,ambience:!!bed,voices:voices.size,counts:{...counts},buffers:[...buffers].map(([name,b])=>({name,duration:b.duration,peak:Math.max(...b.getChannelData(0).filter((_,i)=>i%100===0).map(Math.abs))}))};},
  };
}
