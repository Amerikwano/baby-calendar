/* 화단 게임: 내 캐릭터가 화단을 걸어 다니며 구경하고, 식물 옆에서 물·영양제·분갈이를 한다.
   꾸미기: 식물과 장식을 끌어서 옮기고 장식을 더하거나 뺀다. 자리는 식물(gpos)과 db.gdeco에 저장한다. */
'use strict';
let gm = null;
const GAP = 190, G0 = 150; // 처음 자리: 식물 사이 거리, 첫 식물 자리
const HERO = '<svg viewBox="0 0 60 86" aria-hidden="true"><g class="vf"><rect class="lg1" x="21" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/><rect class="lg2" x="31" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/><rect x="15" y="38" width="30" height="29" rx="11" fill="#6aa0d8"/><rect x="20" y="45" width="20" height="16" rx="4" fill="#4f86c0"/><path d="M22 45l-3-7M38 45l3-7" stroke="#4f86c0" stroke-width="3" stroke-linecap="round"/><rect class="arm" x="40" y="44" width="6" height="15" rx="3" fill="#ffd9c2"/><rect x="14" y="44" width="6" height="15" rx="3" fill="#ffd9c2"/><circle cx="30" cy="26" r="13.5" fill="#ffd9c2"/><circle cx="25" cy="25" r="1.8" fill="#4f3f3a"/><circle cx="35" cy="25" r="1.8" fill="#4f3f3a"/><path d="M27 31q3 2.5 6 0" stroke="#4f3f3a" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="21" cy="29.5" r="2.4" fill="#f4a7a0" opacity=".6"/><circle cx="39" cy="29.5" r="2.4" fill="#f4a7a0" opacity=".6"/><path d="M15 19Q30 3 45 19z" fill="#e8c46a"/><ellipse cx="30" cy="19" rx="21" ry="4.5" fill="#d9b04f"/><path d="M17 17.5h26" stroke="#c46f4a" stroke-width="2.4"/></g><g class="vb"><rect class="lg1" x="21" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/><rect class="lg2" x="31" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/><rect x="15" y="38" width="30" height="29" rx="11" fill="#4f86c0"/><path d="M20 39l10 9 10-9" stroke="#3f72aa" stroke-width="3" fill="none" stroke-linecap="round"/><rect class="arm" x="40" y="44" width="6" height="15" rx="3" fill="#ffd9c2"/><rect x="14" y="44" width="6" height="15" rx="3" fill="#ffd9c2"/><circle cx="30" cy="26" r="13.5" fill="#8a5a3c"/><path d="M19 32q11 6 22 0" stroke="#7a4d33" stroke-width="2" fill="none"/><path d="M15 19Q30 3 45 19z" fill="#e8c46a"/><ellipse cx="30" cy="19" rx="21" ry="4.5" fill="#d9b04f"/><path d="M17 17.5h26" stroke="#c46f4a" stroke-width="2.4"/></g><g class="vs"><rect class="lg1" x="25" y="62" width="8" height="19" rx="3.5" fill="#4a382b"/><rect class="lg2" x="27" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/><rect x="18" y="38" width="24" height="29" rx="10" fill="#6aa0d8"/><rect x="28" y="45" width="12" height="16" rx="4" fill="#4f86c0"/><circle cx="30" cy="26" r="13.5" fill="#ffd9c2"/><path d="M18 22q2-8 9-9v14q-6 2-9-5z" fill="#8a5a3c"/><circle cx="37.5" cy="25" r="1.8" fill="#4f3f3a"/><path d="M43 26.5l2.4 1.6-2.4 1" fill="#ffd9c2"/><path d="M36 31q2.5 1.5 5-.5" stroke="#4f3f3a" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="38" cy="29.5" r="2.4" fill="#f4a7a0" opacity=".6"/><rect class="arm" x="27" y="44" width="6" height="15" rx="3" fill="#ffd9c2"/><path d="M15 19Q30 3 45 19z" fill="#e8c46a"/><ellipse cx="30" cy="19" rx="21" ry="4.5" fill="#d9b04f"/><path d="M17 17.5h26" stroke="#c46f4a" stroke-width="2.4"/></g></svg>'; // 앞·뒤·옆 모습: 걷는 방향에 따라 바뀐다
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
// 맵: 위쪽 GT까지 하늘, 그 아래는 모두 풀밭. y는 뒤 울타리에서 아래로 잰 거리(아래로 갈수록 앞에 보인다).
const GT = 230, WMIN = 850, HMIN = 575, STEP = [300, 200]; // 처음 맵 크기, 꾸미기에서 넓히고 줄이는 단위
Object.assign(DECO, {
  path: ['돌길', 96, 30, '<ellipse cx="16" cy="16" rx="14" ry="8" fill="#c9c3b6"/><ellipse cx="48" cy="14" rx="15" ry="9" fill="#d6d0c4"/><ellipse cx="80" cy="17" rx="14" ry="8" fill="#c9c3b6"/><ellipse cx="46" cy="11" rx="7" ry="2.5" fill="#fff" opacity=".4"/>'],
  dirt: ['흙길', 120, 36, '<rect x="2" y="4" width="116" height="30" rx="15" fill="#d9bf8f"/><circle cx="24" cy="16" r="2" fill="#bfa173"/><circle cx="60" cy="24" r="2.5" fill="#bfa173"/><circle cx="92" cy="14" r="2" fill="#bfa173"/>'],
  fence: ['울타리', 96, 46, '<rect y="16" width="96" height="5" fill="#d6b07a"/><rect y="30" width="96" height="5" fill="#d6b07a"/>' + [6, 30, 54, 78].map(x => `<path d="M${x} 46V8l6-7 6 7v38z" fill="#f7e8cc" stroke="#b88f5c"/>`).join('')],
  hedge: ['생울타리', 110, 40, '<rect x="2" y="10" width="106" height="30" rx="12" fill="#4f8a3f"/><circle cx="18" cy="14" r="12" fill="#5f9f45"/><circle cx="44" cy="11" r="13" fill="#6aa646"/><circle cx="72" cy="13" r="12" fill="#5f9f45"/><circle cx="96" cy="15" r="11" fill="#6aa646"/>'],
  pond: ['연못', 130, 54, '<ellipse cx="65" cy="30" rx="62" ry="22" fill="#9fc7a0"/><ellipse cx="65" cy="30" rx="54" ry="17" fill="#7cc0e3"/><ellipse cx="48" cy="25" rx="16" ry="4" fill="#fff" opacity=".45"/><ellipse cx="92" cy="34" rx="9" ry="4" fill="#6aa646"/>'],
  grass: ['풀숲', 50, 28, '<path d="M6 28L10 8 14 28M16 28L22 2 26 28M28 28L33 10 36 28M38 28L44 6 46 28" fill="#5f9f45"/>'],
});
const GY = { plant: [-45], deco: [-60] };
const maxY = () => gm.H - GT - 40;
const posOf = id => gm.pos[id];
const gk = id => gm.kids.find(k => k.id === id) || kidOf(id);
const zOf = y => 10 + Math.round(y + 80);
const FLAT = ['path', 'dirt', 'pond', 'grass']; // 바닥에 까는 것: 늘 맨 아래
const gcell = k => { const p = posOf(k.id); return `<div class="gp ${plantState(k, gm.logs)}" data-gid="${k.id}" style="left:${p.x - 80}px;top:${GT + p.y - 168}px;z-index:${zOf(p.y)}"><span class="plot"><svg class="art" viewBox="0 0 100 100" aria-hidden="true">${plantArt(k)}<g class="dewd">${DEW}</g><ellipse cx="50" cy="93.5" rx="14" ry="3.2" fill="#85593a"/></svg><span class="can"></span><span class="drops"><i></i><i></i><i></i><i></i></span></span><b>${esc(k.name)}</b></div>`; };
const dcell = d => { const [n, w, h, svg] = DECO[d.t]; return `<div class="gdeco" data-did="${d.id}" style="left:${d.x - w / 2}px;top:${GT + d.y - h}px;width:${w}px;z-index:${FLAT.includes(d.t) ? 1 : zOf(d.y)}" aria-label="${n}"><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${svg}</svg><button type="button" class="gdel" data-g="del" data-id="${d.id}" aria-label="${n} 빼기">×</button></div>`; };

