'use strict';
/* ---------- 헤르메스 우편함: 각자의 구글 드라이브를 거쳐 오간다 ----------
   앱 → '토끼굴 상태' 시트: 오늘과 앞으로 2주의 알림, 목표, 종목, 위키 (바뀔 때마다 새로 만들고 옛것은 휴지통으로)
   앱 ← '토끼굴 받은편지함' 시트: 헤르메스가 한 줄씩 덧붙인 시세, 체크인, 위키 페이지 */
const DRIVE = 'Google Drive', T_STATE = '토끼굴 상태', T_INBOX = '토끼굴 받은편지함';
let mcp = null, syncing = false, lastPush = 0, bridgeErr = '';
const br = () => doc('meta', 'bridge')?.[me] || {};
const cell = s => '"' + String(s).replace(/"/g, '""') + '"';
const csv = rows => rows.map(r => r.map(cell).join(',')).join('\n');
function uncsv(t) { const out = []; let r = [], c = '', q = false; t = t.replace(/^\uFEFF/, ''); for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === ',') { r.push(c); c = ''; } else if (x === '\n') { r.push(c.replace(/\r$/, '')); out.push(r); r = []; c = ''; } else c += x; } if (c || r.length) { r.push(c); out.push(r); } return out; }
const deep = (o, f) => { if (typeof o === 'string') { try { const j = JSON.parse(o); if (j && typeof j === 'object') return deep(j, f); } catch { } return null; } if (!o || typeof o !== 'object') return null; const v = f(o); if (v) return v; for (const k in o) { const r = deep(o[k], f); if (r) return r; } return null; };
const call = (tool, input) => mcp.callTool(DRIVE, tool, input);
const fileId = r => deep([r?.payload, r?.result], o => typeof o.id === 'string' && /^[\w-]{15,}$/.test(o.id) ? o.id : null);
const makeSheet = async (title, rows) => { const id = fileId(await call('create_file', { title, contentMimeType: 'text/csv', textContent: csv(rows) })); if (!id) throw { code: 'no_id' }; return id; };
async function readSheet(id) {
  const r = await call('download_file_content', { fileId: id, exportMimeType: 'text/csv' }), b = deep([r?.payload, r?.result], o => { const v = o.content ?? o.blob ?? o.data; return typeof v === 'string' && v.length ? v : null; });
  if (!b) throw { code: 'no_content' };
  if (/^[\w+/=\s-]+$/.test(b)) try { return uncsv(new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); } catch { }
  return uncsv(b);
}
function stateRows(inbox) {
  const t = today(), c = couple(), rows = [['key', 'json']], put = (k, v) => rows.push([k, JSON.stringify(v)]);
  put('about', { app: '토끼굴', format: 1, who: me, name: nm(me), partner: nm(you()), updatedAt: new Date().toISOString(), inbox, push: c[me]?.push || { am: '08:30', pm: '21:00' } });
  for (let i = 0; i < 14; i++) { const d = add(t, i), l = level(me, d); put('plan:' + d, { level: l.lv, mood: LEVELS[l.lv], due: due(me, d), wrote: did(d, me), message: nudge(me, d) }); }
  for (const g of list('goals').filter(g => g.title && !g.done && mine(g))) put('goal:' + g.id, { id: g.id, title: g.title, kind: g.kind, target: num(g.target), unit: g.unit || '', type: g.who === 'both' ? '협력' : '개인', done: g.kind === 'count' ? goalSum(g) : inWeek(g, t, me), today: goalN(g, t, me), due: g.due || '', memo: (g.memo || '').slice(0, 500) });
  const ss = needSyms(); if (ss.length) put('symbols', ss);
  const p = plan(me), x = total(me); if (x.rows.length) put('assets', { total: Math.round(x.sum), incomplete: !!(x.miss || x.noFx), target: p ? num(p.target) : null, verdict: p ? planText(p) : null, gap: p ? Math.round(p.gap) : null });
  for (const w of list('wiki').filter(w => w.title)) put('wiki:' + w.id, { title: w.title, type: w.type || '우리', summary: w.summary || '', body: (w.body || '').slice(0, 30000) });
  return rows;
}
const isDay = d => /^\d{4}-\d\d-\d\d$/.test(d) && d <= today() && d >= add(today(), -30);
async function takeMail(type, j) {   // 받은 줄 하나를 적용한다. 모르는 형식과 이상한 값은 버린다
  if (type === 'quote') return putQuote({ ...j, via: 'hermes' });
  if (type === 'check') { const g = doc('goals', String(j.goal)), n = Math.round(num(j.n ?? 1) * 100) / 100, d = j.date || today(); if (!g?.title || g.done || !mine(g) || !isDay(d) || n < 0 || n > 1e5) return false; const v = g.kind === 'habit' ? n > 0 ? 1 : 0 : Math.max(goalN(g, d, me), n); if (v !== goalN(g, d, me)) await save('goals', String(j.goal), { log: { [d]: { [me]: v } } }); return true; }
  if (type === 'health') { const d = j.date || today(), h = {}; for (const [k, mx] of [['water', 8], ['sleep', 24], ['move', 1440], ['steps', 200000], ['weight', 500]]) if (num(j[k]) > 0) h[k] = Math.min(mx, num(j[k])); if (!isDay(d) || !Object.keys(h).length) return false; await save('days', d + '_' + me, { date: d, by: me, updatedAt: Date.now(), health: h }); return true; }
  if (type === 'wiki') { const title = String(j.title || '').trim().slice(0, 80), body = String(j.body || '').trim().slice(0, 40000); if (!title || !body) return false; const o = list('wiki').find(p => p.title && key(p.title) === key(title)); await save('wiki', o?.id || newId(), { title, type: WTYPES.includes(j.type) ? j.type : o?.type || '우리', summary: String(j.summary || o?.summary || '').slice(0, 160), body, updatedAt: Date.now(), ...(o ? { prev: { body: o.body || '', summary: o.summary || '' } } : { by: 'hermes_' + me, sources: [] }) }); return true; }
  if (type === 'note') { const text = String(j.text || '').trim().slice(0, 500); if (!text) return false; await save('meta', 'notes', { [me]: { text, at: Date.now() } }); return true; }
  return false;
}
const pushSig = () => JSON.stringify(stateRows('').map((r, i) => i === 1 ? '' : r));
async function sync(hand) {
  if (!mcp || !br().on || syncing || !COLS.every(c => got.has(c))) return; syncing = true; bridgeErr = ''; if (hand) render();
  try {
    let inbox = br().inbox; if (!inbox) { inbox = await makeSheet(T_INBOX, [['type', 'json'], ['about', '{"note":"헤르메스가 이 아래에 한 줄씩 덧붙여요"}']]); await save('meta', 'bridge', { [me]: { inbox, seen: 2 } }); }
    const rows = await readSheet(inbox), seen = num(br().seen); let n = 0;
    for (let i = seen; i < rows.length; i++) { let j; try { j = JSON.parse(rows[i][1]); } catch { } if (isObj(j) && await takeMail(rows[i][0], j)) n++; }
    if (rows.length > seen) await save('meta', 'bridge', { [me]: { seen: rows.length } });
    if (n) await snap();
    const sig = pushSig(); if (hand || sig !== br().sig && Date.now() - lastPush > 6e4 || br().day !== today()) {
      const old = br().state, id = await makeSheet(T_STATE, stateRows(inbox)); lastPush = Date.now();
      await save('meta', 'bridge', { [me]: { state: id, sig, day: today(), at: Date.now() } });
      if (old && old !== id) call('trash_file', { fileId: old }).catch(() => { });
    }
    if (hand) toast(n ? `헤르메스 소식 ${n}개를 반영했어요.` : '헤르메스와 맞췄어요.');
  } catch (e) { if (e?.code === 'no_id') await save('meta', 'bridge', { [me]: { on: false } }).catch(() => { });   // 만든 파일을 못 찾으면 시트를 계속 만들지 않도록 멈춘다
    bridgeErr = e?.code === 'no_id' ? '드라이브에 만든 시트를 찾지 못해 연결을 멈췄어요.' : e?.code === 'server_not_connected' || e?.code === 'needs_auth' ? '구글 드라이브 커넥터가 연결되어 있지 않아요. claude.ai 설정에서 연결해 주세요.' : /denied|granted|consent/.test(e?.code || '') ? '드라이브 사용을 허락해야 연결할 수 있어요.' : '드라이브와 주고받지 못했어요. 잠시 뒤 다시 눌러 주세요.'; if (hand) toast(bridgeErr); } finally { syncing = false; if (hand) render(); }
}
let later; const soon = (ms = 1e4) => { clearTimeout(later); later = setTimeout(() => sync(), ms); };   // 바뀐 뒤 잠잠해지면 맞춘다
setInterval(() => { if (!document.hidden && me) sync(); }, 12e4);
document.addEventListener('visibilitychange', () => { if (me) { if (document.hidden) lastPush = 0; sync(); } });
const SKILL_URL = 'https://raw.githubusercontent.com/Gitgreennow/f451-skill/claude/ecstatic-goodall-yz9qvn/skills/rabbit-hole/SKILL.md';
const hermesAsk = () => { const p = couple()[me]?.push || {}; return `${SKILL_URL} 스킬을 설치하고 '토끼굴' 매일 알림을 설정해 줘. 아침 알림은 ${p.am || '08:30'}, 저녁 알림은 ${p.pm || '21:00'}이고 시간대는 ${Intl.DateTimeFormat().resolvedOptions().timeZone}이야. 시세는 매일 저녁 알림 전에 받아 줘.`; };
function bridgeCard() {
  const b = br(), p = couple()[me]?.push || {};
  return `<section class="card stack" style="gap:12px"><h3 style="margin:0">매일 알림과 헤르메스</h3><p class="sub">내 구글 드라이브의 시트 두 개로 헤르메스와 주고받아요. 오늘 할 목표, 위키, 종목 이름, 내 자산 합계가 드라이브에 저장돼요. 하루 기록 글과 사진은 보내지 않아요.</p>
  <form class="stack" data-form="push" style="gap:12px"><div class="two"><label class="f">아침 알림<input type="time" name="am" id="f-am" value="${esc(p.am || '08:30')}" required></label><label class="f">저녁 알림<input type="time" name="pm" id="f-pm" value="${esc(p.pm || '21:00')}" required></label></div><button class="btn ghost small">알림 시간 저장</button></form>
  ${!mcp ? '<p class="sub">이 화면에서는 커넥터를 쓸 수 없어요. claude.ai에서 열어 주세요.</p>' : b.on ? `${btn('hsync', syncing ? '맞추는 중…' : '지금 맞추기', 'wide')}${btn('hcopy', '헤르메스에게 보낼 말 복사', 'ghost wide')}<p class="sub">${esc(bridgeErr) || (b.at ? `마지막으로 맞춘 때 ${new Date(num(b.at)).toLocaleString('ko')}` : '아직 맞춘 적이 없어요')}</p>${btn('hoff', '연결 끊기', 'ghost small')}` : (bridgeErr ? `<p class="sub">${esc(bridgeErr)}</p>` : '') + btn('hon', '내 드라이브로 연결하기', 'wide')}</section>`;
}
const BRIDGE_A = {
  async hon() { await save('meta', 'bridge', { [me]: { on: true } }); sync(true); }, async hoff() { await save('meta', 'bridge', { [me]: { on: false } }); toast('연결을 끊었어요. 드라이브의 시트는 그대로 남아 있어요.'); }, hsync() { sync(true); },
  async hcopy() { try { await navigator.clipboard.writeText(hermesAsk()); toast('복사했어요. 헤르메스 대화창에 붙여 넣으세요.'); } catch { toast('복사하지 못했어요.'); } },
  poke() { save('meta', 'poke', { [you()]: { at: Date.now(), by: me } }); toast(`${nm(you())}의 토끼를 콕 찔렀어요. 앱을 열면 보여요.`); }, unpoke() { save('meta', 'poke', { [me]: { at: 0 } }); }, unnote() { save('meta', 'notes', { [me]: { text: '' } }); },
  lv(w) { open('lv', w); }
};
const BRIDGE_SUB = { async push(v) { await save('meta', 'couple', { [me]: { push: { am: v.am, pm: v.pm } } }); toast('저장했어요. 헤르메스에게도 바뀐 시간을 알려 주세요.'); } };
