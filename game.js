/* 화단 게임: 내 캐릭터가 화단을 걸어 다니며 구경하고, 식물 옆에서 물·영양제·분갈이를 한다.
   꾸미기: 식물과 장식을 끌어서 옮기고 장식을 더하거나 뺀다. 자리는 식물(gpos)과 db.gdeco에 저장한다. */
'use strict';
let gm = null;
const GAP = 190, G0 = 150; // 처음 자리: 식물 사이 거리, 첫 식물 자리
const HERO = '<svg viewBox="0 0 60 86" aria-hidden="true"><g class="lgs"><rect class="lg1" x="21" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/><rect class="lg2" x="31" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/></g><rect x="15" y="38" width="30" height="29" rx="11" fill="#6aa0d8"/><rect x="20" y="45" width="20" height="16" rx="4" fill="#4f86c0"/><path d="M22 45l-3-7M38 45l3-7" stroke="#4f86c0" stroke-width="3" stroke-linecap="round"/><rect class="arm" x="40" y="44" width="6" height="15" rx="3" fill="#ffd9c2"/><circle cx="30" cy="26" r="13.5" fill="#ffd9c2"/><circle cx="35.5" cy="25" r="1.8" fill="#4f3f3a"/><circle cx="25" cy="25" r="1.8" fill="#4f3f3a"/><path d="M28 31q3 2.5 6 0" stroke="#4f3f3a" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="38.5" cy="30" r="2.4" fill="#f4a7a0" opacity=".6"/><circle cx="21.5" cy="30" r="2.4" fill="#f4a7a0" opacity=".6"/><path d="M15 19Q30 3 45 19z" fill="#e8c46a"/><ellipse cx="30" cy="19" rx="21" ry="4.5" fill="#d9b04f"/><path d="M17 17.5h26" stroke="#c46f4a" stroke-width="2.4"/></svg>';
// 장식: [이름, 너비, 높이, 그림(viewBox 0 0 w h, 바닥이 땅)]
const DECO = {
  tulip: ['튤립', 46, 50, '<path d="M12 50V26M23 50V20M34 50V28" stroke="#4f8a3f" stroke-width="2.5"/><path d="M8 52c2-10 8-12 4-20M30 52c-2-10 8-12 6-18" stroke="#6aa646" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M6 20q6 10 12 0l-2-8-4 4-4-4z" fill="#ef6f86"/><path d="M17 14q6 10 12 0l-2-8-4 4-4-4z" fill="#ffd25e"/><path d="M28 22q6 10 12 0l-2-8-4 4-4-4z" fill="#b98ae6"/>'],
  stone: ['돌', 48, 24, '<ellipse cx="18" cy="16" rx="16" ry="9" fill="#a9a59c"/><ellipse cx="34" cy="18" rx="12" ry="7" fill="#c4c0b6"/><ellipse cx="14" cy="13" rx="6" ry="2.5" fill="#fff" opacity=".35"/>'],
  mush: ['버섯', 36, 40, '<rect x="13" y="20" width="10" height="20" rx="4" fill="#f6ead4"/><path d="M2 22C2 6 34 6 34 22z" fill="#e2453d"/><circle cx="11" cy="14" r="3" fill="#fff"/><circle cx="23" cy="12" r="2.4" fill="#fff"/><circle cx="18" cy="19" r="2" fill="#fff"/>'],
  bench: ['벤치', 80, 44, '<rect x="4" y="8" width="72" height="8" rx="3" fill="#b07a4a"/><rect x="2" y="22" width="76" height="7" rx="3" fill="#c48a55"/><path d="M10 29v15M70 29v15M10 16v6M70 16v6" stroke="#7a5236" stroke-width="5"/>'],
  bird: ['새집', 36, 78, '<rect x="16" y="36" width="5" height="42" fill="#8a6a4f"/><rect x="6" y="14" width="25" height="24" rx="2" fill="#f2c94c"/><path d="M2 16L18.5 2 35 16z" fill="#c46f4a"/><circle cx="18.5" cy="25" r="4.5" fill="#5b4636"/>'],
  lamp: ['등불', 28, 72, '<rect x="12" y="24" width="4" height="48" fill="#4f4a45"/><rect x="5" y="6" width="18" height="20" rx="3" fill="#ffe79a" stroke="#4f4a45" stroke-width="2.5"/><path d="M3 7h22L14 0z" fill="#4f4a45"/><circle cx="14" cy="16" r="9" fill="#fff3b0" opacity=".45"/>'],
  mill: ['바람개비', 44, 70, '<rect x="20" y="22" width="4" height="48" fill="#8a6a4f"/><g class="spin"><path d="M22 22L22 2 34 14z" fill="#ef6f86"/><path d="M22 22L42 22 30 34z" fill="#6aa0d8"/><path d="M22 22L22 42 10 30z" fill="#ffd25e"/><path d="M22 22L2 22 14 10z" fill="#7cbf68"/></g><circle cx="22" cy="22" r="2.5" fill="#fff"/>'],
  gnome: ['요정 인형', 34, 50, '<path d="M17 0L5 22h24z" fill="#e2453d"/><circle cx="17" cy="25" r="7" fill="#ffd9c2"/><path d="M8 28q9 16 18 0" fill="#fff"/><rect x="7" y="34" width="20" height="14" rx="5" fill="#4f86c0"/><rect x="7" y="46" width="8" height="4" rx="2" fill="#5b4636"/><rect x="19" y="46" width="8" height="4" rx="2" fill="#5b4636"/>'],
  sign: ['팻말', 58, 56, '<rect x="27" y="24" width="5" height="32" fill="#8a6a4f"/><rect x="2" y="4" width="54" height="24" rx="4" fill="#d9a66b" stroke="#a5764a" stroke-width="2"/><text x="29" y="21" text-anchor="middle" font-size="11" font-weight="700" fill="#5b3a24">우리 화단</text>'],
  bush: ['덤불', 64, 40, '<circle cx="18" cy="24" r="16" fill="#5f9f45"/><circle cx="40" cy="20" r="19" fill="#6aa646"/><circle cx="52" cy="28" r="12" fill="#4f8a3f"/><circle cx="30" cy="12" r="3" fill="#f7a7c0"/><circle cx="46" cy="10" r="3" fill="#fff"/>'],
};
const GY = { plant: [-45, 40], deco: [-60, 170] }; // 위아래로 옮길 수 있는 범위(px). 아래로 갈수록 앞에 보인다.
const posOf = id => gm.pos[id];
const zOf = y => 10 + Math.round(y + 80);
const gcell = k => { const p = posOf(k.id); return `<div class="gp ${plantState(k)}" data-gid="${k.id}" style="left:${p.x - 80}px;top:calc(58% - 168px + ${p.y}px);z-index:${zOf(p.y)}"><span class="plot"><svg class="art" viewBox="0 0 100 100" aria-hidden="true">${plantArt(k)}<g class="dewd">${DEW}</g><ellipse cx="50" cy="93.5" rx="14" ry="3.2" fill="#85593a"/></svg><span class="can"></span><span class="drops"><i></i><i></i><i></i><i></i></span></span><b>${esc(k.name)}</b></div>`; };
const dcell = d => { const [n, w, h, svg] = DECO[d.t]; return `<div class="gdeco" data-did="${d.id}" style="left:${d.x - w / 2}px;top:calc(58% + ${d.y - h}px);width:${w}px;z-index:${zOf(d.y)}" aria-label="${n}"><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${svg}</svg><button type="button" class="gdel" data-g="del" data-id="${d.id}" aria-label="${n} 빼기">×</button></div>`; };

