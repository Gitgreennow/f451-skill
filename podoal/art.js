// 그림: 아이콘, 포도알 캐릭터, 포도송이
const ICONS = {
  home: '<path d="M12 3 2.5 11.2c-.7.6-.3 1.8.7 1.8H5v6.5c0 .8.7 1.5 1.5 1.5H10v-5.500h4V21h3.500c.8 0 1.500-.7 1.500-1.500V13h1.800c1 0 1.400-1.200.7-1.800z"/>',
  target: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m0 3.500a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13"/><circle cx="12" cy="12" r="3.300"/>',
  heart: '<path d="M12 21C5 16 2 12.500 2 8.500A5.500 5.500 0 0 1 12 5.300 5.500 5.500 0 0 1 22 8.500C22 12.500 19 16 12 21"/>',
  photo: '<path fill-rule="evenodd" d="M5 4h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3m2.500 3.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4M5 17h14l-5-7-3.500 4.500L8.500 13z"/>',
  bag: '<path fill-rule="evenodd" d="M9 3h6a2 2 0 0 1 2 2v2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2m.500 2.500V7h5V5.500zM10.500 12v2.500h3V12z"/>',
  book: '<path d="M11 5.500C9 4 6 3.500 3 4a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1c3-.4 6 .1 8 1.800zM13 5.500c2-1.500 5-2 8-1.500a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1c-3-.4-6 .1-8 1.800z"/>',
  flame: '<path d="M12.500 1.500c.8 4-4.800 6-6.700 10.500C4 16.500 7 22.500 12 22.500s8.500-4.300 7.700-9c-.4-2.600-1.800-4.300-3-5.500-.2 1.600-.8 2.500-1.800 3 .4-3.500-.4-7-2.400-9.500"/>',
  plus: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>',
  check: '<path d="M9.500 19.500 3 13l2.800-2.800 3.700 3.600 8.700-8.600L21 8z"/>',
  lock: '<path fill-rule="evenodd" d="M7 10V8a5 5 0 0 1 10 0v2a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2m2.500 0h5V8a2.500 2.500 0 0 0-5 0z"/>',
  star: '<path d="m12 2 3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z"/>',
  left: '<path d="M15 4 7 12l8 8 2.500-2.500L12 12l5.500-5.500z"/>',
  right: '<path d="m9 4 8 8-8 8-2.500-2.500L12 12 6.500 6.500z"/>',
  close: '<path d="M6 3.500 3.500 6l6 6-6 6L6 20.500l6-6 6 6 2.500-2.500-6-6 6-6L18 3.500l-6 6z"/>',
  gear: '<path fill-rule="evenodd" d="m10 2-.5 2.700-2 1L5 4.800 3 8.200 5 10v4l-2 1.800 2 3.400 2.500-.9 2 1L10 22h4l.5-2.700 2-1 2.500.9 2-3.400-2-1.800v-4l2-1.800-2-3.400-2.500.9-2-1L14 2zm2 6.500a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7"/>',
  pen: '<path d="M16.500 2.500 21.500 7.500 8.500 20.500 2.500 21.500 3.500 15.500z"/>',
  trash: '<path d="M9 2h6v2h5v3H4V4h5zM5.500 9h13L17.500 22h-11z"/>',
  play: '<path d="M7 3.500v17l14-8.500z"/>',
  drop: '<path d="M12 2c4 5 7 8.500 7 12.500a7 7 0 0 1-14 0C5 10.500 8 7 12 2"/>',
  moon: '<path d="M14 2.500A8 8 0 0 0 21.500 14 10 10 0 1 1 14 2.500"/>',
  run: '<path d="M2 9h3V6h3.500v4.500h7V6H19v3h3v6h-3v3h-3.500v-4.500h-7V18H5v-3H2z"/>',
  shoe: '<path d="M3 6c2 1.500 4 1.500 6 0l4 5c2 1.500 8 1 9 5v3H3z"/>',
  scale: '<path fill-rule="evenodd" d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2m7 3a6 6 0 0 0-5 2.500L10 11h1l2-3-.5 3H14l3-2.500A6 6 0 0 0 12 6"/>',
  plane: '<path d="M21.500 2.500c1 1 .4 2.600-.8 3.800L17 10l2.500 9-2 2L13 14l-4 4 .3 2.500L7.800 22 6 18l-4-1.800 1.500-1.500L6 15l4-4-7-4.500 2-2L14 7l3.700-3.700c1.200-1.200 2.800-1.800 3.800-.8"/>',
  fork: '<path d="M5 2h1.800v6h1.400V2H10v7c0 1.500-.8 2.600-2 3v10H7V12C5.800 11.600 5 10.500 5 9zM15 2c3 1 4 5 4 8.500 0 1.500-.8 2.500-2 2.500v9h-2z"/>',
  frame: '<path fill-rule="evenodd" d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1m2.500 3.500v11h11v-11zm1.500 9 3-5 2 3 1-1.500 2 3.500z"/>',
  spark: '<path d="M11 2c.8 5.500 3 8 8.500 9-5.500 1-7.700 3.500-8.500 9-.8-5.500-3-8-8.500-9C8 10 10.200 7.500 11 2M19.500 15c.3 2 1 2.800 3 3.200-2 .4-2.700 1.200-3 3.300-.3-2.100-1-2.900-3-3.300 2-.4 2.700-1.200 3-3.200"/>',
  leaf: '<path d="M4 20C2 10 8 3 21 3c0 13-7 18-14 16l4-7-6 8z"/>',
  chat: '<path d="M5 3h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-7l-5 4.500V17H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3"/>',
  search: '<path fill-rule="evenodd" d="M10 2a8 8 0 1 0 4.700 14.500l5 5 2-2-5-5A8 8 0 0 0 10 2m0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[n] || ''}</svg>`;

// 메뉴 아이콘은 두 가지 이상 색으로
const NAVI = {
  home: '<path d="M5 13h22v13a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="#ffd9a0"/><path d="M16 2 2 13.500c-1.500 1.300-.6 3.500 1.300 3.500h25.400c1.900 0 2.800-2.200 1.300-3.500z" fill="#8a4dff"/><path d="M12.500 29v-7a3.500 3.500 0 0 1 7 0v7z" fill="#a1561b"/>',
  goals: '<circle cx="16" cy="17" r="13" fill="#ff4b4b"/><circle cx="16" cy="17" r="8.500" fill="#fff"/><circle cx="16" cy="17" r="4" fill="#ff4b4b"/><path d="m16 17 9-9" stroke="#34204f" stroke-width="2.600" stroke-linecap="round"/><path d="m23 9 1-6 2 3 4 1-4 4z" fill="#ffc800"/>',
  health: '<path d="M16 29C6 22 2 16.500 2 11a7.500 7.500 0 0 1 14-3.700A7.500 7.500 0 0 1 30 11c0 5.500-4 11-14 18" fill="#ff5c8a"/><path d="M6 15h5l2.500-5 4 9 2.500-4h6" stroke="#fff" stroke-width="2.800" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  memories: '<rect x="2" y="8" width="28" height="20" rx="5" fill="#1cb0f6"/><path d="M10 8l2-4h8l2 4z" fill="#0d85c2"/><circle cx="16" cy="18" r="7" fill="#fff"/><circle cx="16" cy="18" r="4.500" fill="#34204f"/><circle cx="25.500" cy="12.500" r="1.800" fill="#ffc800"/>',
  portfolio: '<path d="M11 9V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3" fill="none" stroke="#a1561b" stroke-width="3"/><rect x="2" y="8" width="28" height="20" rx="5" fill="#ff9600"/><path d="M2 14c9 5 19 5 28 0v4c-9 5-19 5-28 0z" fill="#d97700"/><rect x="13" y="15" width="6" height="7" rx="2" fill="#ffe08a"/>',
  wiki: '<path d="M16 8C12 5 7 4 2 5v20c5-1 10 0 14 3z" fill="#12c99b"/><path d="M16 8c4-3 9-4 14-3v20c-5-1-10 0-14 3z" fill="#0a9c78"/><path d="M6 11c2.500 0 4.500.5 6.500 1.500M6 16c2.500 0 4.500.5 6.500 1.500M26 11c-2.500 0-4.500.5-6.500 1.500" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>'
};
const nav = k => `<svg class="ni" viewBox="0 0 32 32" aria-hidden="true">${NAVI[k]}</svg>`;

// 두 주인공. a: 동그란 보라 포도 / b: 갸름한 분홍 포도, 노란 리본
const INK = '#2a1547';
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="ga" cx=".34" cy=".24" r=".86"><stop stop-color="#cdb0ff"/><stop offset=".42" stop-color="#9a68f8"/><stop offset="1" stop-color="#6330d2"/></radialGradient>
<radialGradient id="gb" cx=".34" cy=".24" r=".86"><stop stop-color="#ffd3ea"/><stop offset=".42" stop-color="#ff92c8"/><stop offset="1" stop-color="#df5299"/></radialGradient>
<linearGradient id="gl1" x2="1" y2="1"><stop stop-color="#a9e58a"/><stop offset="1" stop-color="#3f9f62"/></linearGradient>
<radialGradient id="gt" cx=".35" cy=".25" r=".85"><stop stop-color="#b8ecc4"/><stop offset=".5" stop-color="#6cc592"/><stop offset="1" stop-color="#3b8f74"/></radialGradient>
<linearGradient id="gy" x2="0" y2="1"><stop stop-color="#ffe27a"/><stop offset="1" stop-color="#ffb92e"/></linearGradient>
<linearGradient id="gc" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient>
<linearGradient id="gw" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs></svg>`);
const SKIN = { a: ['#9a5cff', '#7434e0', '#c9a6ff'], b: ['#ff7dbd', '#e64f9a', '#ffc4e2'], x: ['#ffffff59', '#ffffff26', '#ffffff66'] };
const MOODS = { great: '최고', good: '좋아', soso: '그냥', tired: '피곤', sad: '슬픔' };
function face(m) {
  const ln = (d, w = 4.500) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
  const eye = (x, py = 57, lid = '') => `<ellipse cx="${x}" cy="55" rx="11.500" ry="13.500" fill="#fff"/><circle cx="${x + (x < 50 ? 2 : -2)}" cy="${py}" r="7.500" fill="${INK}"/><circle cx="${x + (x < 50 ? 4.500 : .5)}" cy="${py - 3}" r="2.600" fill="#fff"/>${lid}`;
  const eyes = { great: ln('M26 57q9-15 18 0', 5.500) + ln('M56 57q9-15 18 0', 5.500), tired: ln('M26 55q9 7 18 0', 5) + ln('M56 55q9 7 18 0', 5), soso: eye(36, 55) + eye(64, 55) + ln('M25 40h20') + ln('M55 40h20'), sad: eye(36, 60) + eye(64, 60) + ln('M25 41q9-1 15-7') + ln('M75 41q-9-1-15-7') }[m] || eye(36) + eye(64);
  const mouth = {
    great: `<path d="M35 70h30q0 19-15 19T35 70" fill="${INK}"/><path d="M40 82q10-7 20 0-4 7-10 7t-10-7" fill="#ff5c7a"/><path d="M39 70h22v3q-11 4-22 0z" fill="#fff"/>`,
    good: `<path d="M41 75q9 11 18 0z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
    soso: ln('M42 79q8-4 16 0'), tired: `<ellipse cx="50" cy="78" rx="6" ry="7" fill="${INK}"/>`, sad: ln('M41 83q9-10 18 0') + '<path d="M78 62c5 7 7 10 7 13a7 7 0 0 1-14 0c0-3 2-6 7-13" fill="#5fd0ff"/>'
  }[m] || '';
  return `<ellipse cx="22" cy="72" rx="7" ry="5" fill="#ff5c9a" opacity=".5"/><ellipse cx="78" cy="72" rx="7" ry="5" fill="#ff5c9a" opacity=".5"/>${eyes}${mouth}`;
}
function head(who, mood) {
  const b = who === 'b', P = b ? 'M50 15c25 0 39 20 39 44 0 26-17 41-39 41S11 85 11 59c0-24 14-44 39-44' : 'M50 16a43 43 0 1 1 0 86 43 43 0 0 1 0-86';
  return `<path d="M50 21q-1-9 4-15" stroke="#8d6248" stroke-width="6.500" fill="none" stroke-linecap="round"/><path d="M53 15c3-14 24-18 34-8-6 12-22 17-34 8" fill="url(#gl1)"/><path d="M56 14q14 0 26-6" stroke="#fff" stroke-opacity=".45" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="${P}" fill="url(#g${who})"/><ellipse cx="34" cy="31" rx="17" ry="9" fill="url(#gw)" transform="rotate(-32 34 31)"/>${b ? '<g transform="translate(25 18) rotate(-22)"><path d="M0 0C-9-12-21-9-20 0s11 12 20 0C9-12 21-9 20 0S9 12 0 0" fill="url(#gy)"/><circle r="5" fill="#ff9f43"/></g>' : ''}${face(mood)}`;
}
const grape = (who = 'a', mood = 'good', cls = '') => `<svg class="grape ${cls}" viewBox="0 0 100 104" aria-hidden="true">${head(who, mood)}</svg>`;

