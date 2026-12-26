'use strict';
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
  search: '<path fill-rule="evenodd" d="M10 2a8 8 0 1 0 4.700 14.500l5 5 2-2-5-5A8 8 0 0 0 10 2m0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10"/>',
  code: '<path d="M8.500 5 11 7.500 6.500 12l4.500 4.500L8.500 19l-7-7zM15.500 5l7 7-7 7-2.500-2.500 4.500-4.500L13 7.500z"/>',
  music: '<path d="M8 4.500 21 2v14.500a3.500 3.500 0 1 1-3-3.460V7.600l-7 1.400v9.500a3.500 3.500 0 1 1-3-3.460z"/>',
  coin: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M6 8h2.200l1.200 5L11 8h2l1.600 5 1.200-5H18l-2.300 8.500h-2.200L12 12l-1.500 4.500H8.300z"/>',
  cup: '<path fill-rule="evenodd" d="M3 6h14v2h1.500a3.500 3.500 0 0 1 0 7h-2A6 6 0 0 1 11 19H9a6 6 0 0 1-6-6zm14 4.200v2.600h1.300a1.300 1.300 0 0 0 0-2.600zM3 20.500h14v2H3z"/>',
  undo: '<path d="M10 3v5h4a7 7 0 0 1 0 14H7v-3h7a4 4 0 0 0 0-8h-4v5L2.500 9.500z"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ---------- 토끼: 한 가지 색 심볼, 기분은 귀와 눈으로 ---------- */
const MOODS = { great: '최고', good: '좋아', soso: '그냥', tired: '피곤', sad: '슬픔' };
let rid = 0;
function rabbit(who = 'a', mood = 'good', cls = '') {   // mood: 기분 이름 또는 1(축 처짐)~10(최고)
  const id = 'rb' + ++rid, v = typeof mood === 'number' ? Math.max(1, Math.min(10, Math.round(mood))) : 0;
  const N = [0, 124, 104, 82, 58, 34, 18, 11, 8, 6, 5][v], L = v ? -N : { great: -7, good: -9, soso: -9, tired: -52, sad: -118 }[mood] ?? -9, R = v ? N : { great: 7, good: 9, soso: 42, tired: 52, sad: 118 }[mood] ?? 9;
  const low = v && v <= 4;   // 처진 귀는 짧고 낮게 달아 그림 밖으로 나가지 않게
  const ear = (x, r, fold) => `<g transform="translate(${low ? x + (x < 50 ? 3 : -3) : x} ${low ? 58 : 52}) rotate(${r})${low ? ' scale(.86)' : ''}">${fold ? '<path d="M-8.500 0C-11-14-10-27-4-32 2-37 9-33 16-27c7 6 10 14 7 18-4 5-11 0-14.500-6Q9-7 8.500 0z" fill="#fff"/>' : '<path d="M-8.500 0C-12-20-9-45 0-45S12-20 8.500 0z" fill="#fff"/><path d="M-3-12C-5-24-3-37 0-37s5 13 3 25z" fill="#000"/>'}</g>`;
  const ln = (d, w = 3.6) => `<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, dot = (r, y = 67) => `<circle cx="38.500" cy="${y}" r="${r}"/><circle cx="61.500" cy="${y}" r="${r}"/>`;
  let eyes, mouth, more = '';
  if (v) {
    eyes = v >= 9 ? ln('M34 68q4-7 8 0M58 68q4-7 8 0') : v === 1 ? ln('M34 66q4 4 8 0M58 66q4 4 8 0') : dot([0, 0, 3.2, 3.3, 3.5, 3.6, 3.7, 4, 4.6][v]);
    if (v <= 4) eyes += ln(v <= 2 ? 'M32 60l9-5M68 60l-9-5' : 'M33 59l7-2.500M67 59l-7-2.500', 2.8);
    if (v <= 2) more = `<path d="M${v === 1 ? 69 : 68} 71c3.500 5 5 6.500 5 9a5 5 0 0 1-10 0c0-2.500 1.500-4 5-9" fill="#000"/>` + (v === 1 ? '<path d="M31 71c3.500 5 5 6.500 5 9a5 5 0 0 1-10 0c0-2.500 1.500-4 5-9" fill="#000"/>' : '');
    mouth = v === 10 ? '<path d="M41 75h18q0 13-9 13t-9-13" fill="#000"/>' : v === 9 ? '<path d="M43 76h14q0 9-7 9t-7-9" fill="#000"/>' : ln([0, 'M43 86q7-9 14 0', 'M44 84q6-7 12 0', 'M45 82q5-5 10 0', 'M45 81q5-2.500 10 0', 'M45 79h10', 'M45 78q5 3 10 0', 'M44 77q6 6 12 0', 'M42 76q8 9 16 0'][v]);
  } else {
    eyes = mood === 'great' ? ln('M34 68q4-6 8 0M58 68q4-6 8 0') : mood === 'tired' ? ln('M34 67h8M58 67h8') : dot(3.6);
    mouth = ln({ great: 'M43 77q7 8 14 0', sad: 'M45 81q5-5 10 0', soso: 'M45 79h10', tired: 'M46 79h8' }[mood] || 'M45 77.500q5 5 10 0');
  }
  const spark = v === 10 ? `<path d="M14 30q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9${who === 'b' ? '' : 'M87 24q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8'}" fill="#fff"/>` : '';
  return `<svg class="rab ${cls}" viewBox="0 0 100 100" aria-hidden="true"><mask id="${id}"><g>${ear(39, L)}${ear(61, R, who === 'b' && (v ? v >= 5 : !['sad', 'tired'].includes(mood)))}<ellipse cx="50" cy="70" rx="29" ry="25" fill="#fff"/>${spark}</g>${eyes}${mouth}${more}</mask><rect width="100" height="100" fill="currentColor" mask="url(#${id})"/></svg>`;
}

/* ---------- 링: max 조각 중 n조각이 찬 원 ---------- */
function ring(n, max, inner, o = {}) {
  max = Math.max(1, max); const full = n >= max, seg = max <= 14 ? Math.round(max) : 1, C = 45, pt = t => { const g = t * 2 * Math.PI; return `${(50 + C * Math.sin(g)).toFixed(2)} ${(50 - C * Math.cos(g)).toFixed(2)}`; };
  const gap = seg > 1 ? .011 : 0, arc = (s, e) => e - s >= .999 ? 'M50 5a45 45 0 1 1 0 90 45 45 0 1 1 0-90' : `M${pt(s)}A${C} ${C} 0 ${e - s > .5 ? 1 : 0} 1 ${pt(e)}`;
  let p = '';
  if (seg > 1) for (let i = 0; i < seg; i++) { const d = arc(i / seg + gap, (i + 1) / seg - gap); p += `<path d="${d}" class="${i < n ? 'on' : ''}"/>${i === Math.floor(n) ? `<path d="${d}" class="nx" pathLength="1"/>` : ''}`; }
  else p = `<path d="${arc(0, 1)}"/>${max > 1 && n > 0 ? `<path class="on" d="${arc(0, Math.min(1, n / max))}"/>` : ''}<path d="${arc(0, 1)}" class="nx" pathLength="1"/>`;
  return `<span class="ring ${full ? 'full' : ''} ${o.cls || ''}"><svg viewBox="0 0 100 100" aria-hidden="true">${p}</svg><span class="in">${inner}</span></span>`;
}
const cover = k => `<span class="cv">${ic({ trip: 'plane', food: 'fork', show: 'frame' }[k] || 'star')}</span>`;