function gameOpen() {
  const ps = plantsAll(); if (!ps.length) return toast('먼저 식물을 넣어 주세요');
  // 저장한 자리가 있으면 그대로, 새로 넣은 식물은 맨 오른쪽 다음 자리에
  const pos = {}, has = k => k.gpos && isFinite(k.gpos.x); let next = Math.max(G0 - GAP, ...ps.filter(has).map(k => k.gpos.x)) + GAP;
  ps.forEach(k => { pos[k.id] = has(k) ? { x: k.gpos.x, y: k.gpos.y || 0 } : { x: next, y: 0 }; if (!has(k)) next += GAP; });
  const deco = (db.gdeco || []).filter(d => DECO[d.t]).map(d => Object.assign({}, d)), el = document.createElement('div');
  el.id = 'game'; el.className = 'game'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '우리 화단 게임');
  document.body.append(el); document.body.classList.add('gaming');
  gm = { el, pos, deco, W: 0, x: 60, tx: null, dir: 1, hold: 0, near: undefined, t: performance.now(), busy: false, cx: 0, ids: ps.map(k => k.id), edit: false, drag: null, sel: '' };
  gameWidth(); gameDraw();
  el.addEventListener('pointerdown', gameDown); el.addEventListener('pointermove', gameMove);
  ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, gameUp));
  el.addEventListener('pointerleave', () => { if (gm && !gm.drag) gm.hold = 0; });
  el.addEventListener('click', gameClick);
  addEventListener('keydown', gameKey); addEventListener('keyup', gameKey);
  requestAnimationFrame(gameLoop);
}
const gameWidth = () => { gm.W = Math.max(innerWidth, ...Object.values(gm.pos).map(p => p.x + 200), ...gm.deco.map(d => d.x + 120)) + (gm.edit ? 300 : 0); const w = gm.el.querySelector('.gworld'); if (w) w.style.width = gm.W + 'px'; };
function gameDraw() {
  const ps = gm.ids.map(kidOf).filter(Boolean);
  gm.el.className = 'game' + (gm.edit ? ' edit' : '');
  gm.el.innerHTML = `<div class="gsky"><i class="sun"></i><i class="cloud c1"></i><i class="cloud c2"></i></div>
    <div class="gworld" style="width:${gm.W}px"><div class="gfence"></div><div class="gground"></div>${ps.map(gcell).join('')}${gm.deco.map(dcell).join('')}<i class="bfly b1"></i><i class="bfly b2"></i><div class="ghero"><span class="gnick">${esc(myNick('plant') || myNick() || '나')}</span>${HERO}</div></div>
    <div class="ghud"><button type="button" class="gbtn" data-g="exit" aria-label="화단에서 나가기">${icon('left')}</button><span><b>${gm.edit ? '화단 꾸미기' : '우리 화단'}</b><em id="gsub"></em></span><button type="button" class="btn ${gm.edit ? 'main' : ''} gedit" data-g="edit">${gm.edit ? '완료' : '꾸미기'}</button></div>
    ${gm.edit ? '' : `<div class="gpad"><button type="button" class="gbtn" data-g="-1" aria-label="왼쪽으로 걷기">◀</button><button type="button" class="gbtn" data-g="1" aria-label="오른쪽으로 걷기">▶</button></div>`}
    <div class="gpanel ${gm.edit ? 'wide' : ''}" id="gpanel" aria-live="polite"></div>`;
  gm.near = undefined; gameSub(); if (gm.edit) gamePalette(); gm.t = performance.now();
}
const gamePalette = () => { $('#gpanel').innerHTML = `<span class="ghint">식물과 장식을 끌어서 옮겨요. 장식을 누르면 뺄 수 있어요.</span><div class="gpal">${Object.entries(DECO).map(([t, [n, w, h, svg]]) => `<button type="button" data-g="add" data-t="${t}" aria-label="${n} 놓기"><svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${svg}</svg><span>${n}</span></button>`).join('')}</div>`; };
const wxOf = e => e.clientX + gm.cx;
function gameDown(e) {
  if (!gm) return;
  const b = e.target.closest('[data-g="-1"],[data-g="1"]');
  if (b) { e.preventDefault(); gm.hold = Number(b.dataset.g); gm.tx = null; return; }
  if (!gm.edit || e.target.closest('.ghud,.gpanel,.gdel')) return;
  const it = e.target.closest('[data-gid],[data-did]');
  if (it) { const id = it.dataset.gid || it.dataset.did, o = it.dataset.gid ? gm.pos[id] : gm.deco.find(d => d.id === id); gm.drag = { it, id, plant: Boolean(it.dataset.gid), o, sx: e.clientX, sy: e.clientY, ox: o.x, oy: o.y, moved: false }; }
  else gm.drag = { pan: true, sx: e.clientX, scx: gm.cx, moved: false };
  try { gm.el.setPointerCapture(e.pointerId); } catch (x) { }
}
function gameMove(e) {
  const g = gm && gm.drag; if (!g) return;
  const dx = e.clientX - g.sx, dy = e.clientY - g.sy; if (Math.abs(dx) + Math.abs(dy) > 5) g.moved = true;
  if (g.pan) { gm.cx = Math.max(0, Math.min(gm.W - innerWidth, g.scx - dx)); return; }
  const [y0, y1] = g.plant ? GY.plant : GY.deco;
  g.o.x = Math.max(40, Math.round(g.ox + dx)); g.o.y = Math.max(y0, Math.min(y1, Math.round(g.oy + dy)));
  if (g.o.x > gm.W - 160) gameWidth();
  if (g.plant) { g.it.style.left = (g.o.x - 80) + 'px'; g.it.style.top = `calc(58% - 168px + ${g.o.y}px)`; }
  else { const [, w, h] = DECO[g.o.t]; g.it.style.left = (g.o.x - w / 2) + 'px'; g.it.style.top = `calc(58% + ${g.o.y - h}px)`; }
  g.it.style.zIndex = zOf(g.o.y);
  if (e.clientX > innerWidth - 40) gm.cx = Math.min(gm.W - innerWidth, gm.cx + 8); else if (e.clientX < 40) gm.cx = Math.max(0, gm.cx - 8);
}
function gameUp() {
  if (!gm) return; gm.hold = 0; const g = gm.drag; gm.drag = null;
  if (g && !g.moved && !g.pan && !g.plant) { gm.sel = gm.sel === g.id ? '' : g.id; gm.el.querySelectorAll('.gdeco').forEach(x => x.classList.toggle('sel', x.dataset.did === gm.sel)); }
  if (g && g.moved) gm.justDragged = true;
}
async function gameClick(e) {
  if (!gm) return; const b = e.target.closest('[data-g]');
  if (gm.justDragged) { gm.justDragged = false; return; }
  if (b) {
    const g = b.dataset.g;
    if (g === 'exit') return gm.edit ? gameEdit(false) : gameClose();
    if (g === 'edit') return gameEdit(!gm.edit);
    if (g === 'do') return gameDo(b.dataset.t);
    if (g === 'memo') { if (gm.near) { db.cur = gm.near; logDlg('memo'); } return; }
    if (g === 'add') { const [, , h] = DECO[b.dataset.t], d = { id: uid(), t: b.dataset.t, x: Math.round(gm.cx + innerWidth / 2 + (Math.random() * 60 - 30)), y: 60 + Math.round(Math.random() * 40) }; gm.deco.push(d); gm.el.querySelector('.gworld').insertAdjacentHTML('beforeend', dcell(d)); return; }
    if (g === 'del') { gm.deco = gm.deco.filter(d => d.id !== b.dataset.id); gm.el.querySelector(`[data-did="${b.dataset.id}"]`).remove(); gm.sel = ''; return; }
    return;
  }
  if (gm.edit || e.target.closest('.gpanel,.ghud,.gpad')) return;
  const c = e.target.closest('[data-gid]'); // 식물을 누르면 그 옆으로, 땅을 누르면 그 자리로 걸어간다
  if (c) { const px = gm.pos[c.dataset.gid].x; gm.tx = px + (gm.x < px ? -62 : 62); } else gm.tx = wxOf(e);
}
// 꾸미기 시작/끝. 끝낼 때 자리와 장식을 저장한다.
async function gameEdit(on) {
  if (gm.busy) return;
  if (!on) {
    const pos = gm.pos, deco = gm.deco.map(({ id, t, x, y }) => ({ id, t, x, y }));
    if (!await save(d => { d.kids.forEach(k => { if (pos[k.id]) k.gpos = { x: pos[k.id].x, y: pos[k.id].y }; }); d.gdeco = deco; })) return;
    toast('화단을 저장했어요');
  }
  gm.edit = on; gm.sel = ''; gameWidth(); gameDraw();
}
function gameKey(e) {
  if (!gm) return;
  if (gm.edit) { if (e.type === 'keydown' && e.key === 'Escape') gameEdit(false); return; }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { gm.hold = e.type === 'keydown' ? (e.key === 'ArrowLeft' ? -1 : 1) : 0; gm.tx = null; e.preventDefault(); }
  else if (e.type === 'keydown' && e.key === 'Escape') gameClose();
  else if (e.type === 'keydown' && ['1', '2', '3'].includes(e.key)) gameDo(['water', 'feed', 'repot'][e.key - 1]);
}
function gameClose() {
  if (!gm) return; gm.el.remove(); gm = null; document.body.classList.remove('gaming');
  removeEventListener('keydown', gameKey); removeEventListener('keyup', gameKey); render();
}
const gameSub = () => { const t = thirsty().length, s = $('#gsub'); if (s) s.textContent = gm.edit ? '끌어서 옮기고, 아래에서 장식을 골라요' : `식물 ${gm.ids.length}개${t ? ` · 목마른 식물 ${t}개` : ' · 모두 촉촉해요'}`; };