// 손에 드는 물건 (손 위치가 0,0)
const PROPS = {
  pencil: '<g transform="rotate(28)"><path d="M-7-44H7V8L0 22-7 8z" fill="#ffc800"/><path d="M0-44h7V8H0z" fill="#e0a100"/><path d="M-7 8H7L0 22z" fill="#ffe3bd"/><path d="M-3 16h6L0 22z" fill="#2b1645"/><path d="M-7-44H7v-6a7 7 0 0 0-14 0z" fill="#ff5c7a"/></g>',
  flag: '<path d="M0 26v-88" stroke="#8a4b1d" stroke-width="6" stroke-linecap="round"/><path d="M3-60c15-9 23 7 40-2v28c-17 9-25-7-40 2z" fill="#ff6b7d"/><path d="M22-57c7 3 13 0 21-5v28c-8 5-14 8-21 5z" fill="#e64f66"/>',
  bell: '<g transform="rotate(-10)"><path d="M-22 0h44" stroke="#dfe6ee" stroke-width="7"/><rect x="-34" y="-17" width="14" height="34" rx="5" fill="#ff9600"/><rect x="20" y="-17" width="14" height="34" rx="5" fill="#ff9600"/><rect x="-41" y="-10" width="8" height="20" rx="3" fill="#c96b00"/><rect x="33" y="-10" width="8" height="20" rx="3" fill="#c96b00"/></g>',
  camera: '<g transform="rotate(-8)"><rect x="-26" y="-22" width="52" height="38" rx="9" fill="#2b1645"/><path d="M-26-6h52v10h-52z" fill="#ff9600"/><circle r="14" cy="-3" fill="#fff"/><circle r="9.500" cy="-3" fill="#1cb0f6"/><circle cx="-3" cy="-6" r="3" fill="#fff"/><rect x="-18" y="-29" width="14" height="8" rx="3" fill="#2b1645"/></g>',
  trophy: '<path d="M-20-40h40c0 24-7 36-20 38-13-2-20-14-20-38" fill="#ffc800"/><path d="M4-40h16C20-16 13-4 0-2c5-9 5-24 4-38" fill="#e0a100"/><path d="M-20-34h-10c0 14 5 20 14 21M20-34h10c0 14-5 20-14 21" stroke="#e0a100" stroke-width="5" fill="none"/><path d="M-5-4H5V8H-5z" fill="#e0a100"/><rect x="-14" y="6" width="28" height="9" rx="3" fill="#8a4b1d"/>',
  book: '<g transform="rotate(-6)"><path d="M0-14C-10-22-24-22-32-18v34c10-3 22-2 32 5z" fill="#fff"/><path d="M0-14c10-8 24-8 32-4v34C22 13 10 14 0 21z" fill="#ffeec2"/><path d="M-34 14c12-4 24-2 34 6 10-8 22-10 34-6v7C22 18 10 19 0 27c-10-8-22-9-34-6z" fill="#ff5c7a"/><path d="M-25-8c7-1 12 0 18 3M-25 1c7-1 12 0 18 3M8-5c6-3 11-4 17-3" stroke="#b9a4d8" stroke-width="3" stroke-linecap="round" fill="none"/></g>',
  heart: '<path d="M0 12C-19-2-24-10-24-20A13 13 0 0 1 0-27a13 13 0 0 1 24 7C24-10 19-2 0 12" fill="#ff4b6e"/><path d="M-15-22q1-5 6-6" stroke="#ffb3c4" stroke-width="5" stroke-linecap="round" fill="none"/>', '': ''
};
function bodyG(who, mood, prop = '') {
  const d = SKIN[who][1], ln = p => `<path d="${p}" stroke="${d}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  return `<ellipse cx="72" cy="149" rx="44" ry="6" fill="#2a1547" opacity=".16"/>${ln('M54 116v24')}${ln('M88 116v24')}<path d="M40 148c0-9 8-12 19-11v11zM74 148c0-9 8-12 19-11v11z" fill="${who === 'a' ? 'url(#gy)' : 'url(#ga)'}"/>${ln('M30 92Q12 98 14 78')}<g transform="translate(21 18)">${head(who, mood)}</g>${ln(prop ? 'M110 92q18 6 20-10' : 'M110 88q22-4 20-26')}<g transform="translate(131 80)">${PROPS[prop]}</g><circle cx="131" cy="${prop ? 82 : 60}" r="7" fill="${SKIN[who][0]}"/>`;
}
const buddy = (who, mood = 'good', prop = '', cls = '') => `<svg class="buddy ${cls}" viewBox="0 0 176 152" aria-hidden="true">${bodyG(who, mood, prop)}</svg>`;
const put = (x, y, k, inner, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})">${inner}</g>`;

// 한 주 = 두 사람 x 7일 = 14알
function bunch(fill) {
  let i = 0, s = '';
  [5, 4, 3, 2].forEach((n, r) => {
    for (let k = 0; k < n; k++) {
      const x = 100 + (k - (n - 1) / 2) * 34, y = 66 + r * 30, w = fill[i++] || 'x', [c] = SKIN[w];
      s += w === 'x' ? `<g transform="translate(${x} ${y})"><circle r="19.500" fill="#fff" opacity=".34"/><circle r="15" fill="none" stroke="#fff" stroke-width="2.500" stroke-opacity=".8" stroke-dasharray="4 6"/></g>` : `<g transform="translate(${x} ${y})"><circle r="20.500" fill="url(#g${w})"/><path d="M-13-6q2-6 8-8" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="-6" r="4.200" fill="#fff"/><circle cx="6" r="4.200" fill="#fff"/><circle cx="-5.500" cy=".6" r="2.500" fill="${INK}"/><circle cx="5.500" cy=".6" r="2.500" fill="${INK}"/><path d="M-3.500 7q3.500 4 7 0" stroke="${INK}" stroke-width="2.200" fill="none" stroke-linecap="round"/></g>`;
    }
  });
  return `<svg class="bunch" viewBox="0 0 200 184" role="img" aria-label="포도송이 ${fill.length}알 채움"><path d="M100 52Q94 24 100-4" stroke="#8a4b1d" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M103 38c4-32 42-42 68-22-8 28-42 40-68 22" fill="url(#gl1)"/><path d="M98 40C90 12 56 6 36 24c12 24 42 32 62 16" fill="url(#gl1)"/>${s}</svg>`;
}

/* ---------- 풍경 ---------- */
const at = (cls, vb, inner) => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
const CLOUD = '<path d="M22 50a18 18 0 0 1 2-36 26 26 0 0 1 48-4 20 20 0 0 1 28 18 12 12 0 0 1-4 22z" fill="url(#gc)"/>';
const TREE = '<ellipse cx="42" cy="112" rx="30" ry="5" fill="#2a1547" opacity=".16"/><path d="M37 66h10l2 46H35z" fill="#9b6f58"/><circle cx="42" cy="42" r="38" fill="url(#gt)"/><ellipse cx="30" cy="20" rx="15" ry="8" fill="url(#gw)" transform="rotate(-30 30 20)"/>';
const cluster = (x, y, c = 0) => [[0, 0], [12, 0], [24, 0], [6, 10], [18, 10], [12, 20]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="7.500" fill="url(#g${c ? 'b' : 'a'})"/>`).join('');
const VINE = '<ellipse cx="70" cy="106" rx="66" ry="5" fill="#2a1547" opacity=".16"/><path d="M16 22v84M124 22v84" stroke="#9b6f58" stroke-width="8" stroke-linecap="round"/><path d="M4 46h132" stroke="#b98a6d" stroke-width="6" stroke-linecap="round"/><path d="M8 48C-4 22 22 6 38 18 48-4 82-2 90 16c18-10 46 2 42 28-14 14-30 6-38 4-12 12-32 10-40 0-12 10-32 12-46 0" fill="url(#gt)"/><path d="M24 26q8-8 16-2M58 14q10-8 20 0M98 26q10-6 18 2" stroke="#fff" stroke-opacity=".45" stroke-width="4" fill="none" stroke-linecap="round"/>' + cluster(24, 56) + cluster(60, 58, 1) + cluster(92, 54);
const HOUSE = '<ellipse cx="60" cy="107" rx="58" ry="5" fill="#2a1547" opacity=".16"/><path d="M88 16h13v28H88z" fill="#c9a08c"/><path d="M20 50h80v52a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z" fill="#fffaf3"/><path d="M76 50h24v52a6 6 0 0 1-6 6H76z" fill="#efdfe6"/><path d="M54 11a9 9 0 0 1 12 0l46 40a5 5 0 0 1-3 8H11a5 5 0 0 1-3-8z" fill="url(#gb)"/><path d="M42 108V84a12 12 0 0 1 24 0v24z" fill="#9b6f58"/><rect x="78" y="68" width="16" height="17" rx="5" fill="url(#gy)"/>';
const FLOWERS = [[10, 24, '#ffc800'], [34, 12, '#ff7dbd'], [56, 28, '#fff'], [78, 14, '#ffc800']].map(([x, y, c]) => `<path d="M${x} ${y}v22" stroke="#2e9e5b" stroke-width="4" stroke-linecap="round"/><g fill="${c}"><circle cx="${x - 5}" cy="${y}" r="5"/><circle cx="${x + 5}" cy="${y}" r="5"/><circle cx="${x}" cy="${y - 5}" r="5"/><circle cx="${x}" cy="${y + 5}" r="5"/></g><circle cx="${x}" cy="${y}" r="3.500" fill="#ff9600"/>`).join('');
const daypart = (h = new Date().getHours()) => h < 5 || h >= 20 ? 'night' : h < 9 ? 'dawn' : h < 17 ? 'noon' : 'dusk';
let sid = 0;
function scenery(H) {
  const id = 'h' + ++sid + '-'; let hn = 0;   // 언덕은 가로로 늘어나고, 소품은 제자리
  const hill = (y, a, b, c) => `<linearGradient id="${id + ++hn}" gradientUnits="userSpaceOnUse" x1="0" y1="${y - 30}" x2="0" y2="${y + 170}"><stop style="stop-color:color-mix(in srgb,${c},#fff var(--lit))"/><stop offset="1" style="stop-color:${c}"/></linearGradient><path d="M0 ${y}C18 ${y - a} 34 ${y - a} 52 ${y} S86 ${y + b} 100 ${y - b}V${H}H0z" fill="url(#${id + hn})"/>`;
  return `<svg class="hills" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">${hill(268, 44, 26, 'var(--h1)')}${hill(320, -20, 22, 'var(--h2)')}${hill(468, 26, 20, 'var(--h3)')}${hill(640, -24, 24, 'var(--h4)')}${hill(815, 26, 22, 'var(--h5)')}${hill(985, -18, 20, 'var(--h6)')}</svg>`
    + '<i class="orb"></i>' + [[8, 40], [22, 120], [41, 30], [55, 150], [70, 70], [88, 26], [93, 170], [33, 190]].map(([x, y], i) => `<i class="st" style="left:${x}%;top:${y}px;--s:${3 + i % 3}px"></i>`).join('')
    + at('cloud c1', '0 0 116 52', CLOUD) + at('cloud c2', '0 0 116 52', CLOUD)
    + at('pp house', '0 0 120 110', HOUSE) + at('pp t1', '0 0 84 114', TREE) + at('pp t2', '0 0 84 114', TREE) + at('pp v1', '0 0 140 110', VINE) + at('pp v2', '0 0 140 110', VINE) + at('pp v3', '0 0 140 110', VINE) + at('pp f1', '0 0 90 50', FLOWERS) + at('pp f2', '0 0 90 50', FLOWERS) + at('pp t3', '0 0 84 114', TREE);
}
function road(pts, H) {
  let d = `M${pts[0][0]} ${pts[0][1] - 46}L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i], m = (y - b) / 2; d += `C${a} ${b + m} ${x} ${y - m} ${x} ${y}`; }
  const [x, y] = pts.at(-1); d += `C${x} ${y + 50} ${x + 40} ${H - 40} ${x + 60} ${H + 40}`;
  return `<svg class="road" width="400" height="${H}" viewBox="0 0 400 ${H}" aria-hidden="true"><path d="${d}" transform="translate(0 7)" stroke="var(--rd)" stroke-width="58" fill="none" stroke-linecap="round"/><path d="${d}" stroke="var(--r)" stroke-width="58" fill="none" stroke-linecap="round"/><path d="${d}" stroke="var(--rl)" stroke-width="4" stroke-dasharray="1 18" fill="none" stroke-linecap="round"/></svg>`;
}

// 메뉴마다 다른 장면
const SCENES = {
  goals: (a, b) => `<path d="M20 230 160 58q10-12 20 0l36 46 22-24q9-9 18 1l140 149z" fill="#ff9d57"/><path d="M170 53q6 1 10 6l36 45 14 126H130z" fill="#ef8045"/><path d="m160 58q10-12 20 0l24 32-14 12-14-12-14 14-24-8z" fill="#fff"/><circle cx="322" cy="40" r="22" fill="#fff" opacity=".75"/>${put(196, 62, .86, bodyG(a, 'great', 'flag'))}${put(44, 112, .64, bodyG(b, 'good'))}`,
  health: (a, b) => `<path d="M-1440 150q45-26 90 0t90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0v90H-1440z" fill="#78b4fa"/><path d="M-1440 172q45-22 90 0t90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0 90 0v90H-1440z" fill="#5a94ee"/>${[[26, 60, 1], [330, 40, .8], [168, 30, .6]].map(([x, y, k]) => put(x, y, k, '<path d="M0-22C10-8 16 0 16 9a16 16 0 0 1-32 0C-16 0-10-8 0-22" fill="#fff" opacity=".8"/>')).join('')}${put(170, 38, .98, bodyG(a, 'great', 'bell'))}${put(40, 66, .82, bodyG(b, 'good'))}`,
  memories: (a, b) => `${[[62, 60, -12, '#1cb0f6', '#58cc02'], [312, 62, 12, '#ffc800', '#ff9600']].map(([x, y, r, c, d]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-38" y="-42" width="76" height="88" rx="6" fill="#fff"/><rect x="-30" y="-34" width="60" height="56" rx="3" fill="${c}"/><path d="m-30 22 20-28 16 18 10-10 14 20z" fill="${d}"/><circle cx="14" cy="-20" r="7" fill="#fff"/></g>`).join('')}<path d="M-1400 170q500 34 1000 20 200 10 400-8 90-34 180-10t180-8q200-20 400 10v90H-1400z" fill="#f58aa8"/>${put(90, 58, .88, bodyG(b, 'great'))}${put(186, 48, .94, bodyG(a, 'good', 'camera'))}`,
  portfolio: (a, b) => `<path d="M180 0 70 210h220z" fill="#fff" opacity=".13"/><path d="M40 150h90v60H40z" fill="#3643c4"/><path d="M130 118h108v92H130z" fill="#ffc800"/><path d="M200 118h38v92h-38z" fill="#e0a100"/><path d="M238 164h90v46h-90z" fill="#3643c4"/><path d="m172 138 6 13 14 1-11 9 4 14-13-8-12 8 4-14-11-9 14-1z" fill="#fff"/>${put(112, -6, .82, bodyG(a, 'great', 'trophy'))}${put(20, 48, .68, bodyG(b, 'good'))}<g fill="#ff7dbd"><circle cx="300" cy="60" r="6"/><circle cx="60" cy="24" r="5"/></g><g fill="#58cc02"><circle cx="330" cy="110" r="5"/><circle cx="26" cy="70" r="5"/></g>`,
  wiki: (a, b) => `${[['#8a4dff', 36, 178, 150], ['#ff9600', 52, 150, 130], ['#ff5c7a', 30, 124, 160]].map(([c, x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="28" rx="7" fill="${c}"/><path d="M${x + 14} ${y + 5}h${w - 14}v18h-${w - 14}z" fill="#fff"/><path d="M${x + 14} ${y + 14}h${w - 14}" stroke="#d9cdea" stroke-width="3"/>`).join('')}${put(48, 8, .78, bodyG(b, 'great'))}${put(200, 62, .96, bodyG(a, 'good', 'book'))}<path d="M206 20c2 14 8 20 22 22-14 2-20 8-22 22-2-14-8-20-22-22 14-2 20-8 22-22M318 24c1.500 9 5 13 14 14-9 1.500-13 5-14 14-1.500-9-5-13-14-14 9-1.500 13-5 14-14" fill="#fff"/>`
};
const sceneArt = (k, me) => at('art', '0 0 360 206', SCENES[k](me, me === 'a' ? 'b' : 'a'));
const COVERS = {
  trip: '<path d="M0 0h320v240H0z" fill="#7fdcff"/><circle cx="250" cy="62" r="32" fill="#ffc800"/><path d="M0 150h320v90H0z" fill="#1899d6"/><path d="M40 168C70 96 150 96 184 168z" fill="#58cc02"/><path d="M112 114c40 0 60 28 72 54h-60z" fill="#3f9401"/><path d="M0 190q40-14 80 0t80 0 80 0 80 0v50H0z" fill="#ffe3a8"/><g transform="translate(150 62) rotate(-14)"><path d="M-54-6C-20-18 30-16 58-2c4 10-6 14-20 14h-70z" fill="#fff"/><path d="M-6 4h26L-18 38h-14z" fill="#ff5c7a"/><path d="M-54-6-66-28h14l16 20z" fill="#ff5c7a"/></g>',
  food: '<path d="M0 0h320v240H0z" fill="#ffb84d"/><path d="M0 170h320v70H0z" fill="#c25a1b"/><path d="M118 60q-14-16 0-32M160 54q-14-16 0-32M202 60q-14-16 0-32" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M58 104h204c0 60-40 92-102 92S58 164 58 104" fill="#ff4b4b"/><path d="M180 104h82c0 60-40 92-102 92 24-22 26-56 20-92" fill="#cf2f3c"/><ellipse cx="160" cy="104" rx="102" ry="22" fill="#fff"/><ellipse cx="160" cy="105" rx="90" ry="16" fill="#ffd36b"/><path d="M92 104q14-10 28 0t28 0 28 0 28 0" stroke="#e8a21d" stroke-width="5" fill="none"/><circle cx="196" cy="98" r="15" fill="#fff"/><circle cx="196" cy="98" r="7" fill="#ff9600"/><path d="M240 40 176 108M262 48l-76 62" stroke="#5c2a0d" stroke-width="7" stroke-linecap="round"/>',
  show: '<path d="M0 0h320v240H0z" fill="#8a4dff"/><path d="M160 0 70 200h180z" fill="#a679ff"/><path d="M0 200h320v40H0z" fill="#5a22c4"/><rect x="82" y="42" width="156" height="126" rx="6" fill="#ffc800"/><path d="M238 48v114a6 6 0 0 1-6 6H88l10-14h126V56z" fill="#e0a100"/><rect x="98" y="58" width="124" height="94" fill="#fff"/><circle cx="136" cy="96" r="24" fill="#ff5c7a"/><path d="M160 152l30-62 32 62z" fill="#1cb0f6"/><path d="M98 152v-22q30-18 62 22z" fill="#58cc02"/>',
  etc: '<path d="M0 0h320v240H0z" fill="#ff8fb3"/><path d="M0 190q80-30 160 0t160 0v50H0z" fill="#e8496e"/><path d="M110 104q10 50 40 90M168 76v118M226 112q-14 46-46 82" stroke="#fff" stroke-width="3" fill="none"/><ellipse cx="108" cy="74" rx="32" ry="38" fill="#ffc800"/><ellipse cx="168" cy="48" rx="34" ry="40" fill="#8a4dff"/><ellipse cx="228" cy="82" rx="32" ry="38" fill="#1cb0f6"/><path d="M92 62q4-14 14-16M150 36q4-14 14-16M212 70q4-14 14-16" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>'
};
const cover = k => `<svg class="cv" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${COVERS[k] || COVERS.etc}</svg>`;
const chest = on => at('chest', '0 0 120 100', `${on ? '<path d="M60 0l8 26 24-14-14 24H42L28 12l24 14z" fill="#ffe08a"/><path d="M14 44C14 20 30 14 60 14s46 6 46 30z" fill="#6327d1" transform="translate(0 -8)"/><path d="M22 40h76v14H22z" fill="#ffc800"/>' : '<path d="M14 52C14 26 30 18 60 18s46 8 46 34z" fill="#a679ff"/><path d="M52 18h16v34H52z" fill="#ffc800"/>'}<rect x="12" y="50" width="96" height="44" rx="8" fill="#8a4dff"/><path d="M12 78h96v8a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z" fill="#6327d1"/><path d="M52 50h16v44H52z" fill="#e0a100"/><rect x="47" y="54" width="26" height="22" rx="6" fill="#ffc800"/><circle cx="60" cy="64" r="4.500" fill="#2b1645"/>`);
const tank = (n, who) => `<div class="tank" style="--w:${n / 8}">${grape(who, n >= 6 ? 'great' : n >= 3 ? 'good' : 'tired', 'dip')}<div class="sea"><svg viewBox="0 0 400 20" preserveAspectRatio="none"><path d="M0 12q25-14 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v10H0z" fill="currentColor"/></svg></div></div>`;
const MART = { sleep: '<path d="M52 8a36 36 0 1 0 36 52A40 40 0 0 1 52 8" fill="#ffe08a"/><path d="m82 14 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff"/>', move: '<path d="M24 50h52" stroke="#fff" stroke-width="9"/><rect x="12" y="26" width="17" height="48" rx="6" fill="#ff4b4b"/><rect x="71" y="26" width="17" height="48" rx="6" fill="#ff4b4b"/><rect x="3" y="36" width="10" height="28" rx="4" fill="#b32330"/><rect x="87" y="36" width="10" height="28" rx="4" fill="#b32330"/>', steps: '<path d="M8 34c10 8 22 8 32-2l22 24c12 6 30 4 32 20v6H8z" fill="#fff"/><path d="M6 74h90v8a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6z" fill="#ff5c7a"/><path d="m44 46 8-7M53 56l8-7" stroke="#8a4dff" stroke-width="5" stroke-linecap="round"/>', weight: '<rect x="10" y="14" width="80" height="74" rx="16" fill="#fff"/><path d="M26 46a26 26 0 0 1 48 0z" fill="#1cb0f6"/><path d="m50 46 10-16" stroke="#2b1645" stroke-width="5" stroke-linecap="round"/>' };
const mart = k => at('mart', '0 0 100 100', MART[k]);