// src가 있으면 남의 화단 구경: 돌아다니기만 한다(돌보기·옮기기·꾸미기 없음)
function gameOpen(src) {
  const ps = src ? (src.kids || []).filter(Plant.is) : plantsAll(); if (!ps.length) return toast(src ? '아직 식물이 없는 화단이에요' : '먼저 식물을 넣어 주세요');
  // 저장한 자리가 있으면 그대로, 새로 넣은 식물은 맨 오른쪽 다음 자리에
  const pos = {}, has = k => k.gpos && isFinite(k.gpos.x); let next = Math.max(G0 - GAP, ...ps.filter(has).map(k => k.gpos.x)) + GAP;
  ps.forEach(k => { pos[k.id] = has(k) ? { x: k.gpos.x, y: k.gpos.y || 0 } : { x: next, y: 0 }; if (!has(k)) next += GAP; });
  const deco = ((src || db).gdeco || []).filter(d => DECO[d.t]).map(d => Object.assign({}, d)), el = document.createElement('div');
  el.id = 'game'; el.className = 'game'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '우리 화단 게임');
  document.body.append(el); document.body.classList.add('gaming');
  gm = { el, pos, deco, view: src || null, kids: ps, logs: src ? src.logs || [] : null, map: (src || db).gmap || {}, W: 0, x: 60, y: 40, tx: null, ty: null, dir: 1, keys: {}, joy: null, carry: '', near: undefined, t: performance.now(), busy: false, cx: 0, cy: 0, ids: ps.map(k => k.id), edit: false, drag: null, sel: '' };
  gameWidth(); gameDraw();
  el.addEventListener('pointerdown', gameDown); el.addEventListener('pointermove', gameMove);
  ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, gameUp));
    el.addEventListener('click', gameClick);
  addEventListener('keydown', gameKey); addEventListener('keyup', gameKey);
  requestAnimationFrame(gameLoop);
}
const mapMin = () => [Math.max(innerWidth, ...Object.values(gm.pos).map(p => p.x + 90), ...gm.deco.map(d => d.x + DECO[d.t][1] / 2 + 10)), Math.max(innerHeight, ...Object.values(gm.pos).map(p => GT + p.y + 60), ...gm.deco.map(d => GT + d.y + 20))];
const gameWidth = () => { const g = gm.map, [mw, mh] = mapMin(); gm.W = Math.max(mw, gm.mw || g.w || WMIN); gm.H = Math.max(mh, gm.mh || g.h || HMIN); const w = gm.el.querySelector('.gworld'); if (w) { w.style.width = gm.W + 'px'; w.style.height = gm.H + 'px'; } gm.cx = Math.min(gm.cx, Math.max(0, gm.W - innerWidth)); gm.cy = Math.min(gm.cy, Math.max(0, gm.H - innerHeight)); };
// 꾸미기: 맵 넓히기/줄이기(놓인 것이 잘리지 않을 만큼만 줄어든다)
const gameSize = d => { const [mw, mh] = mapMin(); gm.mw = Math.max(mw, gm.W + d * STEP[0]); gm.mh = Math.max(mh, gm.H + d * STEP[1]); gameWidth(); gm.cx = Math.max(0, Math.min(gm.W - innerWidth, gm.cx)); };
function gameDraw() {
  const ps = gm.ids.map(gk).filter(Boolean);
  gm.el.className = 'game' + (gm.edit ? ' edit' : '');
  gm.el.innerHTML = `<div class="gsky"><i class="sun"></i><i class="cloud c1"></i><i class="cloud c2"></i></div>
    <div class="gworld" style="width:${gm.W}px;height:${gm.H}px"><div class="gfence"></div><div class="gground"></div>${ps.map(gcell).join('')}${gm.deco.map(dcell).join('')}<i class="bfly b1"></i><i class="bfly b2"></i><div class="ghero">${HERO}</div></div>
    <div class="ghud"><button type="button" class="gbtn" data-g="exit" aria-label="화단에서 나가기">${icon('left')}</button><span><b>${gm.view ? esc(gm.view.name || '놀러 온 화단') : gm.edit ? '화단 꾸미기' : esc(gName())}</b><em id="gsub"></em></span>${gm.view ? '' : `<button type="button" class="btn ${gm.edit ? 'main' : ''} gedit" data-g="edit">${gm.edit ? '완료' : '꾸미기'}</button>`}</div>
    <div class="gjoy" hidden><i></i></div>
    <div class="gpanel ${gm.edit ? 'wide' : ''}" id="gpanel" aria-live="polite"></div>${gm.edit ? '<div class="gmini" aria-hidden="true"></div>' : ''}`;
  gm.near = undefined; gameSub(); if (gm.edit) gamePalette(); gm.t = performance.now();
}
const gamePalette = () => { $('#gpanel').hidden = false; $('#gpanel').innerHTML = `<div class="gsize"><span>맵 크기 <em id="gsz"></em></span><button type="button" data-g="size" data-d="-1">줄이기</button><button type="button" data-g="size" data-d="1">넓히기</button></div><div class="gpal">${Object.entries(DECO).map(([t, [n, w, h, svg]]) => `<button type="button" data-g="add" data-t="${t}" aria-label="${n} 놓기"><svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${svg}</svg><span>${n}</span></button>`).join('')}</div>`; };
function gameDown(e) {
  if (!gm) return;
  // 조이스틱: 화면을 누른 자리에 생기고, 누른 채로 미는 쪽으로 걷는다. 그냥 누르기만 하면 움직이지 않는다.
  if (!gm.edit && !gm.joy && !e.target.closest('.ghud,.gpanel')) {
    const j = gm.el.querySelector('.gjoy'); j.hidden = false; j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px';
    gm.joy = { id: e.pointerId, cx: e.clientX, cy: e.clientY, el: j.firstElementChild, box: j, vx: 0, vy: 0 }; gm.tx = gm.ty = null;
    try { gm.el.setPointerCapture(e.pointerId); } catch (x) { } return;
  }
  if (!gm.edit || e.target.closest('.ghud,.gpanel,.gdel')) return;
  const it = e.target.closest('[data-gid],[data-did]');
  if (it) { const id = it.dataset.gid || it.dataset.did, o = it.dataset.gid ? gm.pos[id] : gm.deco.find(d => d.id === id); gm.drag = { it, id, plant: Boolean(it.dataset.gid), o, sx: e.clientX, sy: e.clientY, ox: o.x, oy: o.y, moved: false }; }
  else gm.drag = { pan: true, sx: e.clientX, sy: e.clientY, scx: gm.cx, scy: gm.cy, moved: false };
  try { gm.el.setPointerCapture(e.pointerId); } catch (x) { }
}
function gameJoy(e) {
  const j = gm.joy; let dx = e.clientX - j.cx, dy = e.clientY - j.cy; const d = Math.hypot(dx, dy), R = 38;
  if (d > R) { dx = dx / d * R; dy = dy / d * R; }
  j.vx = d < 6 ? 0 : dx / R; j.vy = d < 6 ? 0 : dy / R; j.el.style.transform = `translate(${dx}px,${dy}px)`;
}
function gameMove(e) {
  if (gm && gm.joy && e.pointerId === gm.joy.id) return gameJoy(e);
  const g = gm && gm.drag; if (!g) return;
  const dx = e.clientX - g.sx, dy = e.clientY - g.sy; if (Math.abs(dx) + Math.abs(dy) > 5) g.moved = true;
  if (g.pan) { gm.cx = Math.max(0, Math.min(gm.W - innerWidth, g.scx - dx)); gm.cy = Math.max(0, Math.min(gm.H - innerHeight, g.scy - dy)); return; }
  const y0 = (g.plant ? GY.plant : GY.deco)[0], y1 = maxY();
  g.o.x = Math.max(40, Math.round(g.ox + dx)); g.o.y = Math.max(y0, Math.min(y1, Math.round(g.oy + dy)));
  g.o.x = Math.min(gm.W - 40, g.o.x);
  if (g.plant) { g.it.style.left = (g.o.x - 80) + 'px'; g.it.style.top = `${GT + g.o.y - 168}px`; }
  else { const [, w, h] = DECO[g.o.t]; g.it.style.left = (g.o.x - w / 2) + 'px'; g.it.style.top = `${GT + g.o.y - h}px`; }
  g.it.style.zIndex = !g.plant && FLAT.includes(g.o.t) ? 1 : zOf(g.o.y);
  if (e.clientX > innerWidth - 40) gm.cx = Math.min(gm.W - innerWidth, gm.cx + 8); else if (e.clientX < 40) gm.cx = Math.max(0, gm.cx - 8);
  if (e.clientY > innerHeight - 40) gm.cy = Math.min(gm.H - innerHeight, gm.cy + 8); else if (e.clientY < 90) gm.cy = Math.max(0, gm.cy - 8);
}
function gameUp(e) {
  if (!gm) return; if (gm.joy && e.pointerId === gm.joy.id) { gm.joy.el.style.transform = ''; gm.joy.box.hidden = true; gm.joy = null; return; } const g = gm.drag; gm.drag = null;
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
    if (g === 'carry') return gameCarry();
    if (g === 'size') return gameSize(Number(b.dataset.d));
    if (g === 'memo') { if (gm.near) { db.cur = gm.near; logDlg('memo'); } return; }
    if (g === 'add') { const [, , h] = DECO[b.dataset.t], d = { id: uid(), t: b.dataset.t, x: Math.round(gm.cx + innerWidth / 2 + (Math.random() * 60 - 30)), y: Math.max(20, Math.min(maxY(), Math.round(gm.cy + innerHeight * .45 - GT + Math.random() * 40))) }; gm.deco.push(d); gm.el.querySelector('.gworld').insertAdjacentHTML('beforeend', dcell(d)); return; }
    if (g === 'del') { gm.deco = gm.deco.filter(d => d.id !== b.dataset.id); gm.el.querySelector(`[data-did="${b.dataset.id}"]`).remove(); gm.sel = ''; return; }
    return;
  }
}
// 꾸미기 시작/끝. 끝낼 때 자리와 장식을 저장한다.
async function gameEdit(on) {
  if (gm.busy) return;
  if (!on) {
    const pos = gm.pos, deco = gm.deco.map(({ id, t, x, y }) => ({ id, t, x, y }));
    const map = { w: gm.W, h: gm.H };
    if (!await save(d => { d.kids.forEach(k => { if (pos[k.id]) k.gpos = { x: pos[k.id].x, y: pos[k.id].y }; }); d.gdeco = deco; d.gmap = map; })) return;
    toast('화단을 저장했어요');
  }
  if (on && gm.carry) await gameCarry();
  gm.edit = on; gm.sel = ''; gameWidth(); gameDraw();
}
function gameKey(e) {
  if (!gm) return;
  if (gm.edit) { if (e.type === 'keydown' && e.key === 'Escape') gameEdit(false); return; }
  if (/^Arrow/.test(e.key)) { gm.keys[e.key] = e.type === 'keydown'; gm.tx = gm.ty = null; e.preventDefault(); }
  else if (gm.view) { if (e.type === 'keydown' && e.key === 'Escape') gameClose(); }
  else if (e.type === 'keydown' && (e.key === ' ' || e.key === 'Enter') && (gm.carry || gm.near)) { e.preventDefault(); gameCarry(); }
  else if (e.type === 'keydown' && e.key === 'Escape') gameClose();
  else if (e.type === 'keydown' && ['1', '2', '3'].includes(e.key)) gameDo(['water', 'feed', 'repot'][e.key - 1]);
}
function gameClose() {
  if (!gm) return; const v = gm.view; gm.el.remove(); gm = null; document.body.classList.remove('gaming');
  if (v && typeof vis !== 'undefined') { vis = null; tab = 'visits'; }
  removeEventListener('keydown', gameKey); removeEventListener('keyup', gameKey); render();
}
const gameSub = () => { const s = $('#gsub'); if (s && gm.view) { s.textContent = `식물 ${gm.ids.length}개 · 구경 중`; return; } const t = thirsty().length; if (s) s.textContent = gm.edit ? '' : `식물 ${gm.ids.length}개${t ? ` · 목마른 식물 ${t}개` : ' · 모두 촉촉해요'}`; };

