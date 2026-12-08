// Share decoded images across the lobby, race and retries.
const images = new Map();
export function loadDecodedImage(url) {
  url = new URL(url, document.baseURI).href;
  if (images.has(url)) return images.get(url);
  const ready = new Promise((resolve, reject) => {
    const img = new Image();
    const timer = setTimeout(() => fail(), 20000);
    const fail = () => { clearTimeout(timer); img.onload = img.onerror = null; reject(new Error('Image unavailable')); };
    img.onerror = fail;
    img.onload = async () => {
      try { await img.decode(); clearTimeout(timer); img.onload = img.onerror = null; resolve(img); }
      catch { fail(); }
    };
    img.src = url;
  }).catch(error => { images.delete(url); throw error; });
  images.set(url, ready);
  return ready;
}

// System font and CSS only: the loading screen itself never waits for artwork.
export function createLoading(root) {
  const panel = document.createElement('div');
  panel.className = 'hh-loading';
  panel.style.cssText = 'position:absolute;inset:0;z-index:3;display:grid;place-items:center;background:linear-gradient(#d9f3ff,#f4fbef);color:#2d3f7a;text-align:center;font:600 16px/1.5 system-ui,sans-serif;padding:24px';
  panel.innerHTML = `<div style="width:min(340px,100%)"><h2 style="font-size:30px;margin:0 0 10px">Hurdle Hop</h2><p role="status" style="margin:8px 0">Loading your race…</p><progress aria-label="Loading race" max="100" value="0" style="width:100%;height:20px;accent-color:#68af48"></progress><div class="hh-percent" style="margin-top:8px">0%</div><button type="button" hidden style="margin-top:16px;min-height:48px;padding:10px 32px;border:0;border-radius:24px;background:#4c9b36;color:white;font:700 18px system-ui;cursor:pointer">Retry</button></div>`;
  root.append(panel);
  const status=panel.querySelector('[role=status]'),bar=panel.querySelector('progress'),percent=panel.querySelector('.hh-percent'),retry=panel.querySelector('button');
  const update=({loaded,total})=>{const n=total?Math.floor(loaded/total*100):0;bar.value=n;percent.textContent=`${n}%`;};
  return {
    remove:()=>panel.remove(),
    run:work=>new Promise(resolve=>{
      const attempt=async()=>{
        retry.hidden=true;status.textContent='Loading your race…';
        try { await work(update);update({loaded:1,total:1});resolve(); }
        catch { status.textContent='Could not load the race. Check your connection and try again.';retry.hidden=false; }
      };
      retry.onclick=attempt;attempt();
    }),
  };
}