function gameLoop(now) {
  if (!gm) return;
  const dt = Math.min(.05, (now - gm.t) / 1000); gm.t = now;
  const h = gm.el.querySelector('.ghero'), world = gm.el.querySelector('.gworld');
  if (!gm.edit) {
    let v = gm.hold;
    if (!v && gm.tx != null) { const d = gm.tx - gm.x; if (Math.abs(d) < 4) gm.tx = null; else v = Math.sign(d); }
    if (gm.busy) v = 0;
    if (v) { gm.x = Math.max(30, Math.min(gm.W - 30, gm.x + v * 180 * dt)); gm.dir = v; }
    h.style.left = (gm.x - 33) + 'px'; h.classList.toggle('walk', Boolean(v)); h.classList.toggle('flip', gm.dir < 0);
    gm.cx = Math.max(0, Math.min(gm.W - innerWidth, gm.x - innerWidth / 2));
    let near = null, best = 85; gm.ids.forEach(id => { const d = Math.abs(gm.pos[id].x - gm.x); if (d < best) { best = d; near = id; } });
    if (near !== gm.near) { gm.near = near; gm.el.querySelectorAll('.gp').forEach(c => c.classList.toggle('near', c.dataset.gid === near)); gamePanel(); }
  } else h.style.left = (gm.x - 33) + 'px';
  world.style.transform = `translateX(${-gm.cx}px)`;
  requestAnimationFrame(gameLoop);
}
function gamePanel() {
  const p = $('#gpanel'); if (!p) return; const k = gm.near && kidOf(gm.near);
  if (!k) { p.innerHTML = '<span class="ghint">식물 가까이 걸어가 보세요. 화면을 누르면 그쪽으로 걸어가요.</span>'; return; }
  const w = Plant.water(k, db.logs, today()), sp = Plant.nameOf(k);
  p.innerHTML = `<div class="gname"><b>${esc(k.name)}</b><em>${sp && sp !== k.name ? esc(sp) + ' · ' : ''}${w.left > 0 ? `물 주기 D-${w.left}` : w.left === 0 ? '오늘 물 줄 날' : `물 줄 날 ${-w.left}일 지남`}</em></div><div class="gacts">${Object.keys(CARE).map(t => `<button type="button" data-g="do" data-t="${t}" style="--c:${Care.TYPES[t].c}" class="${didToday(k.id, t) ? 'off' : ''}">${icon(t)}<span>${didToday(k.id, t) ? '오늘 했어요' : CARE[t][1]}</span></button>`).join('')}<button type="button" data-g="memo" style="--c:${Care.TYPES.memo.c}">${icon('memo')}<span>메모</span></button></div>`;
}
async function gameDo(t) {
  if (!gm || gm.busy || !gm.near) return; const k = kidOf(gm.near); if (didToday(k.id, t)) return careWarn(k, t);
  const c = gm.el.querySelector(`[data-gid="${k.id}"]`), h = gm.el.querySelector(".ghero"), prev = plantState(k);
  gm.busy = true; gm.dir = gm.pos[k.id].x >= gm.x ? 1 : -1;
  if (!await careSave([k.id], t)) { gm.busy = false; return; }
  h.classList.add('work'); c.className = `gp ${prev} near wet act-${t}`; const can = c.querySelector('.can'); can.className = 'can t-' + t; can.innerHTML = TOOL[t];
  if (t === 'water') setTimeout(() => { c.className = `gp ${plantState(k)} near wet act-water`; }, 1100);
  setTimeout(() => { if (!gm) return; c.className = `gp ${plantState(k)} near`; can.innerHTML = ''; h.classList.remove('work'); gm.busy = false; gamePanel(); gameSub(); }, 2500);
  toast(`${k.name}에게 ${CARE[t][0]}`);
}
