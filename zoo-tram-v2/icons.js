const shapes = {
  goalxp: '<defs><linearGradient id="keeper-spectrum" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffcf48"/><stop offset=".23" stop-color="#80e277"/><stop offset=".48" stop-color="#50dbf1"/><stop offset=".72" stop-color="#a486fa"/><stop offset="1" stop-color="#ff79b2"/></linearGradient></defs><path d="m32 5 9 15 17 5-11 14 1 18-16-7-16 7 1-18L6 25l17-5Z" fill="#795ad0" stroke="url(#keeper-spectrum)" stroke-width="9" stroke-linejoin="round"/><path d="m32 8 8 15 15 4-10 12 1 15-14-6-14 6 1-15L9 27l15-4Z" fill="#8c6cdd" stroke="#fff0a1" stroke-width="2" stroke-linejoin="round"/><circle cx="29" cy="29" r="10" fill="#b9edff" stroke="#ffda58" stroke-width="5"/><path d="m37 37 9 11" stroke="#fff2a9" stroke-width="7" stroke-linecap="round"/><path d="m37 37 9 11" stroke="#ffcc49" stroke-width="4" stroke-linecap="round"/><path d="M24 27q1-5 6-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  lock: '<rect x="13" y="28" width="38" height="29" rx="7" fill="#ffc83d" stroke="#d99a12" stroke-width="3"/><path d="M21 28v-7a11 11 0 0 1 22 0v7" fill="none" stroke="#9fb0bf" stroke-width="6"/><rect x="29" y="37" width="6" height="11" rx="3" fill="#a86d0c"/>',
  chicken:
    '<g transform="rotate(-35 32 32)"><ellipse cx="25" cy="32" rx="17" ry="13" fill="#e08a3a" stroke="#ffd29a" stroke-width="3"/><path d="M40 30h14" stroke="#fff4e0" stroke-width="7" stroke-linecap="round"/><circle cx="56" cy="27" r="5" fill="#fff4e0"/><circle cx="56" cy="34" r="5" fill="#fff4e0"/><path d="M17 27q6-5 12 0" stroke="#b55f22" stroke-width="3" fill="none" stroke-linecap="round"/></g>',
  "raw-chicken":
    '<g transform="rotate(-35 32 32)"><ellipse cx="25" cy="32" rx="17" ry="13" fill="#f8c6b2" stroke="#fff0e8" stroke-width="3"/><path d="M40 30h14" stroke="#fff4e0" stroke-width="7" stroke-linecap="round"/><circle cx="56" cy="27" r="5" fill="#fff4e0"/><circle cx="56" cy="34" r="5" fill="#fff4e0"/></g>',
  fruit:
    '<circle cx="24" cy="38" r="15" fill="#f0524f"/><path d="M24 23v-7" stroke="#6b4b2d" stroke-width="4" stroke-linecap="round"/><ellipse cx="31" cy="17" rx="7" ry="4" fill="#7cc657"/><path d="M36 50q16-4 20-26" stroke="#ffd84d" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="46" cy="52" r="5" fill="#8c5bd6"/><circle cx="54" cy="47" r="5" fill="#8c5bd6"/>',
  smoothie:
    '<path d="M16 18h32l-5 40H21Z" fill="#fff" stroke="#d5eef7" stroke-width="3"/><path d="M18 26h28l-4 30H22Z" fill="#ff8fb8"/><ellipse cx="32" cy="26" rx="14" ry="4" fill="#ffe6ef"/><path d="m36 30 9-26" stroke="#55c6e8" stroke-width="5" stroke-linecap="round"/><circle cx="26" cy="24" r="4" fill="#8c5bd6"/>',
  smoke: '<path d="M12 49q-14-13 1-24-3-20 19-18 20-6 24 14 16 14-1 28Z" fill="#c8d9e0" opacity=".75"/>',
  fillet: '<path d="m9 56 47-47" stroke="#ba8548" stroke-width="5" stroke-linecap="round"/><g fill="#fa9ba9" stroke="#ffd4d0" stroke-width="3"><rect x="9" y="34" width="20" height="19" rx="6" transform="rotate(-40 19 44)"/><rect x="24" y="20" width="20" height="19" rx="6" transform="rotate(-40 34 30)"/><rect x="38" y="7" width="20" height="19" rx="6" transform="rotate(-40 48 17)"/></g>',
  vegetables:
    '<path d="m18 14 15 8-20 33Z" fill="#ff9636"/><path d="m18 15-3-10m6 11 7-10" stroke="#56ac37" stroke-width="6"/><circle cx="43" cy="38" r="16" fill="#7bc84e"/><path d="M36 35h14m-7-6v17" stroke="#c9e995" stroke-width="3"/>',
  salad:
    '<path d="M7 31h50q-2 26-25 26T7 31" fill="#66bdde"/><ellipse cx="32" cy="30" rx="25" ry="10" fill="#d4f4f2"/><path d="m13 30 4-15 13 9 7-14 14 19Z" fill="#63bc42"/><circle cx="24" cy="27" r="5" fill="#fb9650"/><circle cx="40" cy="24" r="4" fill="#fb9650"/>',
  "raw-fish": '<path d="M16 30 4 15v32l12-13q20 24 43-3Q36 7 16 30" fill="#69c6e2" stroke="#e0f9ff" stroke-width="3"/><circle cx="46" cy="28" r="3" fill="#245274"/><path d="M30 20q-8 12 0 23" fill="none" stroke="#248bb5" stroke-width="3"/>',
  fish: '<path d="m9 56 47-47" stroke="#a5773d" stroke-width="5" stroke-linecap="round"/><g fill="#ffb545" stroke="#ffe3a0" stroke-width="3"><rect x="9" y="34" width="20" height="19" rx="6" transform="rotate(-40 19 44)"/><rect x="24" y="20" width="20" height="19" rx="6" transform="rotate(-40 34 30)"/><rect x="38" y="7" width="20" height="19" rx="6" transform="rotate(-40 48 17)"/></g><path d="m14 40 10 10m5-24 10 10m3-23 10 10" stroke="#9e552c" stroke-width="3"/>',
  capybara:
    '<rect x="10" y="15" width="44" height="39" rx="16" fill="#af8058"/><circle cx="17" cy="16" r="7" fill="#99704b"/><circle cx="47" cy="16" r="7" fill="#99704b"/><rect x="17" y="33" width="36" height="17" rx="7" fill="#c79b70"/><path d="M20 28h3m21 0h3" stroke="#3c3028" stroke-width="4" stroke-linecap="round"/><circle cx="43" cy="39" r="2" fill="#624532"/>',
  hyrax:
    '<ellipse cx="32" cy="36" rx="24" ry="22" fill="#a49073"/><circle cx="15" cy="17" r="8" fill="#907d63"/><circle cx="49" cy="17" r="8" fill="#907d63"/><ellipse cx="32" cy="43" rx="14" ry="10" fill="#d8c8a7"/><circle cx="21" cy="32" r="3" fill="#352e26"/><circle cx="43" cy="32" r="3" fill="#352e26"/><path d="m28 40 4 4 4-4Z" fill="#574533"/>',
  raccoon:
    '<path d="m8 26 3-20 18 13h8L53 6l3 20-7 27H15Z" fill="#9aa7b2"/><path d="m11 26 17 5 4-4 4 4 17-5-5 18-16 8-16-8Z" fill="#324956"/><ellipse cx="32" cy="45" rx="11" ry="9" fill="#eeeadd"/><circle cx="22" cy="33" r="3" fill="#faf9ee"/><circle cx="42" cy="33" r="3" fill="#faf9ee"/><circle cx="32" cy="42" r="3" fill="#253744"/>',
  poop: '<path d="M32 6q12 9 3 16 18-1 13 14 16 6 8 18H9Q0 42 17 36q-6-13 10-15 8-3 5-15" fill="#94603a" stroke="#e6c295" stroke-width="2"/>',
  launcher:
    '<path d="M8 48h30l-6-10H12Z" fill="#3ba4d9"/><path d="m25 34 17-18 10 10-18 17Z" fill="#65c5ee" stroke="#d3f4ff" stroke-width="3"/><path d="m42 9 8-4m6 11 5-4" stroke="#ffd151" stroke-width="4"/><circle cx="20" cy="51" r="7" fill="#304d6c"/>',
  sound:
    '<path d="M8 25h10l15-12v38L18 39H8Z" fill="currentColor"/><path d="M41 23q11 9 0 18m7-27q20 18 0 36" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  mute: '<path d="M8 25h10l15-12v38L18 39H8Z" fill="currentColor"/><path d="m42 24 14 16m0-16L42 40" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  raw: '<path d="M11 43C-2 21 25 5 43 11c14 4 20 20 10 29-7 7-14 4-19 10-8 9-18 3-23-7" fill="#ed647e" stroke="#ffe5d5" stroke-width="5"/><path d="m17 22 9 8-4 12m12-25 5 16 10 4" stroke="#ffa3b1" stroke-width="2" fill="none"/><ellipse cx="17" cy="39" rx="5" ry="6" fill="#fff0d9"/>',
  bundle:
    '<path d="M12 48 20 13l11 7 12-10 9 39Z" fill="#62c647" stroke="#c5f1a8" stroke-width="3"/><path d="M9 35h45m-41 6h38" stroke="#dbaa53" stroke-width="5"/><path d="m32 36 8-7 3 8-13 2" fill="none" stroke="#edce91" stroke-width="3"/>',
  broom:
    '<path d="m43 7-16 29" stroke="#bd7e42" stroke-width="6" stroke-linecap="round"/><path d="m20 30 18 10-10 18L7 46Z" fill="#ffc548" stroke="#ffe8a3" stroke-width="3"/><path d="m20 38-7 11m15-7-7 12" stroke="#c98c35" stroke-width="2"/>',
  tram: '<rect x="10" y="13" width="44" height="38" rx="10" fill="#2d9ee7" stroke="#d4f2ff" stroke-width="3"/><path d="M19 22h26v15H19Z" fill="#c7f0ff"/><path d="M32 22v15" stroke="#2d9ee7" stroke-width="3"/><circle cx="21" cy="53" r="5" fill="#32536c"/><circle cx="43" cy="53" r="5" fill="#32536c"/>',
  flag: '<path d="M16 8v49" stroke="#265b7c" stroke-width="4" stroke-linecap="round"/><path d="M18 9h32l-8 13 8 12H18Z" fill="#5cbaee"/>',
  happy:
    '<circle cx="32" cy="32" r="26" fill="#82d968"/><path d="M17 28q5-8 10 0m10 0q5-8 10 0M19 39q13 16 26 0" stroke="#28633e" stroke-width="4" fill="none" stroke-linecap="round"/>',
  bored:
    '<circle cx="32" cy="32" r="26" fill="#ffd169"/><path d="M17 27h9m12 0h9M23 44h18" stroke="#886532" stroke-width="4" fill="none" stroke-linecap="round"/>',
  angry:
    '<circle cx="32" cy="32" r="26" fill="#fb7974"/><path d="m16 22 11 5m21-5-11 5M22 46q10-10 20 0" stroke="#873d3b" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="23" cy="32" r="3" fill="#873d3b"/><circle cx="41" cy="32" r="3" fill="#873d3b"/>',
  run: '<circle cx="39" cy="10" r="6" fill="#327baa"/><path d="m32 24 8-4 8 9 9 1M33 22l-9 13-13-1m18 3 12 8-5 13M29 37 19 50H7" fill="none" stroke="#327baa" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  coin: '<circle cx="32" cy="33" r="24" fill="#d99531"/><circle cx="32" cy="29" r="24" fill="#f7ca60" stroke="#fff0a1" stroke-width="3"/><circle cx="32" cy="29" r="16" fill="none" stroke="#e9aa3e" stroke-width="3"/><path d="M32 17v25m6-20c-10-6-18 5-6 8s4 12-4 7" fill="none" stroke="#b8832e" stroke-width="4" stroke-linecap="round"/>',
  sun: '<g stroke="#dfad4c" stroke-width="4" stroke-linecap="round"><path d="M32 5v6m0 42v6M5 32h6m42 0h6M13 13l4 4m30 30 4 4M13 51l4-4m30-30 4-4"/></g><circle cx="32" cy="32" r="15" fill="#ffd443"/><circle cx="27" cy="28" r="3" fill="#ffdf8a"/>',
  star: '<path d="m32 5 8.3 16.9 18.6 2.7-13.5 13.1 3.2 18.5L32 47.5l-16.6 8.7 3.2-18.5L5.1 24.6l18.6-2.7Z" fill="#edb94e" stroke="#fff1a6" stroke-width="3" stroke-linejoin="round"/><path d="m32 13 5.5 11.5 12.8 1.9-12 3.9Z" fill="#ffdb77"/>',
  left: '<path d="M40 12 20 32l20 20" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
  right:
    '<path d="m24 12 20 20-20 20" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
  pause:
    '<path d="M19 12v40M45 12v40" stroke="currentColor" stroke-width="11" stroke-linecap="round"/>',
  play: '<path d="M21 12 50 32 21 52Z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>',
  replay:
    '<path d="M49 23A20 20 0 1 0 50 41M49 8v16H33" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  plus: '<path d="M32 16v32M16 32h32" stroke="#26ab45" stroke-width="6" stroke-linecap="round"/>',
  check:
    '<path d="m16 33 11 11 23-26" fill="none" stroke="#23ad45" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
  heart:
    '<path d="M32 54C-8 30 9 1 31 20 54-2 74 29 32 54" fill="#fa5061" stroke="#ffd2ae" stroke-width="3"/>',
  paw: '<ellipse cx="32" cy="42" rx="17" ry="14" fill="#1f8bc5"/><ellipse cx="12" cy="27" rx="7" ry="10" transform="rotate(-22 12 27)" fill="#1f8bc5"/><ellipse cx="25" cy="15" rx="7" ry="10" fill="#1f8bc5"/><ellipse cx="41" cy="16" rx="7" ry="10" fill="#1f8bc5"/><ellipse cx="53" cy="29" rx="7" ry="9" transform="rotate(22 53 29)" fill="#1f8bc5"/>',
  fire: '<path d="M35 6c5 17-8 17-1 30 6-1 9-6 9-13 20 24 8 36-10 37S4 42 15 27c0 8 4 10 7 11C17 24 33 20 35 6" fill="#ff8829"/><path d="M31 35c2 11 12 12 7 21-17 7-20-9-7-21" fill="#ffda79"/>',
  trash:
    '<path d="m18 22 3 32h22l3-32M13 18h38M26 11h12M28 29v17m8-17v17" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  steak:
    '<path d="M11 43C-2 21 25 5 43 11c14 4 20 20 10 29-7 7-14 4-19 10-8 9-18 3-23-7" fill="#b66c47" stroke="#f4cf9b" stroke-width="5"/><path d="m15 24 17 20m-6-27 18 21m-5-20 12 13" stroke="#804a30" stroke-width="4" stroke-linecap="round"/><ellipse cx="18" cy="39" rx="5" ry="6" fill="#f3c59a"/>',
  leaves:
    '<path d="M31 52C6 49 3 28 13 12 31 14 39 31 31 52" fill="#32ac32"/><path d="M29 53C23 26 41 8 59 11 58 34 47 49 29 53" fill="#75ce35"/><path d="M30 54 48 24m-17 27-13-25" stroke="#e2e5a1" stroke-width="3" stroke-linecap="round"/>',
  hay: '<rect x="7" y="17" width="50" height="34" rx="9" fill="#e4af33" stroke="#f7d88b" stroke-width="3"/><path d="m13 26 38-1m-38 9h38m-38 8 38 1" stroke="#f2d184" stroke-width="3" stroke-linecap="round"/><path d="M22 17v34m20-34v34" stroke="#a57f48" stroke-width="4"/>',
  plate:
    '<rect x="5" y="18" width="54" height="33" rx="6" fill="#eaf7ff" stroke="#87b6d1" stroke-width="3"/><rect x="12" y="24" width="40" height="20" rx="3" fill="#c7e5f0"/>',
  sad: '<circle cx="32" cy="32" r="24" fill="#eed59c"/><circle cx="24" cy="28" r="3" fill="#90683d"/><circle cx="42" cy="28" r="3" fill="#90683d"/><path d="M23 44q10-12 20 0" stroke="#90683d" stroke-width="3" fill="none" stroke-linecap="round"/>',
  clock:
    '<circle cx="32" cy="32" r="23" stroke="#a98954" stroke-width="4" fill="#fff1ce"/><path d="M32 17v16l10 7" stroke="#a98954" stroke-width="4" fill="none" stroke-linecap="round"/>',
};
shapes.fillet =
  '<rect x="9" y="20" width="13" height="29" rx="6" fill="#ffc6ab"/><rect x="26" y="16" width="13" height="33" rx="6" fill="#ffb391"/><rect x="43" y="20" width="13" height="29" rx="6" fill="#ffc6ab"/><path d="m11 30 8 5m9-9 9 5m9-1 8 5" stroke="#fff0dd" stroke-width="3"/>';