const placePlant = (id, lift) => { const c = gm.el.querySelector(`[data-gid="${id}"]`), p = gm.pos[id]; if (!c) return; c.style.left = (p.x - 80) + 'px'; c.style.top = `${GT + p.y - 168}px`; c.style.zIndex = zOf(p.y) + (lift ? 1 : 0); c.classList.toggle('lifted', Boolean(lift)); };
function gameLoop(now) {
  if (!gm) return;
  const dt = Math.min(.05, (now - gm.t) / 1000); gm.t = now;
  const h = gm.el.querySelector('.ghero'), world = gm.el.querySelector('.gworld'), my = maxY();
  if (!gm.edit) {
    const k = gm.keys; let vx = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0), vy = (k.ArrowDown ? 1 : 0) - (k.ArrowUp ? 1 : 0);
    if (gm.joy) { vx = gm.joy.vx; vy = gm.joy.vy; }
    else if (!vx && !vy && gm.tx != null) {
      const dx = gm.tx - gm.x, dy = Math.max(-20, Math.min(my, gm.ty)) - gm.y, d = Math.hypot(dx, dy);
      if (d < 5) gm.tx = gm.ty = null; else { vx = dx / d; vy = dy / d; }
    }
    const m = Math.hypot(vx, vy); if (m > 1) { vx /= m; vy /= m; }
    if (gm.busy) vx = vy = 0;
    if (vx || vy) { gm.x = Math.max(30, Math.min(gm.W - 30, gm.x + vx * 180 * dt)); gm.y = Math.max(-20, Math.min(my, gm.y + vy * 130 * dt)); if (Math.abs(vx) > .2) gm.dir = Math.sign(vx); gm.face = Math.abs(vy) > Math.abs(vx) * 1.2 ? (vy > 0 ? 'f' : 'b') : 's'; }
    h.style.left = (gm.x - 33) + 'px'; h.style.top = `${GT + gm.y - 94}px`; h.style.zIndex = zOf(gm.y);
    h.classList.toggle('walk', Boolean(vx || vy)); h.classList.toggle('flip', gm.dir < 0 && gm.face === 's'); h.dataset.face = gm.face || 'f'; h.classList.toggle('carry', Boolean(gm.carry));
    if (gm.carry) { gm.pos[gm.carry] = { x: Math.round(gm.x + gm.dir * 46), y: Math.round(gm.y + 2) }; placePlant(gm.carry, true); }
    gm.cx = Math.max(0, Math.min(gm.W - innerWidth, gm.x - innerWidth / 2)); gm.cy = Math.max(0, Math.min(gm.H - innerHeight, GT + gm.y - innerHeight * .45));
    let near = null, best = 1; gm.ids.forEach(id => { if (id === gm.carry) return; const p = gm.pos[id], d = Math.hypot((p.x - gm.x) / 85, (p.y - gm.y) / 60); if (d < best) { best = d; near = id; } });
    if (gm.carry) near = gm.carry;
    if (gm.view) near = null;
    if (near !== gm.near) { gm.near = near; gm.el.querySelectorAll('.gp').forEach(c => c.classList.toggle('near', c.dataset.gid === near)); gamePanel(); }
  } else { h.style.left = (gm.x - 33) + 'px'; h.style.top = `${GT + gm.y - 94}px`; }
  world.style.transform = `translate(${-gm.cx}px,${-gm.cy}px)`;
  if (gm.edit) gameMini();
  requestAnimationFrame(gameLoop);
}
// 꾸미기 때 왼쪽 위 지도: 맵이 클수록 지도도 커진다. 식물(초록), 장식(갈색), 바닥(회색), 나(빨강), 지금 보이는 곳(네모)
function gameMini() {
  const m = gm.el.querySelector('.gmini'); if (!m) return; const k = Math.min(.09, 170 / gm.W, 150 / gm.H);
  const at = (x, y, c) => `<i class="${c}" style="left:${(x * k).toFixed(1)}px;top:${(y * k).toFixed(1)}px"></i>`;
  m.style.width = (gm.W * k) + 'px'; m.style.height = (gm.H * k) + 'px'; m.style.background = `linear-gradient(#bfe3f3 ${GT * k}px,#8cc665 ${GT * k}px)`;
  m.innerHTML = `<i class="mv" style="left:${gm.cx * k}px;top:${gm.cy * k}px;width:${innerWidth * k}px;height:${innerHeight * k}px"></i>`
    + gm.deco.map(d => at(d.x, GT + d.y - 4, FLAT.includes(d.t) ? 'mf' : 'md')).join('') + gm.ids.map(id => at(gm.pos[id].x, GT + gm.pos[id].y, 'mp')).join('') + at(gm.x, GT + gm.y, 'mh');
  const z = $('#gsz'); if (z) z.textContent = `가로 ${(gm.W / innerWidth).toFixed(1)}배 · 세로 ${(gm.H / innerHeight).toFixed(1)}배`;
}
// 식물 들기/내려놓기: 든 식물은 캐릭터를 따라다니고, 내려놓으면 그 자리를 저장한다
async function gameCarry() {
  if (!gm || gm.busy) return;
  if (!gm.carry) { if (!gm.near) return; gm.carry = gm.near; gm.near = undefined; toast(`${kidOf(gm.carry).name}${jo(kidOf(gm.carry).name, '을', '를')} 들었어요. 원하는 곳에서 내려놓아요`); return; }
  const id = gm.carry, p = gm.pos[id]; p.y = Math.max(GY.plant[0], Math.min(maxY(), p.y));
  gm.carry = ''; placePlant(id, false); gm.near = undefined;
  if (await save(d => { const k = d.kids.find(x => x.id === id); if (k) k.gpos = { x: p.x, y: p.y }; })) toast('여기에 심었어요');
}
function gamePanel() {
  const p = $('#gpanel'); if (!p) return; const k = gm.near && kidOf(gm.near);
  p.hidden = !k; if (!k) { p.innerHTML = ''; return; }
  if (gm.carry) { p.innerHTML = `<div class="gname"><b>${esc(k.name)}</b><em>들고 있어요 · 원하는 곳으로 걸어가요</em></div><div class="gacts one"><button type="button" data-g="carry" style="--c:#8a6a4f">${icon('repot')}<span>여기에 내려놓기</span></button></div>`; return; }
  const w = Plant.water(k, db.logs, today()), sp = Plant.nameOf(k);
  p.innerHTML = `<div class="gname"><b>${esc(k.name)}</b><em>${sp && sp !== k.name ? esc(sp) + ' · ' : ''}${w.left > 0 ? `물 주기 D-${w.left}` : w.left === 0 ? '오늘 물 줄 날' : `물 줄 날 ${-w.left}일 지남`}</em></div><div class="gacts">${Object.keys(CARE).map(t => `<button type="button" data-g="do" data-t="${t}" style="--c:${Care.TYPES[t].c}" class="${didToday(k.id, t) ? 'off' : ''}">${icon(t)}<span>${didToday(k.id, t) ? '오늘 했어요' : CARE[t][1]}</span></button>`).join('')}<button type="button" data-g="memo" style="--c:${Care.TYPES.memo.c}">${icon('memo')}<span>메모</span></button><button type="button" data-g="carry" style="--c:#8a6a4f">${icon('grid')}<span>옮기기</span></button></div>`;
}
async function gameDo(t) {
  if (!gm || gm.busy || !gm.near) return; const k = kidOf(gm.near); if (didToday(k.id, t)) return careWarn(k, t);
  const c = gm.el.querySelector(`[data-gid="${k.id}"]`), h = gm.el.querySelector(".ghero"), prev = plantState(k);
  if (gm.carry) return; gm.busy = true; gm.dir = gm.pos[k.id].x >= gm.x ? 1 : -1; gm.face = 's';
  if (!await careSave([k.id], t)) { gm.busy = false; return; }
  h.classList.add('work'); c.className = `gp ${prev} near wet act-${t}`; const can = c.querySelector('.can'); can.className = 'can t-' + t; can.innerHTML = TOOL[t];
  if (t === 'water') setTimeout(() => { c.className = `gp ${plantState(k)} near wet act-water`; }, 1100);
  setTimeout(() => { if (!gm) return; c.className = `gp ${plantState(k)} near`; can.innerHTML = ''; h.classList.remove('work'); gm.busy = false; gamePanel(); gameSub(); }, 2500);
  toast(`${k.name}에게 ${CARE[t][0]}`);
}
