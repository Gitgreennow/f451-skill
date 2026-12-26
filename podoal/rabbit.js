'use strict';
/* ---------- 목표를 얼마나 지켰는지, 토끼 기분 10단계 ----------
   하루가 끝날 때마다: 계획대로면 +1, 절반 이상 밀리면 -1, 그 사이나 쉬는 날은 그대로.
   오늘은 해낸 것만 바로 반영하고, 못 한 것은 날이 지나야 깎는다. */
const LEVELS = ['', '영혼 가출', '녹는 중', '몸살', '글썽', '무표정', '멀쩡', '씨익', '파티', '감동', '초월'];
const bornOn = g => g.createdAt ? ymd(new Date(num(g.createdAt))) : today();
const teamOf = g => g.who === 'both' ? g.team === 'any' ? 'any' : 'each' : '';
const goalDay = (g, d) => g.who !== 'both' ? goalN(g, d, g.who) > 0 : g.team === 'any' ? goalN(g, d, 'a') + goalN(g, d, 'b') > 0 : goalN(g, d, 'a') > 0 && goalN(g, d, 'b') > 0;
const mineDay = (g, d, w) => teamOf(g) === 'any' ? goalDay(g, d) : goalN(g, d, w) > 0;   // 이 사람이 자기 몫을 했는가
const inWeek = (g, d, w) => { let n = 0; for (let x = monday(d); x <= d; x = add(x, 1)) n += mineDay(g, x, w) ? 1 : 0; return n; };
const daysTo = (a, b) => Math.round((day(b) - day(a)) / 864e5);
function needBy(g, d) { const s = [monday(d), bornOn(g)].sort()[1]; return Math.floor(Math.min(7, num(g.target)) * (daysTo(s, d) + 1) / 7); }   // 오늘까지 했어야 하는 횟수
const habitsOn = (gs, d) => gs.filter(g => bornOn(g) <= d && !(g.done && ymd(new Date(num(g.doneAt))) < d));
function dayMove(gs, w, d) {
  const hs = habitsOn(gs, d), wrote = did(d, w);
  if (!hs.length) return wrote ? 1 : -1;
  const ok = hs.filter(g => mineDay(g, d, w) || inWeek(g, d, w) >= needBy(g, d)).length / hs.length;
  return ok === 1 ? (wrote || hs.some(g => mineDay(g, d, w)) ? 1 : 0) : ok < .5 ? -1 : 0;
}
let lvMemo = {};
function level(w, t = today()) {
  const k = w + t; if (lvMemo[k]) return lvMemo[k];
  const gs = list('goals').filter(g => g.title && g.kind === 'habit' && mine(g, w)), firsts = [...list('days').filter(r => r.by === w && counts(r)).map(r => r.date), ...gs.map(bornOn)].sort();
  let lv = 5, d = firsts[0] || t; if (d < add(t, -180)) d = add(t, -180);
  const hist = [];
  for (; d <= t; d = add(d, 1)) { let m = dayMove(gs, w, d); if (d === t) m = Math.max(0, m); lv = Math.max(1, Math.min(10, lv + m)); hist.push({ d, lv, m }); }
  let kept = 0; for (let i = hist.length - 1; i >= 0 && hist[i].m >= 0; i--) kept += hist[i].m;
  return lvMemo[k] = { lv, hist, kept, up: hist.at(-1)?.m > 0 };
}
function due(w, t = today()) {   // 오늘 남은 목표. 밀린 것 먼저
  const gs = list('goals').filter(g => g.title && !g.done && mine(g, w));
  const hs = gs.filter(g => g.kind === 'habit' && !mineDay(g, t, w) && inWeek(g, t, w) < num(g.target)).map(g => ({ id: g.id, title: g.title, late: needBy(g, t) > inWeek(g, t, w), coop: !!teamOf(g), remind: g.remind || '' }));
  const cs = gs.filter(g => g.kind === 'count' && goalSum(g) < num(g.target) && !goalN(g, t, w)).map(g => ({ id: g.id, title: g.title, late: false, coop: !!teamOf(g), remind: g.remind || '' }));
  return [...hs.sort((a, b) => b.late - a.late), ...cs];
}
function nudge(w, t = today()) {
  const { lv, up } = level(w, t), ds = due(w, t), late = ds.filter(x => x.late), one = (late[0] || ds[0])?.title, wrote = did(t, w), gs = list('goals').some(g => g.title && !g.done && g.kind === 'habit' && mine(g, w));
  if (up && !ds.length) return lv === 10 ? '토끼가 초월했어요. 오늘 할 일을 모두 마쳤어요.' : '오늘 할 일을 모두 마쳤어요.';
  if (up) return one ? `오늘 몫을 지켰어요. 여유가 있으면 ‘${one}’도 이어 가요.` : '오늘 몫을 지켰어요.';
  if (!gs) return wrote ? '오늘 기록을 마쳤어요.' : one ? `오늘 기록과 ‘${one}’가 남았어요.` : '오늘 기록을 남기면 한 단계 올라가요.';
  if (!late.length && !ds.length) return '이번 주 목표를 모두 채웠어요.';
  if (!late.length) return `계획대로 가고 있어요. ‘${one}’를 하면 한 단계 올라가요.`;
  const more = late.length > 1 ? ` 밀린 목표는 ${late.length}개예요.` : '';
  return lv <= 3 ? `토끼${['', '의 영혼이 나갔어요', '가 녹고 있어요', '가 앓아누웠어요'][lv]}. ‘${one}’ 하나부터 다시 시작해요.${more}` : lv === 4 ? `토끼가 울기 직전이에요. 오늘 ‘${one}’를 챙겨 주세요.${more}` : `‘${one}’가 밀리고 있어요.${more}`;
}
const pips = lv => `<span class="pips" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span>`;
const levelCard = w => { const { lv } = level(w); return `<button type="button" class="lvc" data-act="lv" data-arg="${w}" aria-label="${esc(nm(w))}의 토끼 기분 ${lv}단계, ${LEVELS[lv]}. 자세히 보기">${face(w, lv)}<span class="grow"><b>${lv}단계 · ${LEVELS[lv]}</b><span>${esc(nudge(w))}</span>${pips(lv)}</span><span class="chev">${ic('right')}</span></button>`; };
function levelSheet(w) {
  const { lv, hist, kept } = level(w), h = hist.slice(-30), ds = due(w);
  return shd(`${esc(nm(w))}의 토끼`) + `<div class="stack"><div class="tkb">${face(w, lv, 'huge')}<h2>${lv}단계 · ${LEVELS[lv]}</h2><p>${esc(nudge(w))}</p></div>
  <div class="ten" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<span class="${i + 1 === lv ? 'on' : ''}">${face(w, i + 1)}<small>${i + 1}</small></span>`).join('')}</div>
  <section class="card"><h3>최근 30일</h3><div class="lvh" role="img" aria-label="최근 30일 단계: ${h.map(x => x.lv).join(', ')}">${h.map(x => `<i style="height:${x.lv * 10}%" class="${x.m < 0 ? 'dn' : ''}" title="${nice(x.d)} ${x.lv}단계"></i>`).join('')}</div><div class="row lvx"><small>${h.length ? nice(h[0].d) : ''}</small><small>오늘</small></div></section>
  ${nums([[kept, '일', '놓치지 않은 날'], [Math.max(0, ...hist.map(x => x.lv)), '단계', '가장 높았던 기분'], [hist.length ? Math.round(hist.filter(x => x.m >= 0).length / hist.length * 100) : 0, '%', '지킨 비율']])}
  ${ds.length ? `<section><h3 style="margin-bottom:8px">오늘 남은 목표</h3><div class="chips">${ds.map(x => `<span class="tag">${esc(x.title)}${x.late ? ' · 밀림' : ''}</span>`).join('')}</div></section>` : ''}
  <p class="sub">그날 목표를 해냈거나 계획대로면 한 단계 오르고, 하루가 끝났을 때 절반 넘게 밀려 있으면 한 단계 내려가요. 주 3회 목표는 3일만 해도 지킨 걸로 봐요. 습관 목표가 없으면 하루 기록으로 계산해요.</p></div>`;
}