shapes.water =
  '<path d="M32 6C25 18 12 31 12 41a20 20 0 0 0 40 0C52 31 39 18 32 6" fill="#39b9ee" stroke="#d9f7ff" stroke-width="3"/><path d="M22 39q-3 9 6 11" fill="none" stroke="#e5fbff" stroke-width="4" stroke-linecap="round"/>';

// ---- 2.6 meta UI art (no emoji): currencies, menu, boosts, accessories, facilities.
Object.assign(shapes, {
  gem: '<path d="M14 22 22 10h20l8 12-18 30Z" fill="#5fd0ff" stroke="#e6faff" stroke-width="3" stroke-linejoin="round"/><path d="M14 22h36M22 10l10 12 10-12M32 22v30" stroke="#2f9fd8" stroke-width="2.5" fill="none"/><path d="M24 14l-4 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  gems: '<path d="M6 34 11 26h13l5 8-11.5 19Z" fill="#7ad9ff" stroke="#e6faff" stroke-width="2"/><path d="M35 34 40 26h13l5 8-11.5 19Z" fill="#5fd0ff" stroke="#e6faff" stroke-width="2"/><path d="M18 20 24 10h16l6 10-14 24Z" fill="#43c2fb" stroke="#e6faff" stroke-width="3"/><path d="M18 20h28M32 20v24" stroke="#2491cc" stroke-width="2"/>',
  trophy: '<path d="M18 8h28v16a14 14 0 0 1-28 0Z" fill="#ffc83d" stroke="#fff0a6" stroke-width="3"/><path d="M18 14H9q0 13 11 15M46 14h9q0 13-11 15" fill="none" stroke="#e0a21d" stroke-width="4"/><path d="M28 38h8v8h-8z" fill="#e0a21d"/><rect x="19" y="46" width="26" height="9" rx="3" fill="#2d78b8"/><path d="M32 14l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8Z" fill="#fff6c8"/>',
  bolt: '<path d="M36 5 13 36h15l-5 23 25-33H33Z" fill="#ffcf3f" stroke="#fff1a6" stroke-width="3" stroke-linejoin="round"/>',
  bag: '<path d="M12 22h40l-4 34H16Z" fill="#ff7aa2" stroke="#ffd6e3" stroke-width="3" stroke-linejoin="round"/><path d="M23 26v-8a9 9 0 0 1 18 0v8" fill="none" stroke="#c94a74" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="38" r="6" fill="#ffd6e3"/>',
  quest: '<rect x="12" y="8" width="40" height="50" rx="8" fill="#fff6dc" stroke="#e6b65a" stroke-width="3"/><rect x="24" y="4" width="16" height="9" rx="4" fill="#e6b65a"/><path d="m20 27 5 5 9-10M20 43h24" stroke="#2fb35b" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  snow: '<g stroke="#5fc8f5" stroke-width="5" stroke-linecap="round"><path d="M32 6v52M10 19l44 26M10 45l44-26"/><path d="m25 11 7 7 7-7M25 53l7-7 7 7" fill="none"/></g><circle cx="32" cy="32" r="6" fill="#e6f8ff"/>',
  crown: '<path d="M8 46 12 18l12 14 8-20 8 20 12-14 4 28Z" fill="#ffc83d" stroke="#fff0a6" stroke-width="3" stroke-linejoin="round"/><rect x="9" y="46" width="46" height="8" rx="3" fill="#e0a21d"/><circle cx="32" cy="38" r="4" fill="#ff5e7a"/><circle cx="20" cy="40" r="3" fill="#5fd0ff"/><circle cx="44" cy="40" r="3" fill="#5fd0ff"/>',
  scarf: '<path d="M10 20q22 12 44 0v10q-22 12-44 0Z" fill="#ff6b6b" stroke="#ffd0c4" stroke-width="3"/><path d="M38 30 44 56h-10l-2-24" fill="#ff6b6b" stroke="#ffd0c4" stroke-width="3"/><path d="M16 24v8m8-5v8m8-6v8m8-8v8" stroke="#fff" stroke-width="3"/>',
  yuzu: '<circle cx="32" cy="38" r="20" fill="#ffb22e" stroke="#ffe08a" stroke-width="3"/><path d="M32 18c2-8 10-12 16-10-2 7-8 11-16 10" fill="#6cc04a"/><circle cx="25" cy="32" r="3" fill="#ffd36b"/>',
  bow: '<path d="M32 32 8 18v28Zm0 0 24-14v28Z" fill="#ff78b0" stroke="#ffd1e6" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="32" r="7" fill="#e0508b"/>',
  glasses: '<circle cx="19" cy="34" r="11" fill="#bfefff" stroke="#2a5677" stroke-width="4"/><circle cx="45" cy="34" r="11" fill="#bfefff" stroke="#2a5677" stroke-width="4"/><path d="M30 33q2-3 4 0M8 31 3 26m53 5 5-5" stroke="#2a5677" stroke-width="4" fill="none" stroke-linecap="round"/>',
  cookie: '<circle cx="32" cy="32" r="24" fill="#e3a35b" stroke="#f8d29a" stroke-width="3"/><circle cx="23" cy="24" r="4" fill="#6b3f1f"/><circle cx="39" cy="22" r="3.5" fill="#6b3f1f"/><circle cx="40" cy="39" r="4" fill="#6b3f1f"/><circle cx="25" cy="41" r="3" fill="#6b3f1f"/>',
  bell: '<path d="M32 8a4 4 0 0 1 4 4 16 16 0 0 1 12 16v12l6 7H10l6-7V28a16 16 0 0 1 12-16 4 4 0 0 1 4-4" fill="#ffc83d" stroke="#fff0a6" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="52" r="5" fill="#e0a21d"/>',
  cart: '<rect x="10" y="30" width="44" height="18" rx="4" fill="#ff8fb8" stroke="#ffd6e3" stroke-width="3"/><path d="M10 30h44l-4-12H14Z" fill="#fff" stroke="#ff8fb8" stroke-width="3"/><circle cx="20" cy="51" r="5" fill="#2a5677"/><circle cx="44" cy="51" r="5" fill="#2a5677"/><circle cx="26" cy="12" r="7" fill="#ffc1d9"/><circle cx="38" cy="12" r="7" fill="#c9b6ff"/><path d="M26 19v11m12-11v11" stroke="#f1d6a8" stroke-width="2"/>',
  gift: '<rect x="10" y="26" width="44" height="30" rx="4" fill="#5fc8a8" stroke="#d8fff2" stroke-width="3"/><rect x="7" y="18" width="50" height="10" rx="3" fill="#7fdcbd" stroke="#d8fff2" stroke-width="3"/><path d="M32 18v38" stroke="#ffcf3f" stroke-width="6"/><path d="M32 18c-6-10-16-8-12-2 3 3 12 2 12 2s9 1 12-2c4-6-6-8-12 2" fill="#ffcf3f"/>',
  ad: '<rect x="6" y="12" width="52" height="40" rx="9" fill="#2a5677"/><path d="m27 23 13 9-13 9Z" fill="#fff"/>',
  noads: '<rect x="6" y="12" width="52" height="40" rx="9" fill="#2a5677"/><text x="32" y="38" font-size="16" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">AD</text><path d="M10 54 54 10" stroke="#ff5e6c" stroke-width="6" stroke-linecap="round"/>',
  chestwood: '<path d="M8 28V20a10 10 0 0 1 10-10h28a10 10 0 0 1 10 10v8" fill="#c89560" stroke="#8c623d" stroke-width="3"/><rect x="6" y="26" width="52" height="28" rx="5" fill="#c89560" stroke="#8c623d" stroke-width="3"/><path d="M18 11v42M46 11v42M7 30h50" stroke="#8c623d" stroke-width="3"/><rect x="27" y="24" width="10" height="13" rx="3" fill="#fff6cb"/>',
  lion: '<circle cx="32" cy="33" r="25" fill="#f39a2b"/><circle cx="32" cy="35" r="17" fill="#ffd36b"/><circle cx="25" cy="32" r="3" fill="#3c2a1c"/><circle cx="39" cy="32" r="3" fill="#3c2a1c"/><path d="M28 40q4 4 8 0" stroke="#3c2a1c" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="38" rx="4" ry="3" fill="#7a4a2a"/>',
});

