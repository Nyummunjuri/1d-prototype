/* Layout Studio bridge for Asset Studio — sends a Pack (cut layers + whole picture) to the phone
   layout tool (tools/layout-studio). Additive: it only reads Pack data through window.__studio.
   Writes layouts/<name>/source.zip to GitHub (fine-grained token, Contents read/write, kept in this
   browser only) and shows a link + QR code. Without a token it downloads the same zip. */
(function () {
  'use strict';
  const GH_ON = false; // private use: zip only, nothing is uploaded
  const KEY = 'as2_gh';
  const DEF = { owner: 'nyummunjuri', repo: '1d-prototype', branch: 'main', token: '' };
  const cfg = () => { try { return { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch (e) { return { ...DEF } } };
  const saveCfg = c => { try { localStorage.setItem(KEY, JSON.stringify(c)) } catch (e) {} };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = s => String(s || 'layout').trim().replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'layout';
  const b64 = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(b) });
  const st = () => window.__studio;
  const packDir = () => (st().S.packDir || 'assets/iap').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '') || 'assets/iap';
  const pageUrl = (c, name, sha) => `https://${c.owner}.github.io/${c.repo}/tools/layout-studio/?l=${encodeURIComponent(name)}${sha ? '&v=' + sha : ''}`;

  async function buildZip(p, name) {
    const S = st(), zip = new JSZip(), man = {};
    const r = await S.addPacksToZip(zip, man, [p], false);
    if (!r.n) throw new Error('Lock a whole image first (Pack → Whole image)');
    zip.file('assets/manifest.json', JSON.stringify(man, null, 2));
    const w = S.pkWhole(p);
    if (w) zip.file('_layout/whole.png', w.blob);
    zip.file('layout-source.json', JSON.stringify({
      schema: 'layout-source/1', name, pack: p.id, size: [p.w, p.h], packJson: `${packDir()}/${p.id}.json`,
      whole: w ? '_layout/whole.png' : null, game: S.S.game || '', from: 'asset-studio', sentAt: new Date().toISOString()
    }, null, 2));
    return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  }

  async function ghCommit(c, files, message) {
    const api = `https://api.github.com/repos/${c.owner}/${c.repo}`, hd = { Authorization: `Bearer ${c.token}`, Accept: 'application/vnd.github+json' };
    const j = async (u, o = {}) => { const r = await fetch(api + u, { ...o, headers: { ...hd, ...(o.body ? { 'Content-Type': 'application/json' } : {}) } }); if (!r.ok) throw new Error(`GitHub ${r.status}: ${(await r.text()).slice(0, 160)}`); return r.json() };
    const tree = [];
    for (const f of files) { const b = await j('/git/blobs', { method: 'POST', body: JSON.stringify({ content: await b64(f.blob), encoding: 'base64' }) }); tree.push({ path: f.path, mode: '100644', type: 'blob', sha: b.sha }) }
    for (let a = 0; a < 3; a++) {
      const ref = await j(`/git/ref/heads/${c.branch}`), head = ref.object.sha, cm = await j(`/git/commits/${head}`);
      const t = await j('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: cm.tree.sha, tree }) });
      const nc = await j('/git/commits', { method: 'POST', body: JSON.stringify({ message, tree: t.sha, parents: [head] }) });
      try { await j(`/git/refs/heads/${c.branch}`, { method: 'PATCH', body: JSON.stringify({ sha: nc.sha }) }); return nc.sha } catch (e) { if (a === 2) throw e }
    }
  }

  function loadQr() {
    if (window.qrcode) return Promise.resolve();
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = './vendor/qrcode.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s) });
  }
  async function qrSvg(text) {
    try { await loadQr(); const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }) } catch (e) { return '' }
  }

  let dlg;
  function open(html) {
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.id = 'dLayout'; dlg.style.width = 'min(560px,94vw)';
      dlg.innerHTML = '<div class="dlg" id="dLayoutIn"></div>'; document.body.appendChild(dlg);
      dlg.addEventListener('click', onClick);
    }
    dlg.querySelector('#dLayoutIn').innerHTML = html;
    if (!dlg.open) dlg.showModal();
  }

  let cur = null; // {p, name}
  function home() {
    const { p, name } = cur, c = cfg(), cut = p.layers.filter(l => l.id !== 'bg' && l.mask).length, bg = p.layers.find(l => l.id === 'bg'), bv = bg && bg.versions[bg.cur], rawBg = cut && (!bv || bv.src === 'whole');
    open(`<h2 style="margin:0;font-size:18px">📱 Send “${esc(p.id)}” to Layout</h2>
      <p class="small mute" style="margin:0">The phone tool opens the cut layers in their original places. Move, scale and rotate them, add light, shadow and depth, then send the picture + positions back.</p>
      ${cut ? `<span class="chip c-ok">${cut} cut layer${cut > 1 ? 's' : ''} + bg</span>` : `<span class="small" style="color:var(--warntx)">No layers are cut yet, so the phone gets one piece. Cut layers in Pack → Cut first (the phone can also split a layer into separate pieces).</span>`}
      ${rawBg ? `<span class="small" style="color:var(--warntx)">The background is still the whole picture, so a moved piece leaves its copy behind. Fill the background in Pack → Clean (bg) first for a clean plate.</span>` : ''}
      <div><label class="lbl" for="lbName">Layout name (folder on GitHub)</label><input type="text" id="lbName" value="${esc(name)}"></div>
      ${GH_ON ? `<span class="small mute">Goes to <b>${esc(c.owner)}/${esc(c.repo)}</b> → layouts/&lt;name&gt;/source.zip · the result comes back to layouts/&lt;name&gt;/result/</span>
      <div class="row2"><button class="btn pri" data-lb="send">${c.token ? 'Send to GitHub' : 'Set up GitHub and send'}</button><button class="btn" data-lb="zip">Download zip instead</button></div>` :
      `<span class="small mute">Download the zip, move it to your phone (LINE Keep, AirDrop, Drive, cable), then open it in Layout Studio with ☰ → Open. Nothing is uploaded.</span>
      <div class="row2"><button class="btn pri" data-lb="zip">Download zip</button></div>`}
      <div class="row2" style="justify-content:space-between">${GH_ON ? '<button class="btn sm ghost" data-lb="setup">GitHub settings</button>' : '<span></span>'}<button class="btn" data-lb="close">Close</button></div>`);
  }
  function setup(thenSend) {
    const c = cfg();
    open(`<h2 style="margin:0;font-size:18px">GitHub for Layout</h2>
      <p class="small" style="margin:0">Make a <b>fine-grained personal access token</b> on github.com → Settings → Developer settings → Fine-grained tokens. Repository access: only <b>${esc(c.owner)}/${esc(c.repo)}</b>. Permission: <b>Contents — Read and write</b>. It is kept only in this browser and sent only to api.github.com.</p>
      <div class="row2"><div style="flex:1"><label class="lbl" for="lbO">Owner</label><input type="text" id="lbO" value="${esc(c.owner)}"></div><div style="flex:1"><label class="lbl" for="lbR">Repository</label><input type="text" id="lbR" value="${esc(c.repo)}"></div><div style="width:110px"><label class="lbl" for="lbB">Branch</label><input type="text" id="lbB" value="${esc(c.branch)}"></div></div>
      <div><label class="lbl" for="lbT">Token</label><input type="password" id="lbT" value="${esc(c.token)}" placeholder="github_pat_…" autocomplete="off"></div>
      <div class="row2" style="justify-content:flex-end"><button class="btn" data-lb="home">Back</button><button class="btn dark" data-lb="savecfg" data-then="${thenSend ? 1 : 0}">Save</button></div>`);
  }
  async function done(sha) {
    const c = cfg(), url = pageUrl(c, cur.name, sha), svg = await qrSvg(url);
    open(`<h2 style="margin:0;font-size:18px">Sent ✓</h2>
      <p class="small mute" style="margin:0">Scan with the phone, or copy the link to your phone. The page itself needs GitHub Pages to be on for ${esc(c.repo)} (it is for 1d-prototype).</p>
      ${svg ? `<div style="background:#fff;padding:8px;border-radius:10px;align-self:center;width:220px">${svg}</div>` : ''}
      <pre class="code" style="white-space:pre-wrap;word-break:break-all;margin:0">${esc(url)}</pre>
      <div class="row2"><button class="btn pri" data-lb="copy" data-t="${esc(url)}">Copy link</button><a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Open here</a></div>
      <span class="small mute">When you press Send → Save to GitHub on the phone, the result lands in <b>layouts/${esc(cur.name)}/result/</b>. Ask Claude or Codex to “use the layout in layouts/${esc(cur.name)}/result/”.</span>
      <div class="row2" style="justify-content:flex-end"><button class="btn" data-lb="close">Close</button></div>`);
  }

  async function send() {
    const c = cfg(), S = st();
    cur.name = slug(document.getElementById('lbName')?.value || cur.name);
    if (!c.token) { setup(true); return }
    try {
      S.toast('Packing and sending…', 20000);
      const zip = await buildZip(cur.p, cur.name);
      const sha = await ghCommit(c, [{ path: `layouts/${cur.name}/source.zip`, blob: zip }], `layout: send ${cur.name} from Asset Studio`);
      S.toast('Sent to GitHub', 2500); await done(sha);
    } catch (e) { S.toast(e.message, 7000) }
  }
  async function zipOnly() {
    const S = st(); cur.name = slug(document.getElementById('lbName')?.value || cur.name);
    try { S.download(await buildZip(cur.p, cur.name), `${cur.name}-layout-source.zip`); S.toast('Move this zip to your phone and open it in Layout Studio (☰ → Open)', 6000) } catch (e) { S.toast(e.message, 6000) }
  }

  async function onClick(e) {
    const b = e.target.closest('[data-lb]'); if (!b) return;
    const a = b.dataset.lb;
    if (a === 'close') dlg.close();
    else if (a === 'home') home();
    else if (a === 'setup') setup(false);
    else if (a === 'send' && GH_ON) send();
    else if (a === 'zip') zipOnly();
    else if (a === 'copy') { try { await navigator.clipboard.writeText(b.dataset.t); st().toast('Copied') } catch (_) { st().toast('Could not copy') } }
    else if (a === 'savecfg') {
      const v = id => document.getElementById(id).value.trim();
      saveCfg({ owner: v('lbO') || DEF.owner, repo: v('lbR') || DEF.repo, branch: v('lbB') || 'main', token: v('lbT') });
      if (b.dataset.then === '1' && cfg().token) send(); else home();
    }
  }

  window.LayoutBridge = {
    send(p) { if (!p) return; cur = { p, name: slug(p.id) }; home() },
    buildZip, ghCommit, cfg
  };
})();
