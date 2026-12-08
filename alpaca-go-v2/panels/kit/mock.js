// Screen-mock helper: scales the 1844x852 stage to the window, builds the HUD and a state switcher.
(function () {
  const IMG = "../img/";
  const stage = document.getElementById("ui");
  const d = stage.dataset;

  // HUD: Stable Rank badge, coin/gem pills, bottom nav
  if (d.rank) {
    const [letter, pts] = d.rank.split("|");
    const r = document.createElement("div");
    r.className = "mk-rank";
    r.innerHTML = `<img src="${IMG}ui/rank-badge.webp"><div class="t">STABLE<br>RANK</div><div class="b">${letter}</div><div class="n">${pts}</div>`;
    stage.appendChild(r);
  }
  if (d.coins) {
    const c = document.createElement("div");
    c.className = "mk-cur";
    c.innerHTML = `<div class="mk-pill"><img class="i" src="${IMG}ui/coin.webp"><b>${d.coins}</b><img class="p" src="${IMG}ui/plus.webp"></div>
      <div class="mk-pill"><img class="i" src="${IMG}ui/gem.webp"><b>${d.gems || 0}</b><img class="p" src="${IMG}ui/plus.webp"></div>`;
    stage.appendChild(c);
  }
  if (d.nav) {
    const n = document.createElement("div");
    n.className = "mk-nav";
    const tabs = [["alpacas", "Alpacas"], ["breed", "Breed"], ["home", "Home"], ["race", "Race"], ["club", "Social"]];
    n.innerHTML = tabs.map(([k, t]) => `<div class="${k === d.nav ? "on" : ""}${k === "club" ? " off" : ""}"><img src="${IMG}ui/nav-${k}.webp">${t}</div>`).join("");
    stage.appendChild(n);
  }

  // State switcher
  const states = [...stage.querySelectorAll("[data-state]")];
  const names = [...new Set(states.map((s) => s.dataset.state))];
  const bar = document.createElement("div");
  bar.className = "mk-states";
  bar.innerHTML = `<span class="mk-title">${document.title}</span><a href="index.html">◀ All screens</a>`;
  document.body.appendChild(bar);
  const show = (name) => {
    states.forEach((s) => s.classList.toggle("on", s.dataset.state === name));
    bar.querySelectorAll("a[data-s]").forEach((a) => a.classList.toggle("on", a.dataset.s === name));
    history.replaceState(null, "", "#" + encodeURIComponent(name));
  };
  names.forEach((nm) => {
    const a = document.createElement("a");
    a.textContent = nm;
    a.dataset.s = nm;
    a.onclick = () => show(nm);
    bar.appendChild(a);
  });
  if (names.length) show(decodeURIComponent(location.hash.slice(1)) || names[0]);
  if (!names.includes(decodeURIComponent(location.hash.slice(1))) && names.length) show(names[0]);

  const turn = document.createElement("div");
  turn.className = "mk-turn";
  turn.textContent = "Turn your phone sideways to see the screen bigger.";
  document.body.appendChild(turn);

  // Fit stage to window
  const fit = () => {
    const TOP = bar.offsetHeight + 2;
    const s = Math.min(innerWidth / 1844, (innerHeight - TOP) / 852);
    stage.style.transform = `scale(${s})`;
    stage.style.left = (innerWidth - 1844 * s) / 2 + "px";
    stage.style.top = TOP + (innerHeight - TOP - 852 * s) / 2 + "px";
  };
  // Notes panel toggle
  const note = document.querySelector(".mk-note");
  if (note) {
    const nb = document.createElement("a");
    nb.textContent = "Notes";
    nb.className = "mk-notebtn";
    nb.onclick = () => note.classList.toggle("show");
    bar.appendChild(nb);
  }
  addEventListener("resize", fit);
  fit();
})();