// 2.7 · LiveOps icons
Object.assign(shapes, {
  giraffe:
    '<path d="M26 58V30l-6-14h22l-4 14v28Z" fill="#f2c25a"/><circle cx="31" cy="16" r="11" fill="#f2c25a"/><path d="M24 7v-5m14 5V2" stroke="#9b6b2e" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="2" r="3" fill="#9b6b2e"/><circle cx="38" cy="2" r="3" fill="#9b6b2e"/><circle cx="27" cy="38" r="4" fill="#c98a35"/><circle cx="34" cy="48" r="3.5" fill="#c98a35"/><circle cx="30" cy="27" r="3" fill="#c98a35"/><ellipse cx="31" cy="21" rx="7" ry="5" fill="#ffe3a3"/><circle cx="26" cy="14" r="2.2" fill="#243341"/><circle cx="36" cy="14" r="2.2" fill="#243341"/>',
  zebra:
    '<rect x="11" y="14" width="42" height="42" rx="18" fill="#fff" stroke="#30383f" stroke-width="3"/><path d="M14 30h10m-11 9h12m28-9H43m11 9H42M24 15l4 10m12-10-4 10" stroke="#30383f" stroke-width="5" stroke-linecap="round"/><path d="M22 6q10 8 20 0v12H22Z" fill="#30383f"/><ellipse cx="32" cy="45" rx="12" ry="8" fill="#c9ced2"/><circle cx="25" cy="32" r="2.6" fill="#243341"/><circle cx="39" cy="32" r="2.6" fill="#243341"/>',
  calendar:
    '<rect x="8" y="12" width="48" height="44" rx="9" fill="#fff" stroke="#9bc6dd" stroke-width="3"/><path d="M8 26h48v-5a9 9 0 0 0-9-9H17a9 9 0 0 0-9 9Z" fill="#f36d6d"/><path d="M20 6v12m24-12v12" stroke="#5f7c8f" stroke-width="5" stroke-linecap="round"/><path d="m21 40 7 7 15-15" fill="none" stroke="#3cbf66" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  party:
    '<path d="M32 4 12 56h40Z" fill="#7d6cf0"/><path d="M24 25h16m-20 14h24" stroke="#ffd84f" stroke-width="5"/><circle cx="32" cy="6" r="6" fill="#ff7aa8"/><path d="M10 56h44" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  flower:
    '<path d="M8 42q24-16 48 0" fill="none" stroke="#66b84a" stroke-width="6" stroke-linecap="round"/><g fill="#ff8ab4"><circle cx="14" cy="36" r="8"/><circle cx="50" cy="36" r="8"/></g><g fill="#ffd166"><circle cx="24" cy="30" r="8"/><circle cx="40" cy="30" r="8"/></g><circle cx="32" cy="28" r="9" fill="#ffffff"/><circle cx="32" cy="28" r="4" fill="#ffb43d"/>',
  chef:
    '<path d="M18 34q-12-2-10-14 4-11 16-7 4-9 13-7 9 2 10 10 11-1 12 9 0 10-11 9v4H18Z" fill="#fff" stroke="#cfe0ea" stroke-width="3"/><rect x="17" y="38" width="31" height="14" rx="3" fill="#fff" stroke="#cfe0ea" stroke-width="3"/><path d="M27 41v8m6-8v8m6-8v8" stroke="#dce8ef" stroke-width="3"/>',
  lollipop:
    '<path d="M32 36v24" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M32 36v24" stroke="#e9d9c4" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="22" r="18" fill="#ff6f9f" stroke="#fff" stroke-width="3"/><path d="M32 22m-11 0a11 11 0 1 1 11 11 7 7 0 1 1-7-7 3.5 3.5 0 1 1 3.5 3.5" fill="none" stroke="#ffe36e" stroke-width="4.5" stroke-linecap="round"/>',
  foodbox:
    '<path d="M8 24 32 13l24 11v24L32 59 8 48Z" fill="#f4a34a"/><path d="M32 35 8 24l24-11 24 11Z" fill="#ffc977"/><path d="M32 35v24" stroke="#d9802b" stroke-width="3"/><path d="m20 18 24 11v8l-6 3v-8L14 21" fill="#fff4d2"/><circle cx="21" cy="40" r="5" fill="#fff"/><path d="m18.5 40 2 2 3.5-4" stroke="#e46d3f" stroke-width="2" fill="none"/>',
  rat:
    '<ellipse cx="34" cy="44" rx="20" ry="14" fill="#b9c2cc"/><circle cx="20" cy="34" r="13" fill="#c9d1d9"/><circle cx="12" cy="22" r="7" fill="#f6b3c0" stroke="#c9d1d9" stroke-width="3"/><circle cx="27" cy="21" r="7" fill="#f6b3c0" stroke="#c9d1d9" stroke-width="3"/><circle cx="16" cy="33" r="2.6" fill="#243341"/><circle cx="25" cy="33" r="2.6" fill="#243341"/><circle cx="19" cy="40" r="3" fill="#ff8aa0"/><path d="M53 48q10 4 6 12" fill="none" stroke="#f6b3c0" stroke-width="3" stroke-linecap="round"/><path d="M10 17q-6-9 4-12 1-5 8-4 6 0 7 6 7 0 6 7H11Z" fill="#fff" stroke="#cfe0ea" stroke-width="2"/>',
  race:
    '<path d="M14 6v54" stroke="#6d4f36" stroke-width="5" stroke-linecap="round"/><path d="M16 8h38v26H16Z" fill="#fff"/><path d="M16 8h9.5v6.5H16Zm19 0h9.5v6.5H35Zm-9.5 6.5H35V21h-9.5Zm19 0H54V21h-9.5ZM16 21h9.5v6.5H16Zm19 0h9.5v6.5H35Zm-9.5 6.5H35V34h-9.5Zm19 0H54V34h-9.5Z" fill="#2e3d4a"/>',
});
// 2.9 · week-one dishes (clay webp art; these vectors are the fallback)
Object.assign(shapes, {
  "raw-corn": '<ellipse cx="34" cy="32" rx="22" ry="11" transform="rotate(-25 34 32)" fill="#ffd23f"/><path d="M10 44q2-14 14-12-6 8-14 12Z" fill="#7cc95b"/>',
  corn: '<ellipse cx="34" cy="32" rx="22" ry="11" transform="rotate(-25 34 32)" fill="#f2a93a"/><circle cx="30" cy="34" r="3" fill="#8a4a1f"/><circle cx="40" cy="28" r="3" fill="#8a4a1f"/><path d="M10 44q2-14 14-12-6 8-14 12Z" fill="#7cc95b"/>',
  "raw-carrot": '<path d="M20 14 46 52 28 20Z" fill="#ff8a2a"/><path d="M20 14l-4-10m4 10 6-9m-6 9-9-3" stroke="#5fbf45" stroke-width="4" stroke-linecap="round"/>',
  carrot: '<path d="M18 36h28l-4 20H22Z" fill="#7fc8f8"/><path d="M24 36V12m8 24V8m8 28V12" stroke="#ff8a2a" stroke-width="6" stroke-linecap="round"/>',
});
// 2.10.3 · fruit shelf, smoothies and recipe hints (clay webp; vector fallbacks)
Object.assign(shapes, {
  banana: '<path d="M18 14q-6 26 18 38 10 4 14-2-18-6-24-36Z" fill="#ffd84a"/>',
  apple: '<circle cx="32" cy="36" r="18" fill="#ff5a5f"/><path d="M32 18v-6" stroke="#8a5a2a" stroke-width="3"/>',
  orange: '<circle cx="32" cy="34" r="18" fill="#ffa12e"/><circle cx="32" cy="16" r="3" fill="#6aa53a"/>',
  "smoothie-banana": '<path d="M20 22h24l-3 32H23Z" fill="#ffd84a"/><path d="M36 22l6-14" stroke="#8fd4ff" stroke-width="3"/>',
  "smoothie-apple": '<path d="M20 22h24l-3 32H23Z" fill="#ff6b6f"/><path d="M36 22l6-14" stroke="#8fd4ff" stroke-width="3"/>',
  "smoothie-orange": '<path d="M20 22h24l-3 32H23Z" fill="#ffa12e"/><path d="M36 22l6-14" stroke="#8fd4ff" stroke-width="3"/>',
  blender: '<rect x="18" y="44" width="28" height="12" rx="4" fill="#3fb98a"/><path d="M22 16h20l-3 28H25Z" fill="#cfefff"/><rect x="20" y="12" width="24" height="6" rx="3" fill="#2a77c4"/>',
  board: '<rect x="10" y="30" width="44" height="18" rx="5" fill="#e6b97c"/><path d="M16 36h22" stroke="#dfe8ee" stroke-width="4" stroke-linecap="round"/>',
  knife: '<path d="M30 30 54 14 50 26 34 38Z" fill="#d9e6ee"/><path d="M12 48 30 34l4 4-16 14Z" fill="#b06a3a"/>',
  grill: '<rect x="10" y="34" width="44" height="16" rx="5" fill="#e2533f"/><rect x="12" y="26" width="40" height="8" rx="3" fill="#3a3f4a"/><ellipse cx="32" cy="24" rx="12" ry="5" fill="#c5683a"/>',
});
// 2.10.1 · Food trays upgrade (clay webp; vector fallback)
Object.assign(shapes, {
  robot: '<ellipse cx="32" cy="44" rx="24" ry="9" fill="#5fd3b8"/><ellipse cx="32" cy="34" rx="15" ry="13" fill="#fff"/><rect x="23" y="31" width="18" height="7" rx="3" fill="#26313d"/>',
  "board-tight": '<rect x="6" y="22" width="52" height="22" rx="6" fill="#e6b97c"/><path d="M14 30h26" stroke="#dfe8ee" stroke-width="5" stroke-linecap="round"/>',
  trays: '<rect x="12" y="34" width="44" height="14" rx="5" fill="#3f93cf"/><rect x="8" y="22" width="44" height="14" rx="5" fill="#6cbcec"/><ellipse cx="32" cy="24" rx="11" ry="6" fill="#c5683a"/>',
});
export const ICON_NAMES = Object.keys(shapes);
export const EVENT_ART = {festival:'party',family:'heart',rush:'bolt',night:'star'};
export const BOOST_ART = {snack:'cookie',broom:'broom',bell:'bell',turbo:'fire'};
export function vectorIcon(name) { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${shapes[name] || shapes.paw}</svg>`; }
export function icon(name) {
  const safe = shapes[name] || ['chestsilver','chestgold','chestgiant'].includes(name) ? name : 'paw';
  return `<svg class="clay-icon" viewBox="0 0 64 64" aria-hidden="true"><image href="./assets/icons/clay/${safe}.webp" width="64" height="64"/></svg>`;
}
export function fillIcons(root = document) {
  root
    .querySelectorAll("[data-icon]")
    .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
}
