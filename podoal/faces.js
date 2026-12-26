'use strict';
/* ---------- 과장된 토끼 얼굴 10장 (앱 아이콘처럼 꽉 찬 얼굴) ----------
   1 영혼 가출, 2 녹는 중, 3 몸살, 4 글썽, 5 무표정, 6 멀쩡, 7 씨익, 8 파티, 9 감동, 10 초월 */
const FUR = {   // [배경 위, 배경 아래, 털, 밝은 털, 그늘, 귀 속]
  a: { ok: ['#6a45d8', '#8a62f0', '#a98bff', '#cdbcff', '#7f5be6', '#ffb3d9'], ill: ['#4d4a86', '#6d6aa3', '#a9a2d0', '#cfcbe4', '#7f79ad', '#c79ab8'], sick: ['#6b78a6', '#8c9cb4', '#a8c0b4', '#d2e2d0', '#78988f', '#d8aec0'] },
  b: { ok: ['#d63f86', '#ee6aa3', '#ff9cc4', '#ffd0e2', '#e4649c', '#fff0b8'], ill: ['#8a4a70', '#a86a8c', '#d3a3ba', '#ead0da', '#a9738f', '#e6cda4'], sick: ['#a0608e', '#bb8799', '#d6c6a8', '#eee4cb', '#ae9a86', '#ecb6b0'] }
};
function face(who = 'a', lv = 5, cls = '') {
  const v = Math.max(1, Math.min(10, Math.round(lv))), id = 'fc' + ++rid, up = v === 10, P = up ? who === 'b' ? ['#ff8fd0', '#ffc078', '#c93a97', '#ee78bf', '#9a2179', '#fff0c2'] : ['#7f6bff', '#f07fd6', '#5e35d6', '#8f68f7', '#43209f', '#b8f4ff'] : FUR[who][v <= 2 ? 'ill' : v === 3 ? 'sick' : 'ok'], [B1, B2, F, H, D, I] = P, K = '#241a3a', u = n => `url(#${id}${n})`;
  const el = (x, y, a, b, f, m = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${m}/>`, pa = (d, f, m = '') => `<path d="${d}" fill="${f}" ${m}/>`, ln = (d, c = K, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const eye = (x, y, a, b, px, py, pa1 = 7.5, pb = 10.5, pc = K) => el(x, y, a, b, '#fff') + el(x + px, y + py, pa1, pb, pc) + el(x + px - pa1 * .4, y + py - pb * .45, pa1 * .42, pb * .34, '#fff');
  const drop = (x, y, s = 1, c = '#8fd4ff') => `<g transform="translate(${x} ${y}) scale(${s})">${pa('M0-8C4-2 6 1 6 4.500A6 6 0 0 1-6 4.500C-6 1-4-2 0-8z', c)}${el(-2, 4, 1.4, 2.2, '#ffffffb0')}</g>`;
  const star = (x, y, s, c = '#fff') => pa(`M${x} ${y - s}q${s * .16} ${s * .84} ${s} ${s}q-${s * .84} ${s * .16}-${s} ${s}q-${s * .16}-${s * .84}-${s}-${s}q${s * .84}-${s * .16} ${s}-${s}`, c);
  const earUp = (x, r) => `<g transform="translate(${x} 50) rotate(${r})">${pa('M-14 4C-19-22-13-54 0-54S19-22 14 4z', u('e'))}${pa('M-7 0C-10-20-6-43 0-43S10-20 7 0z', I)}</g>`;
  const earFold = r => `<g transform="translate(84 48) rotate(${r})">${pa('M-14 4C-18-14-16-36-3-40 9-43 22-36 31-24 39-13 38 2 28 5 19 7 15-6 11-13 13-6 14 0 13 4z', u('e'))}${pa('M2-31C13-33 25-22 29-12c2 6 1 11-2 11C19-2 17-22 2-31z', I)}</g>`;
  const earDown = (x, s) => `<g transform="translate(${x} 44) scale(${s} 1)">${pa('M8-6C-8-14-22 2-24 26-26 46-20 60-12 60-2 60 0 36 12 14z', u('e'))}${pa('M0 2C-10 2-17 14-18 30-19 44-16 52-13 52-7 50-6 24 4 10z', I)}</g>`;
  const ears = v <= 3 ? '' : v === 4 ? earUp(30, -42) + earUp(90, 42) : earUp(36, v >= 8 ? -14 : -7) + (who === 'b' ? earFold(v >= 8 ? 8 : 0) : earUp(84, v >= 8 ? 14 : 7));
  const downs = v <= 3 ? earDown(17, 1) + earDown(103, -1) : '';
  const head = pa('M60 36C96 36 118 56 119 90 120 116 100 132 60 132S0 116 1 90C2 56 24 36 60 36z', u('f'));
  const cheeks = (y = 98, lift = 0) => el(41, y - lift, 23, 17, u('h')) + el(79, y - lift, 23, 17, u('h')), nose = (y = 84, c = up ? '#5df2ff' : '#ff6f9f') => pa(`M52 ${y - 4}q8-4 16 0 2 1 0 4l-6 6q-2 2-4 0l-6-6q-2-3 0-4z`, c) + el(57, y - 2.5, 2.6, 1.2, '#ffffff90');
  const teeth = (y, h = 9) => `<rect x="53" y="${y}" width="6.700" height="${h}" rx="2" fill="#fff"/><rect x="60.300" y="${y}" width="6.700" height="${h}" rx="2" fill="#fff"/>`, tongue = (x, y, a, b, r = 0) => `<g transform="rotate(${r} ${x} ${y})">${pa(`M${x - a} ${y}h${2 * a}v${b - a}a${a} ${a} 0 0 1-${2 * a} 0z`, '#ff7fa8')}${ln(`M${x} ${y + 2}v${b * .55}`, '#d94f80', 1.6)}</g>`;
  let bg = '', g = '', over = '', tilt = '';
  if (v === 1) {   // 눈은 X, 혀는 축, 영혼은 위로
    tilt = 'rotate(9 60 90) translate(-2 6)';
    const X = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r})">${ln(`M${-s} ${-s}L${s} ${s}M${s} ${-s}L${-s} ${s}`, K, 6.5)}</g>`;
    g = cheeks(100) + el(34, 70, 19, 20, '#fff') + X(34, 70, 7.5, 8) + el(87, 66, 15, 16, '#fff') + X(87, 66, 6, -12) + ln('M20 47q9-6 18-1M80 45q8-4 16 3', D, 3) + nose(88) + pa('M44 99q16-9 33 0 2 12-16 12T44 99z', K) + teeth(96, 7) + tongue(71, 102, 7, 24, -14);
    over = `<g transform="translate(90 29) rotate(10) scale(.88)" opacity=".94">${pa('M-15 13C-17-2-12-9-7-10-11-23-8-29-5-29-1-29-1-20-1-11H1C1-20 2-29 6-29 9-29 11-22 7-10 13-8 17 0 14 13 11 9 8 11 6 15 3 11 0 11-3 16-6 11-11 10-15 13z', '#fff')}${el(-5, -1, 1.8, 2.6, '#7c84a8')}${el(5, -1, 1.8, 2.6, '#7c84a8')}${el(0, 5.5, 2.4, 3, '#7c84a8')}</g>${ln('M75 45q-8 1-7 6', '#ffffffc0', 3)}`;
  } else if (v === 2) {   // 얼굴이 흘러내린다
    g = cheeks(108) + pa('M18 62C18 46 28 42 36 44c10 2 14 12 13 24-1 8-2 12-2 20 0 7-8 7-8 0 0-4-2-6-4-4-2 3-1 10-1 17 0 7-9 7-9 0C25 88 18 80 18 62z', '#fff') + el(35, 67, 7.5, 12, K) + el(32, 61, 3, 3.8, '#fff')
      + pa('M71 82c0-14 9-19 18-17 11 2 14 12 13 23-1 7-2 9-2 15 0 6-8 6-8 0 0-4-3-5-5-3-2 3 0 14 0 18 0 6-8 6-8 0C78 104 71 98 71 82z', '#fff') + el(88, 87, 7, 11, K) + el(85, 81, 2.8, 3.4, '#fff')
      + ln('M18 38q12-10 26-2M74 52q12-6 24 6', D, 3.5) + pa('M53 78q8-5 15 1 2 3-2 6-1 1-1 6 0 3-3 3t-3-4q0-5-3-7-5-3-3-5z', '#e0688f') + pa('M50 98q9-8 18 0l1 40H49z', K) + teeth(95, 11) + tongue(59, 116, 7, 16);
    over = pa('M0 0H120V14C116 14 117 30 110 30S106 16 100 16 94 24 90 24 86 12 78 12 72 40 64 40 60 14 52 14 46 22 41 22 38 12 30 12 26 34 18 34 12 16 0 18z', D, 'opacity=".55"');
  } else if (v === 3) {   // 콧물, 충혈, 식은땀
    const vein = (x, y, m) => ln(`M${x} ${y}l${5 * m} 3 ${2 * m} 4M${x + m} ${y + 9}l${5 * m} 0 ${2 * m}-2`, '#e8607a', 1.4);
    g = cheeks(101) + el(29, 100, 9, 5, '#e98a7c90') + el(92, 100, 9, 5, '#e98a7c90') + el(33, 69, 19, 21, '#f3a3ad') + el(33, 68, 16.5, 18.5, '#ffeef0') + vein(18, 61, 1) + el(36, 69, 7, 9, '#7a2338') + el(34, 65, 2.4, 3, '#fff')
      + el(88, 73, 18, 16, '#f3a3ad') + el(88, 73, 15.5, 13.5, '#ffeef0') + vein(103, 72, -1) + el(86, 77, 6.5, 7.5, '#7a2338') + pa('M69 74C70 58 82 52 91 54 101 56 107 64 107 74 95 66 82 67 69 74z', u('f')) + ln('M69 74C82 67 95 66 107 74', D, 3) + ln('M18 91q15 9 31-1M73 92q15 6 31-2', D, 2.5) + ln('M20 44q10-8 20-2M78 47q12-4 20 6', D, 3.5)
      + nose(86, '#e2566f') + pa('M43 106q5-9 11-5 6 3 12 0 8-4 12 5 1 9-17 9t-18-9z', K) + teeth(101, 6) + tongue(68, 107, 5.5, 8) + pa('M62 88h7c1 10-1 14 0 22 1 9-8 9-8 0 1-8 0-12 1-22z', '#d6ee8a') + el(64, 109, 1.5, 3.5, '#ffffffb0') + pa('M52 88h5q1 5 0 9-2 3-4 0-1-4-1-9z', '#d6ee8a');
    over = drop(16, 38, 1.05) + drop(62, 30, 1.25) + drop(104, 42, .9) + drop(108, 104, .8);
  } else if (v === 4) {   // 눈물이 그렁그렁
    const wet = (x, m) => el(x, 70, 21, 23, '#fff') + `<g clip-path="${u(m > 0 ? 'l' : 'r')}">${el(x, 71, 16.5, 20, K)}${el(x, 88, 22, 11, '#6fc3ff')}${el(x, 84, 14, 3, '#b8e4ff')}</g>` + el(x - 6 * m, 62, 7, 8, '#fff') + el(x + 7 * m, 73, 3.5, 4, '#fff') + pa(`M${x - 20 * m} 80q-6 10-5 17 1 7 7 6 6-1 5-8-1-8-1-10z`, '#6fc3ff');
    g = cheeks(103) + wet(33, 1) + wet(87, -1) + ln('M16 47q9-9 21-10M104 47q-9-9-21-10', D, 4.5) + nose(89) + ln('M47 107q4-5 7-1 3 4 6 0 3-4 6 0 3 4 7-1', K, 3.4) + ln('M54 114q6-2 12 0', D, 2.4);
  } else if (v === 5) {   // 할 말을 잃음
    const lid = x => el(x, 68, 17, 18, '#fff') + el(x + 5, 72, 7, 9, K) + el(x + 3, 68, 2.4, 2.8, '#fff') + pa(`M${x - 18} 67a18 19.500 0 0 1 36 0z`, D) + pa(`M${x - 18} 64a18 17.500 0 0 1 36 0z`, u('f')) + ln(`M${x - 18} 67h36`, D, 4.5);
    g = cheeks() + lid(34) + lid(86) + ln('M20 87q14 6 27-1M73 86q14 7 27 1', D, 2.2) + nose() + ln('M48 103h24', K, 3.8);
    over = drop(108, 50, 1);
  } else if (v === 6) {
    g = cheeks() + eye(35, 67, 17, 19, 3, 1, 8.5, 12) + eye(85, 67, 17, 19, -3, 1, 8.5, 12) + nose() + teeth(97, 8) + ln('M47 94q6 6 13 1 7 5 13-1', K, 3.4);
  } else if (v === 7) {   // 볼살이 눈을 밀어 올린 씨익
    g = eye(34, 64, 18, 20, 6, 0, 8.5, 13) + eye(86, 64, 18, 20, 6, 0, 8.5, 13) + pa('M2 78Q28 58 58 88L50 118H0z', u('f')) + pa('M118 78Q92 58 62 88l8 30h50z', u('f')) + cheeks(100) + el(20, 90, 10, 6, '#ff7fae80') + el(100, 90, 10, 6, '#ff7fae80') + ln('M16 45q13-11 27-3M78 36q14-6 25 6', D, 5) + nose(84) + pa('M34 95q26 14 53-5-2 24-28 23-20-1-25-18z', K) + pa('M36 97q25 12 49-4l-2 7q-23 13-45 2z', '#fff') + ln('M49 101v5M60 102v6M71 100v5', '#cfc7e6', 1.6);
  } else if (v === 8) {   // 파티 피리
    const glad = x => ln(`M${x - 14} 70q14-22 28 0`, K, 6.5);
    bg = [[14, 20, '#ffd84d', 20], [60, 12, '#5df2ff', -30], [106, 24, '#ffd84d', 40], [10, 56, '#7dffb0', 60], [112, 60, '#ff9c5b', -20]].map(([x, y, c, r]) => `<rect x="${x - 4}" y="${y - 2}" width="8" height="4.500" rx="1.500" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('');
    g = cheeks() + glad(33) + glad(87) + el(18, 88, 10, 7, '#ff6fa790') + el(102, 88, 10, 7, '#ff6fa790') + nose() + el(60, 99, 6, 5, K);
    over = `<g transform="translate(62 99) rotate(-14) scale(.88)">${pa('M-3-3.500 26-6.500V6.500L-3 3.500z', '#ffd84d')}${pa('M26-7C42-9 54-5 54 6S42 21 34 15c-6-5-1-14 6-11 5 2 3 8-1 7', 'none', 'stroke="#22c7a9" stroke-width="9" stroke-linecap="round"')}${ln('M31-7l1 1M43-6l0 1M53 3l-1 0M46 16l-1-1', '#fff3a8', 4)}</g>` + bg; bg = '';
  } else if (v === 9) {   // 두 볼을 감싸 쥐고 감동
    const gl = (x, m) => el(x, 66, 21, 23, '#fff') + el(x + m * 2, 67, 16, 19.5, K) + `<g clip-path="${u(m > 0 ? 'l' : 'r')}">${el(x + m * 2, 79, 11, 6.5, who === 'b' ? '#ff6fb0' : '#8f6bff')}</g>` + star(x - 3, 59, 9) + el(x + 8, 73, 3.2, 3.6, '#fff') + star(x - 7, 77, 4);
    g = cheeks() + gl(35, 1) + gl(85, -1) + ln('M20 38q9-6 18-3M100 38q-9-6-18-3', D, 4) + nose(86) + pa('M46 96q14-6 28 0 1 26-14 26T46 96z', K) + teeth(93.5, 8) + el(60, 116, 9, 6, '#ff7fa8') + `<g stroke="${D}" stroke-width="2.500">${pa('M-4 124C-2 96 8 82 22 85c11 3 16 14 12 25-3 8-8 12-9 20z', F)}${pa('M124 124c-2-28-12-42-26-39-11 3-16 14-12 25 3 8 8 12 9 20z', F)}</g>` + ln('M21 95q4 3 5 9M30 95q2 4 1 8M99 95q-4 3-5 9M90 95q-2 4-1 8', D, 2.4);
  } else {   // 초월: 눈에서 빛이 나온다
    const ray = (x, m) => pa(`M${x} 68L${x + m * 78} 38v66z`, u('b')) + el(x, 68, 18, 20, '#5df2ff') + el(x, 68, 11.5, 13.5, '#d8fdff') + el(x, 68, 5.5, 7, '#fff');
    bg = Array.from({ length: 14 }, (_, i) => `<path d="M60 70L${(60 + 130 * Math.cos(i * Math.PI / 7)).toFixed(1)} ${(70 + 130 * Math.sin(i * Math.PI / 7)).toFixed(1)}L${(60 + 130 * Math.cos((i + .5) * Math.PI / 7)).toFixed(1)} ${(70 + 130 * Math.sin((i + .5) * Math.PI / 7)).toFixed(1)}z" fill="${['#ffe9a8', '#ffc2e4', '#c9f4ff', '#fff'][i % 4]}" opacity=".34"/>`).join('');
    g = pa('M60 36C96 36 118 56 119 90 120 116 100 132 60 132S0 116 1 90C2 56 24 36 60 36z', 'none', `stroke="${u('r')}" stroke-width="5"`) + cheeks() + ray(35, -1) + ray(85, 1) + pa('M53 52l7-13 7 13-7 9z', '#ffd84d') + pa('M56.500 52l3.500-7v13z', '#fff') + nose() + pa('M38 94q22 9 44 0-3 23-22 23T38 94z', '#d9faff') + teeth(97, 10);
    over = star(16, 22, 9) + star(105, 104, 8) + star(60, 14, 7);
  }
  const shine = pa('M22 55C30 43 44 39 60 39s30 4 38 16C88 49 75 47 60 47S32 49 22 55z', u('w')) + (v > 4 ? el(27, 21, 2.6, 11, '#ffffff8c', 'transform="rotate(-10 27 21)"') : '');   // 이마와 귀에 맺힌 빛
  const cl = (k, x) => `<clipPath id="${id}${k}"><ellipse cx="${x}" cy="70" rx="21" ry="23"/></clipPath>`;
  return `<svg class="face ${cls}" width="34" height="34" viewBox="0 0 120 120" aria-hidden="true"><defs><clipPath id="${id}c"><rect width="120" height="120" rx="29"/></clipPath>${cl('l', v === 9 ? 35 : 33)}${cl('r', v === 9 ? 85 : 87)}<linearGradient id="${id}g" x2="0" y2="1"><stop stop-color="${B1}" stop-opacity=".8"/><stop offset="1" stop-color="${B2}" stop-opacity=".55"/></linearGradient><linearGradient id="${id}f" gradientUnits="userSpaceOnUse" x1="0" y1="36" x2="0" y2="126"><stop stop-color="${H}"/><stop offset=".3" stop-color="${F}"/><stop offset=".68" stop-color="${F}"/><stop offset="1" stop-color="${D}"/></linearGradient><linearGradient id="${id}e" x2="0" y2="1"><stop stop-color="${H}"/><stop offset=".55" stop-color="${F}"/><stop offset="1" stop-color="${D}"/></linearGradient><linearGradient id="${id}h" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".9"/><stop offset=".4" stop-color="${H}"/><stop offset="1" stop-color="${F}"/></linearGradient><linearGradient id="${id}w" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity=".04"/></linearGradient><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity=".03"/></linearGradient><linearGradient id="${id}i" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient><radialGradient id="${id}b" gradientUnits="userSpaceOnUse" cx="60" cy="68" r="64"><stop offset=".3" stop-color="#d8fdff"/><stop offset="1" stop-color="#5df2ff" stop-opacity=".25"/></radialGradient><linearGradient id="${id}r"><stop stop-color="#5df2ff"/><stop offset=".5" stop-color="#ffd84d"/><stop offset="1" stop-color="#ff5fa8"/></linearGradient></defs><g clip-path="${u('c')}"><rect width="120" height="120" fill="${u('g')}"/>${bg}<g transform="${tilt}">${ears}${head}${downs}${shine}${g}</g>${over}<path d="M0 0H120V34C92 50 40 54 0 46z" fill="${u('s')}"/></g><rect x="1.200" y="1.200" width="117.600" height="117.600" rx="27.800" fill="none" stroke="${u('i')}" stroke-width="2.400"/></svg>`;
}
