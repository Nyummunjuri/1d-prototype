// Web Audio mixer. Generated clips are optional; every action has a synth fallback.
window.createZooAudio = ({isMuted, files, synth, tone, noise}) => {
  Object.assign(synth, {
    sfx_order:(a,o,t)=>{tone(a,o,t,740,920,.11,'sine',.13);tone(a,o,t+.11,1100,1100,.13,'sine',.09);},
    sfx_eat:(a,o,t)=>{noise(a,o,t,.1,.12,1800,'lowpass');tone(a,o,t,210,120,.09,'sine',.07);},
    sfx_bored:(a,o,t)=>tone(a,o,t,360,240,.22,'triangle',.11),
    sfx_arrive:(a,o,t)=>tone(a,o,t,880,880,.13,'sine',.1),
    sfx_warning:(a,o,t)=>tone(a,o,t,960,790,.08,'sine',.09),
    sfx_pause:(a,o,t)=>tone(a,o,t,650,380,.12,'triangle',.1),
    sfx_resume:(a,o,t)=>tone(a,o,t,380,650,.12,'triangle',.1),
    sfx_topping:(a,o,t)=>{noise(a,o,t,.12,.09,4000,'highpass');tone(a,o,t,700,1000,.1,'sine',.06);},
    sfx_day_end:(a,o,t)=>[784,659,784,1047].forEach((f,i)=>tone(a,o,t+i*.13,f,f,.22,'triangle',.12)),
  });
  const aliases={sfx_nav:'sfx_tap',sfx_locked:'sfx_wrong',sfx_adopt:'sfx_buy',sfx_grow:'sfx_buy'};
  const volumes={sfx_tap:.28,sfx_coin:.24,sfx_buy:.32,sfx_chop:.25,sfx_serve:.25,sfx_tram:.22,sfx_eat:.2,sfx_clean:.3};
  const rates={sfx_nav:.92,sfx_grow:1.12,sfx_adopt:.92};
  const priority=id=>/day|burn|wrong|buy|adopt|grow|warning/.test(id)?2:/robot|poop|eat/.test(id)?0:1;
  const sound={
    ac:null,out:null,files:{},last:{},voices:new Set(),loops:new Map(),pending:new Set(),epoch:0,loading:null,
    stats:{played:{},dropped:0,peakVoices:0,decoded:0},
    unlock(){
      try{
        if(!this.ac){
          const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
          this.ac=new A({latencyHint:'interactive'});this.out=this.ac.createGain();this.out.gain.value=isMuted()?0:.5;
          const compressor=this.ac.createDynamicsCompressor();compressor.threshold.value=-18;compressor.knee.value=18;compressor.ratio.value=5;compressor.attack.value=.004;compressor.release.value=.15;
          this.out.connect(compressor);compressor.connect(this.ac.destination);this.loadFiles();
          const source=this.ac.createBufferSource();source.buffer=this.ac.createBuffer(1,1,this.ac.sampleRate);source.connect(this.out);source.start();source.onended=()=>source.disconnect();
        }
        if(this.ac.state!=='running')this.ac.resume().catch(()=>{});
      }catch{}
    },
    async loadFiles(){
      if(!this.ac)return;if(this.loading)return this.loading;
      this.loading=(async()=>{
        try{const r=await fetch('assets/audio/manifest.json?v=audio1',{cache:'no-cache'});if(r.ok)Object.assign(files,await r.json());}catch{}
        const entries=Object.entries(files).filter(([id])=>!this.files[id]);let next=0;
        await Promise.all(Array.from({length:3},async()=>{
          while(next<entries.length){const [id,file]=entries[next++];try{
            const r=await fetch('assets/'+file);if(!r.ok)continue;
            this.files[id]=await this.ac.decodeAudioData(await r.arrayBuffer());this.stats.decoded++;
          }catch{/* Keep the synth fallback when a clip cannot load. */}}
        }));
      })();return this.loading;
    },
    play(id,gap=.06,options={}){
      if(!this.ac||isMuted()||document.hidden)return false;
      const now=this.ac.currentTime;
      if(this.last[id]!=null&&now-this.last[id]<gap)return false;
      const base=aliases[id]||id,buffer=this.files[base],factory=synth[base];if(!buffer&&!factory)return false;
      const rank=priority(id);
      if(this.voices.size>=10){const victim=[...this.voices].find(v=>v.rank<=rank);if(!victim){this.stats.dropped++;return false;}victim.stop();}
      this.last[id]=now;
      const g=this.ac.createGain();g.gain.value=(buffer?(volumes[base]||.3):.85)*(options.volume??1);g.connect(this.out);
      let source=null,timer=null,ended=false;
      const voice={rank,stop:()=>{if(ended)return;ended=true;clearTimeout(timer);try{source?.stop();}catch{}source?.disconnect();g.disconnect();this.voices.delete(voice);}};
      this.voices.add(voice);this.stats.peakVoices=Math.max(this.stats.peakVoices,this.voices.size);
      try{
        if(buffer){source=this.ac.createBufferSource();source.buffer=buffer;source.playbackRate.value=(rates[id]||1)*(options.rate||1);source.connect(g);source.onended=voice.stop;source.start();}
        else{factory(this.ac,g,now);timer=setTimeout(voice.stop,1400);}
        this.stats.played[id]=(this.stats.played[id]||0)+1;return true;
      }catch{voice.stop();return false;}
    },
    later(id,delay,options={}){
      const epoch=this.epoch,timer=setTimeout(()=>{this.pending.delete(timer);if(epoch===this.epoch)this.play(id,.08,options);},delay*1000);this.pending.add(timer);
    },
    stopAll(){
      this.epoch++;for(const t of this.pending)clearTimeout(t);this.pending.clear();
      for(const v of [...this.voices])v.stop();for(const id of [...this.loops.keys()])this.setLoop(id,false);
    },
    syncMute(){
      if(!this.ac)return;this.out.gain.value=isMuted()?0:.5;if(isMuted())this.stopAll();
    },
    setLoop(id,on,volume=.1){
      on=on&&!isMuted()&&!document.hidden&&!!this.ac;
      const old=this.loops.get(id);
      if(!on){if(old){old.g.gain.setTargetAtTime(.0001,this.ac.currentTime,.015);old.source.stop(this.ac.currentTime+.07);this.loops.delete(id);}return;}
      if(old)return;
      const g=this.ac.createGain();g.gain.value=volume;g.connect(this.out);
      let source,filter=null;
      if(this.files[id]){source=this.ac.createBufferSource();source.buffer=this.files[id];source.loop=true;}
      else if(id==='sfx_blend'){source=this.ac.createOscillator();source.type='triangle';source.frequency.value=100;}
      else{source=this.ac.createBufferSource();const b=this.ac.createBuffer(1,this.ac.sampleRate,this.ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;source.buffer=b;source.loop=true;filter=this.ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1800;}
      if(filter){source.connect(filter);filter.connect(g);}else source.connect(g);
      source.onended=()=>{source.disconnect();filter?.disconnect();g.disconnect();};source.start();this.loops.set(id,{source,g});
    },
    loop(on){this.setLoop('sfx_blend',on,.13);},
    tick(run,game,moving){
      const playing=game.state==='play'&&!game.paused&&!document.hidden;
      this.setLoop('sfx_blend',playing&&run.blending&&run.blender?.state==='fruit',.13);
      this.setLoop('sfx_grill',playing&&run.grill.some(it=>it&&it.state!=='burnt'),.065);
      if(this.wasMoving&&!moving&&playing)this.play('sfx_arrive',.15);
      this.wasMoving=moving;
      const second=Math.ceil(run.time);
      if(playing&&second>0&&second<=10&&second!==this.lastSecond)this.play('sfx_warning',.5);
      this.lastSecond=second;
    },
    suspend(){this.stopAll();if(this.ac?.state==='running')this.ac.suspend().catch(()=>{});},
    diagnostics(){return{state:this.ac?.state||'locked',voices:this.voices.size,loops:[...this.loops.keys()],pending:this.pending.size,...this.stats};},
  };
  return sound;
};
