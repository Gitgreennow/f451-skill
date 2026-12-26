'use strict';
/* ---------- 자산: 종목 검색, 시세, 올해 목표 ---------- */
let TK = null, tkLoad = null, tkHit = [], quoting = false;
const MK = { KS: '코스피', KQ: '코스닥', US: '미국', CC: '코인', CASH: '직접 입력' };
const FX = 'KRW=X';
const symOf = r => r[2] === 'KS' || r[2] === 'KQ' ? r[0] + '.' + r[2] : r[0];
const qid = s => s.replace(/[^\w-]/g, '_');
const quote = s => { const q = doc('quotes', qid(s)); return q && num(q.price) > 0 ? q : null; };
const won = (n, sign) => { const a = Math.abs(Math.round(n)), s = n < 0 ? '−' : sign && n > 0 ? '+' : ''; return s + (a >= 1e8 ? `${Math.floor(a / 1e8)}억${Math.round(a % 1e8 / 1e4) ? ' ' + Math.round(a % 1e8 / 1e4).toLocaleString('ko') + '만' : ''}` : a >= 1e4 ? Math.round(a / 1e4).toLocaleString('ko') + '만' : a.toLocaleString('ko')) + ' 원'; };
const money = (n, cur) => cur === 'KRW' ? won(n) : '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
const pct = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n * 100).toFixed(1) + '%';
const holds = s => list('holdings').filter(h => h.name && (s === 'ab' || h.by === s));
const needSyms = () => { const m = {}; for (const h of holds('ab')) if (h.mkt !== 'CASH') { m[h.sym] = { sym: h.sym, name: h.name, cur: h.cur }; if (h.cur === 'USD') m[FX] = { sym: FX, name: '원/달러 환율', cur: 'KRW' }; } return Object.values(m); };
function priced(h) {   // 원화 평가액과 원금. 모르는 값은 추측하지 않고 표시한다
  const fx = h.cur === 'USD' ? num(quote(FX)?.price) : 1, q = h.mkt === 'CASH' ? { price: 1 } : quote(h.sym), qty = num(h.qty), cost = qty * num(h.cost);
  return { h, q, fx, known: !!(q && fx), val: fx ? qty * (q ? num(q.price) : num(h.cost)) * fx : 0, cost: cost * fx, noFx: !fx, gain: q && num(h.cost) > 0 && h.mkt !== 'CASH' ? num(q.price) / num(h.cost) - 1 : null };
}
function total(s) { const r = holds(s).map(priced), k = r.filter(x => x.gain != null && x.fx); return { rows: r, sum: r.reduce((n, x) => n + x.val, 0), miss: r.filter(x => !x.known).length, noFx: r.some(x => x.noFx), gain: k.reduce((n, x) => n + x.val - x.cost, 0), base: k.reduce((n, x) => n + x.cost, 0) }; }
const snapsOf = (s, y) => { const g = w => doc('snaps', w + '_' + y)?.d || {}; if (s !== 'ab') return g(s); const a = g('a'), b = g('b'), o = {}; let x = 0, y2 = 0; for (const d of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) { x = a[d] ?? x; y2 = b[d] ?? y2; o[d] = x + y2; } return o; };
async function snap() {   // 오늘 평가액을 남긴다. 시세를 모르는 종목이 있으면 남기지 않는다
  const t = today();
  for (const w of ['a', 'b']) { const x = total(w); if (!x.rows.length || x.miss || x.noFx) continue; const v = Math.round(x.sum); if (doc('snaps', w + '_' + t.slice(0, 4))?.d?.[t] !== v) await save('snaps', w + '_' + t.slice(0, 4), { by: w, d: { [t]: v } }).catch(() => { }); }
}
async function putQuote(q) {
  const sym = String(q.sym || '').slice(0, 24), price = num(q.price), want = needSyms().find(x => x.sym === sym); if (!want || !(price > 0) || price > 1e10) return false;
  const cur = String(q.cur || want.cur).toUpperCase(); if (cur !== want.cur) return false;
  const old = doc('quotes', qid(sym)), asOf = String(q.asOf || '').slice(0, 25); if (old?.asOf && asOf && old.asOf > asOf) return false;
  await save('quotes', qid(sym), { sym, price, prev: num(q.prev) || 0, cur, asOf, src: String(q.src || '').slice(0, 200), via: q.via || '', at: Date.now() }); return true;
}
function plan(s) {   // 올해 목표까지의 속도
  const y = today().slice(0, 4), g = doc('meta', 'invest')?.[y]?.[s]; if (!g || !(num(g.target) > 0)) return null;
  const end = y + '-12-31', all = Math.max(1, daysTo(g.startAt, end)), past = Math.min(all, Math.max(0, daysTo(g.startAt, today()))), x = total(s), want = num(g.start) + (num(g.target) - num(g.start)) * past / all, left = num(g.target) - x.sum, gap = x.sum - want, tol = Math.max(num(g.target) * .01, Math.abs(num(g.target) - num(g.start)) * .05);
  return { ...g, y, end, days: daysTo(today(), end), want, left, gap, sum: x.sum, rate: x.sum / num(g.target), fresh: past < 7, miss: x.miss || x.noFx, state: left <= 0 ? 'done' : past < 7 ? 'new' : gap > tol ? 'fast' : gap < -tol ? 'slow' : 'ok' };
}
const planText = p => ({ done: '올해 목표를 달성했어요', new: '이제 막 시작했어요', fast: '계획보다 앞서 있어요', ok: '계획대로 가고 있어요', slow: '계획보다 늦어요' })[p.state];
function assetLine(s, p) {
  const y = today().slice(0, 4), xs = Object.entries(snapsOf(s, y)).sort(), a = p?.startAt || xs[0]?.[0]; if (xs.length < 2) return '<p class="sub">평가액이 이틀 넘게 쌓이면 변화가 그래프로 보여요.</p>';
  const from = [a, xs[0][0]].sort()[0], to = p ? p.end : today(), W0 = 600, H = 170, vs = xs.map(x => x[1]).concat(p ? [num(p.start), num(p.target)] : []), lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo) * .12 || hi * .1 || 1, X = d => daysTo(from, d) / Math.max(1, daysTo(from, to)) * W0, Y = v => H - (v - lo + pad) / (hi - lo + pad * 2) * H;
  const line = xs.map(([d, v], i) => `${i ? 'L' : 'M'}${X(d).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  return `<svg class="al" viewBox="0 0 ${W0} ${H}" preserveAspectRatio="none" role="img" aria-label="${nice(xs[0][0])} ${won(xs[0][1])}에서 ${nice(xs.at(-1)[0])} ${won(xs.at(-1)[1])}">${p ? `<path class="pl" d="M${X(p.startAt)} ${Y(num(p.start))}L${W0} ${Y(num(p.target))}"/>` : ''}<path d="${line}"/></svg><div class="row lvx"><small>${nice(from)}</small>${p ? `<small>점선은 목표까지의 계획</small>` : ''}<small>${p ? '12월 31일' : '오늘'}</small></div>`;
}
function assetsView() {
  const s = S.as || me, x = total(s), p = plan(s), sn = Object.entries(snapsOf(s, today().slice(0, 4))).sort(), last = sn.filter(e => e[0] < today()).at(-1), diff = last && !x.miss && !x.noFx ? x.sum - last[1] : null, at = Math.min(...needSyms().map(q => num(quote(q.sym)?.at) || 0));
  const row = r => { const h = r.h, d = r.q && num(r.q.prev) > 0 ? num(r.q.price) / num(r.q.prev) - 1 : null; return `<button type="button" class="hr" data-act="holding" data-arg="${h.id}"><span class="grow"><b>${esc(h.name)}</b><small>${h.mkt === 'CASH' ? '직접 입력' : `${esc(h.sym)} · ${num(h.qty).toLocaleString('ko')}주`}${s === 'ab' ? ' · ' + esc(nm(h.by)) : ''}</small></span><span class="hv"><b>${r.noFx ? '환율 필요' : won(r.val)}</b><small>${r.gain != null ? '수익 ' + pct(r.gain) : ''}${d != null ? `${r.gain != null ? ' · ' : ''}전일 ${pct(d)}` : ''}${h.mkt !== 'CASH' && !r.q ? '시세 없음' : ''}</small></span></button>`; };
  return hero('assets', '자산', '늘고 주는 흐름과 올해 목표', btn('holding', ic('plus') + '추가', 'ghost small')) + `<div class="chips" style="margin-bottom:20px">${[[me, esc(nm(me))], [you(), esc(nm(you()))], ['ab', '둘이 합쳐']].map(([k, l]) => chip('ascope', k, l, s === k)).join('')}</div>` + (!x.rows.length ? empty('good', '종목을 검색해 담아 보세요', '한국과 미국 주식, ETF, 코인을 이름이나 티커로 찾을 수 있어요. 예금은 금액으로 적어요.', btn('holding', '종목 찾기')) : `<div class="hgrid"><div class="stack"><section class="card tot"><small>지금 평가액</small><b class="big">${won(x.sum)}</b><p>${diff != null ? `${nice(last[0])}보다 ${won(diff, 1)}${last[1] ? ` (${pct(diff / last[1])})` : ''}` : '다음 기록부터 늘고 준 금액이 보여요'}</p>${x.base ? `<p>매수가 대비 ${won(x.gain, 1)} (${pct(x.gain / x.base)})</p>` : ''}${x.noFx ? '<p class="sub">환율을 몰라 달러 자산은 합계에서 뺐어요.</p>' : x.miss ? `<p class="sub">시세를 모르는 ${x.miss}개는 매수가로 계산했어요.</p>` : ''}</section>
  <section class="card"><div class="row" style="margin-bottom:10px"><h2 class="grow">${today().slice(0, 4)}년 목표</h2>${btn('target', p ? '고치기' : '정하기', 'ghost small', s)}</div>${p ? `<div class="row" style="gap:18px"><div style="width:104px;flex:none">${ring(Math.max(0, Math.min(100, p.rate * 100)), 100, `<b class="n">${Math.floor(p.rate * 100)}%</b>`)}</div><div class="grow"><b>${planText(p)}</b><p class="sub">목표 ${won(num(p.target))}${p.left > 0 ? `, ${won(p.left)} 남음` : ''}</p>${p.state === 'fast' || p.state === 'slow' ? `<p class="sub">오늘 계획 ${won(p.want)}보다 ${won(p.gap, 1)}</p>` : ''}<p class="sub">연말까지 ${p.days}일</p></div></div><div style="margin-top:18px">${assetLine(s, p)}</div>` : `<p class="sub">연말까지 만들고 싶은 총액을 정하면 지금 속도로 닿을 수 있는지 봐 드려요.</p><div style="margin-top:14px">${assetLine(s)}</div>`}</section></div>
  <div class="stack"><section class="rows hrs">${x.rows.sort((a, b) => b.val - a.val).map(row).join('')}</section>${needSyms().length ? `<div>${btn('quotes', quoting ? '찾는 중…' : ic('search') + '웹에서 시세 찾기', 'ghost wide').replace('<button', `<button ${quoting || !sample ? 'disabled' : ''}`)}<p class="sub" style="margin-top:8px">${at ? `마지막 갱신 ${new Date(at).toLocaleString('ko', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}. ` : ''}Claude가 웹에서 찾은 값이라 늦거나 틀릴 수 있어요. 헤르메스를 연결하면 매일 자동으로 받아 와요. 종목 이름만 보내고 수량과 금액은 보내지 않아요.</p></div>` : ''}</div></div>`);
}
const tkRow = (r, i) => `<button type="button" class="tr" data-act="pickt" data-arg="${i}"><span class="grow"><b>${esc(r[1])}</b><small>${esc(r[3] || '')}</small></span><span class="tag">${esc(r[0])}</span><small>${MK[r[2]]}</small></button>`;
function findTickers(q) {
  q = q.trim().toLowerCase().replace(/\s+/g, ''); if (!q || !TK) return [];
  const sc = (r, i) => { const c = r[0].toLowerCase(), n = r[1].toLowerCase().replace(/\s+/g, ''), a = (r[3] || '').toLowerCase(); return c === q || n === q || a === q ? 0 : a.startsWith(q) || n.startsWith(q) ? 1 + i / 1e5 : c.startsWith(q) ? 2 + c.length / 100 : a.includes(q) ? 3 : n.includes(q) ? 4 + i / 1e5 : 99; };
  return TK.map((r, i) => [sc(r, i), r]).filter(x => x[0] < 99).sort((a, b) => a[0] - b[0]).slice(0, 12).map(x => x[1]);
}
function drawTickers() { const e = $('#tkr'), q = $('#f-tq')?.value || ''; if (!e) return; tkHit = findTickers(q); e.innerHTML = !TK ? '<p class="sub">종목 목록을 불러오는 중이에요.</p>' : tkHit.length ? tkHit.map(tkRow).join('') : q.trim() ? '<p class="sub">찾는 종목이 없어요. 티커나 이름을 다시 확인해 주세요.</p>' : ''; }
const loadTickers = () => tkLoad ??= fetch('tickers.json').then(r => r.ok ? r.json() : Promise.reject()).then(x => { TK = x; drawTickers(); }).catch(() => { tkLoad = null; const e = $('#tkr'); if (e) e.innerHTML = '<p class="sub">종목 목록을 불러오지 못했어요. 창을 닫고 다시 열어 주세요.</p>'; });
const ASSET_W = {
  holding(id) {
    const h = id ? doc('holdings', id) || {} : F.pick; if (!id) loadTickers();
    if (!h) return shd('종목 찾기') + `<div class="stack"><div class="find"><label for="f-tq" hidden>종목 검색</label>${ic('search')}<input type="search" id="f-tq" placeholder="삼성전자, AAPL, 테슬라, KODEX" aria-label="종목 검색" autocomplete="off" value="${esc(F.tq || '')}"></div><div id="tkr"></div><div>${btn('cash', '예금이나 다른 자산 직접 적기', 'ghost wide')}</div></div>`;
    const cash = h.mkt === 'CASH', mineH = !id || h.by === me, u = h.cur === 'USD' ? '달러' : '원', q = !cash && quote(h.sym);
    return shd(id ? esc(h.name) : cash ? '직접 적기' : '얼마나 갖고 있나요?') + (!mineH ? `<p>${esc(nm(h.by))}의 자산이에요. 고치기는 본인만 할 수 있어요.</p>` : `<form class="stack main" data-form="holding">${cash ? inp('name', '이름', h.name === '-' ? '' : h.name, 'required maxlength="40" placeholder="예: 비상금 통장"') + inp('qty', '금액 (원)', h.qty, 'type="number" min="0" step="any" inputmode="decimal" required') : `<div class="card"><b>${esc(h.name)}</b><p class="sub">${esc(h.sym)}, ${MK[h.mkt]}${q ? `, ${money(num(q.price), h.cur)}` : ''}</p></div><div class="two">${inp('qty', '수량', h.qty, 'type="number" min="0" step="any" inputmode="decimal" required')}${inp('cost', `평균 매수가 (${u})`, h.cost, 'type="number" min="0" step="any" inputmode="decimal" required')}</div>${inp('price', `지금 가격 (${u}, 아는 경우만)`, '', 'type="number" min="0" step="any" inputmode="decimal"')}`}${foot('holdings', id)}</form>`);
  },
  target(s) {
    const y = today().slice(0, 4), g = doc('meta', 'invest')?.[y]?.[s] || {}, now = Math.round(total(s).sum);
    return shd(`${y}년 자산 목표`) + `<form class="stack main" data-form="target"><p class="sub">${s === 'ab' ? '둘이 합친' : esc(nm(s)) + '의'} 총액 기준이에요. 새로 넣은 돈도 늘어난 금액에 포함돼요.</p>${inp('target', '연말 목표 금액 (원)', g.target, 'type="number" min="1" step="any" inputmode="numeric" required')}<div class="two">${inp('start', '시작 금액 (원)', g.start ?? now, 'type="number" min="0" step="any" inputmode="numeric" required')}${inp('startAt', '시작한 날', g.startAt || today(), `type="date" min="${y}-01-01" max="${today()}" required`)}</div><div class="foot"><button class="btn">저장하기</button></div></form>`;
  }
};
const ASSET_A = {
  ascope(k) { S.as = k; render(); }, holding(id) { open('holding', id); if (!id) { drawTickers(); $('#f-tq')?.focus(); } }, target(s) { open('target', s); },
  pickt(i) { const r = tkHit[i]; F.tq = $('#f-tq').value; F.pick = { sym: symOf(r), name: r[1], mkt: r[2], cur: r[2] === 'US' || r[2] === 'CC' ? 'USD' : 'KRW' }; paintSheet(); $('#f-qty').focus(); },
  cash() { F.pick = { sym: 'CASH', name: '-', mkt: 'CASH', cur: 'KRW' }; paintSheet(); $('#f-name').focus(); },
  async quotes() {
    const ss = needSyms(); if (quoting || !ss.length) return; quoting = true; render();
    try {
      const lim = await sample.limits?.().catch(() => null); if (!lim?.webSearch) throw 'web';
      const r = await sample.json(`다음 종목의 가장 최근 시장 가격을 웹에서 찾아라. 찾지 못했거나 확실하지 않으면 그 종목은 빼라. 추정하거나 기억으로 답하지 마라. KRW=X는 1달러가 몇 원인지다. price는 cur 통화 기준 숫자, prev는 전일 종가(모르면 0), asOf는 그 가격의 날짜와 시각(YYYY-MM-DD 또는 YYYY-MM-DDTHH:MM), src는 확인한 https 주소. JSON만 답한다: {"quotes":[{"sym":"","price":0,"prev":0,"cur":"","asOf":"","src":""}]}\n\n${JSON.stringify(ss)}`, { webSearch: true, cache: false });
      let n = 0, odd = 0; for (const q of Array.isArray(r?.quotes) ? r.quotes : []) { const o = quote(String(q.sym)); if (o && Math.abs(num(q.price) / num(o.price) - 1) > .4) { odd++; continue; } if (/^\d{4}-\d\d-\d\d/.test(q.asOf) && await putQuote({ ...q, via: 'web' })) n++; }
      await snap(); toast(`${ss.length}개 중 ${n}개의 시세를 받았어요.${odd ? ` ${odd}개는 값이 크게 달라 넣지 않았어요.` : ''}`);
    } catch (e) { toast(e === 'web' ? '여기서는 웹 검색을 쓸 수 없어요. 종목을 눌러 가격을 직접 적거나 헤르메스를 연결해 주세요.' : why(e)); } finally { quoting = false; render(); }
  }
};
const ASSET_SUB = {
  async holding(v) {
    const o = F.id ? doc('holdings', F.id) : F.pick, t = Date.now(), cash = o.mkt === 'CASH';
    await save('holdings', F.id || newId(), { by: me, sym: o.sym, mkt: o.mkt, cur: o.cur, name: cash ? v.name.trim() : o.name, qty: num(v.qty), cost: cash ? 1 : num(v.cost), updatedAt: t, ...(F.id ? {} : { createdAt: t }) });
    if (!cash && num(v.price) > 0) await putQuote({ sym: o.sym, price: num(v.price), cur: o.cur, asOf: ymd(new Date()), via: 'hand' });
    S.as = S.as === 'ab' ? 'ab' : me; closeSheet(1); snap();
  },
  async target(v) { await save('meta', 'invest', { [today().slice(0, 4)]: { [F.id]: { target: num(v.target), start: num(v.start), startAt: v.startAt } } }); closeSheet(); toast('올해 목표를 저장했어요.'); }
};
