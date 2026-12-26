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

// 포도알 캐릭터. who: a(보라) b(분홍) x(빈 알)
const SKIN = { a: ['#9b5cf0', '#7a3bd0', '#c9a5ff'], b: ['#ff86c8', '#e2559f', '#ffc7e6'], x: ['#e6dcf3', '#d3c5e6', '#f5effb'] };
const MOODS = { great: '최고', good: '좋아', soso: '그냥', tired: '피곤', sad: '슬픔' };
function face(m) {
  const eye = (x, o = '') => `<ellipse cx="${x}" cy="54" rx="5.500" ry="7" fill="#2e1a4d"/><circle cx="${x + 2}" cy="51" r="2.200" fill="#fff"/>${o}`;
  const line = d => `<path d="${d}" fill="none" stroke="#2e1a4d" stroke-width="4" stroke-linecap="round"/>`;
  const eyes = { great: line('M28 56q6-9 12 0') + line('M60 56q6-9 12 0'), tired: line('M28 54h12') + line('M60 54h12') }[m] || eye(35) + eye(65);
  const mouth = {
    great: '<path d="M38 64h24q-1 15-12 15T38 64" fill="#2e1a4d"/><path d="M43 74q7-6 14 0-3 5-7 5t-7-5" fill="#ff7d9c"/>',
    good: line('M41 66q9 10 18 0'), soso: line('M43 69h14'),
    tired: '<ellipse cx="50" cy="70" rx="5" ry="6" fill="#2e1a4d"/>', sad: line('M41 73q9-10 18 0') + '<path d="M74 62c4 6 5 8 5 10a5 5 0 0 1-10 0c0-2 1-4 5-10" fill="#6fd0ff"/>'
  }[m] || line('M41 66q9 10 18 0');
  return `${eyes}<ellipse cx="25" cy="66" rx="6" ry="4" fill="#ff9ec4" opacity=".8"/><ellipse cx="75" cy="66" rx="6" ry="4" fill="#ff9ec4" opacity=".8"/>${mouth}`;
}
function grape(who = 'a', mood = 'good', cls = '') {
  const [c, d, l] = SKIN[who] || SKIN.a;
  return `<svg class="grape ${cls}" viewBox="0 0 100 104" aria-hidden="true"><path d="M50 18q-2-9 5-15" stroke="#7a5230" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M53 15c6-13 24-13 30-4-8 9-22 12-30 4" fill="#58cc02"/><path d="M53 15c10-1 20-3 30-4-8 9-22 12-30 4" fill="#46a302"/><circle cx="50" cy="60" r="42" fill="${d}"/><path d="M50 18a42 42 0 0 1 38 60A46 46 0 0 1 12 78 42 42 0 0 1 50 18" fill="${c}"/><ellipse cx="29" cy="34" rx="10" ry="6" fill="${l}" transform="rotate(-38 29 34)"/>${face(mood)}</svg>`;
}
// 한 주 = 두 사람 x 7일 = 14알
function bunch(fill) {
  let i = 0, s = '';
  [5, 4, 3, 2].forEach((n, r) => {
    for (let k = 0; k < n; k++) {
      const x = 100 + (k - (n - 1) / 2) * 35, y = 62 + r * 31, w = fill[i++] || 'x', [c, d, l] = SKIN[w];
      s += `<g transform="translate(${x} ${y})"><circle r="19.500" fill="${d}"/><path d="M0-19.500A19.500 19.500 0 0 1 17 9 22 22 0 0 1-17 9 19.500 19.500 0 0 1 0-19.500" fill="${c}"/><ellipse cx="-8" cy="-10" rx="5" ry="3" fill="${l}" transform="rotate(-38 -8 -10)"/>${w === 'x' ? '' : '<circle cx="-5.500" cy="0" r="2.300" fill="#2e1a4d"/><circle cx="5.500" cy="0" r="2.300" fill="#2e1a4d"/><path d="M-3 5q3 3.500 6 0" stroke="#2e1a4d" stroke-width="2" fill="none" stroke-linecap="round"/>'}</g>`;
    }
  });
  return `<svg class="bunch" viewBox="0 0 200 180" role="img" aria-label="포도송이 ${fill.length}알 채움"><path d="M100 46q-4-20 6-38" stroke="#a87443" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M104 32c10-28 48-30 64-10-16 22-46 28-64 10" fill="#7be02a"/><path d="M104 32c22 0 44-4 64-10-16 22-46 28-64 10" fill="#58cc02"/><path d="M98 34C88 12 58 10 44 26c14 18 38 22 54 8" fill="#58cc02"/>${s}</svg>`;
}
