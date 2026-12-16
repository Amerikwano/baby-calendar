/* 화단 게임: 내 캐릭터가 화단을 걸어 다니며 구경하고, 식물 옆에서 물·영양제·분갈이를 한다 */
'use strict';
let gm = null;
const GAP = 190, G0 = 150; // 식물 사이 거리, 첫 식물 자리
const HERO = '<svg viewBox="0 0 60 86" aria-hidden="true"><g class="lgs"><rect class="lg1" x="21" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/><rect class="lg2" x="31" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/></g><rect x="15" y="38" width="30" height="29" rx="11" fill="#6aa0d8"/><rect x="20" y="45" width="20" height="16" rx="4" fill="#4f86c0"/><path d="M22 45l-3-7M38 45l3-7" stroke="#4f86c0" stroke-width="3" stroke-linecap="round"/><rect class="arm" x="40" y="44" width="6" height="15" rx="3" fill="#ffd9c2"/><circle cx="30" cy="26" r="13.5" fill="#ffd9c2"/><circle cx="35.5" cy="25" r="1.8" fill="#4f3f3a"/><circle cx="25" cy="25" r="1.8" fill="#4f3f3a"/><path d="M28 31q3 2.5 6 0" stroke="#4f3f3a" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="38.5" cy="30" r="2.4" fill="#f4a7a0" opacity=".6"/><circle cx="21.5" cy="30" r="2.4" fill="#f4a7a0" opacity=".6"/><path d="M15 19Q30 3 45 19z" fill="#e8c46a"/><ellipse cx="30" cy="19" rx="21" ry="4.5" fill="#d9b04f"/><path d="M17 17.5h26" stroke="#c46f4a" stroke-width="2.4"/></svg>';
const gx = i => G0 + i * GAP;
const gcell = (k, i) => `<div class="gp ${plantState(k)}" data-gid="${k.id}" style="left:${gx(i) - 80}px"><span class="plot"><svg class="art" viewBox="0 0 100 100" aria-hidden="true">${plantArt(k)}<g class="dewd">${DEW}</g><ellipse cx="50" cy="93.5" rx="14" ry="3.2" fill="#85593a"/></svg><span class="can"></span><span class="drops"><i></i><i></i><i></i><i></i></span></span><b>${esc(k.name)}</b></div>`;

function gameOpen() {
  const ps = plantsAll(); if (!ps.length) return toast('먼저 식물을 넣어 주세요');
  const W = Math.max(innerWidth, gx(ps.length - 1) + 160), el = document.createElement('div');
  el.id = 'game'; el.className = 'game'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '우리 화단 게임');
  el.innerHTML = `<div class="gsky"><i class="sun"></i><i class="cloud c1"></i><i class="cloud c2"></i></div>
    <div class="gworld" style="width:${W}px"><div class="gfence"></div><div class="gground"></div>${ps.map(gcell).join('')}<i class="bfly b1"></i><i class="bfly b2"></i><div class="ghero"><span class="gnick">${esc(myNick('plant') || myNick() || '나')}</span>${HERO}</div></div>
    <div class="ghud"><button type="button" class="gbtn" data-g="exit" aria-label="화단에서 나가기">${icon('left')}</button><span><b>우리 화단</b><em id="gsub"></em></span></div>
    <div class="gpad"><button type="button" class="gbtn" data-g="-1" aria-label="왼쪽으로 걷기">◀</button><button type="button" class="gbtn" data-g="1" aria-label="오른쪽으로 걷기">▶</button></div>
    <div class="gpanel" id="gpanel" aria-live="polite"></div>`;
  document.body.append(el); document.body.classList.add('gaming');
  gm = { el, W, x: 60, tx: null, dir: 1, hold: 0, near: undefined, t: performance.now(), busy: false, cx: 0, ids: ps.map(k => k.id) };
  const pad = e => { const b = e.target.closest('[data-g="-1"],[data-g="1"]'); if (b) { e.preventDefault(); gm.hold = Number(b.dataset.g); gm.tx = null; } };
  el.addEventListener('pointerdown', pad);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => el.addEventListener(n, () => { if (gm) gm.hold = 0; }));
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-g]');
    if (b) { if (b.dataset.g === 'exit') gameClose(); else if (b.dataset.g === 'do') gameDo(b.dataset.t); return; }
    if (e.target.closest('.gpanel,.ghud,.gpad')) return;
    const c = e.target.closest('[data-gid]'); // 식물을 누르면 그 옆으로, 땅을 누르면 그 자리로 걸어간다
    if (c) { const px = gx(gm.ids.indexOf(c.dataset.gid)); gm.tx = px + (gm.x < px ? -62 : 62); } else gm.tx = e.clientX + gm.cx;
  });
  addEventListener('keydown', gameKey); addEventListener('keyup', gameKey);
  gameSub(); requestAnimationFrame(gameLoop);
}
function gameKey(e) {
  if (!gm) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { gm.hold = e.type === 'keydown' ? (e.key === 'ArrowLeft' ? -1 : 1) : 0; gm.tx = null; e.preventDefault(); }
  else if (e.type === 'keydown' && e.key === 'Escape') gameClose();
  else if (e.type === 'keydown' && ['1', '2', '3'].includes(e.key)) gameDo(['water', 'feed', 'repot'][e.key - 1]);
}
function gameClose() {
  if (!gm) return; gm.el.remove(); gm = null; document.body.classList.remove('gaming');
  removeEventListener('keydown', gameKey); removeEventListener('keyup', gameKey); render();
}
const gameSub = () => { const t = thirsty().length, s = $('#gsub'); if (s) s.textContent = `식물 ${gm.ids.length}개${t ? ` · 목마른 식물 ${t}개` : ' · 모두 촉촉해요'}`; };

function gameLoop(now) {
  if (!gm) return;
  const dt = Math.min(.05, (now - gm.t) / 1000); gm.t = now;
  let v = gm.hold;
  if (!v && gm.tx != null) { const d = gm.tx - gm.x; if (Math.abs(d) < 4) gm.tx = null; else v = Math.sign(d); }
  if (gm.busy) v = 0;
  if (v) { gm.x = Math.max(30, Math.min(gm.W - 30, gm.x + v * 180 * dt)); gm.dir = v; }
  const h = gm.el.querySelector(".ghero"); h.style.left = (gm.x - 33) + 'px'; h.classList.toggle('walk', Boolean(v)); h.classList.toggle('flip', gm.dir < 0);
  gm.cx = Math.max(0, Math.min(gm.W - innerWidth, gm.x - innerWidth / 2)); gm.el.querySelector('.gworld').style.transform = `translateX(${-gm.cx}px)`;
  let near = null, best = 85; gm.ids.forEach((id, i) => { const d = Math.abs(gx(i) - gm.x); if (d < best) { best = d; near = id; } });
  if (near !== gm.near) { gm.near = near; gm.el.querySelectorAll('.gp').forEach(c => c.classList.toggle('near', c.dataset.gid === near)); gamePanel(); }
  requestAnimationFrame(gameLoop);
}
function gamePanel() {
  const p = $('#gpanel'); if (!p) return; const k = gm.near && kidOf(gm.near);
  if (!k) { p.innerHTML = '<span class="ghint">식물 가까이 걸어가 보세요. 화면을 누르면 그쪽으로 걸어가요.</span>'; return; }
  const w = Plant.water(k, db.logs, today()), sp = Plant.nameOf(k);
  p.innerHTML = `<div class="gname"><b>${esc(k.name)}</b><em>${sp && sp !== k.name ? esc(sp) + ' · ' : ''}${w.left > 0 ? `물 주기 D-${w.left}` : w.left === 0 ? '오늘 물 줄 날' : `물 줄 날 ${-w.left}일 지남`}</em></div><div class="gacts">${Object.keys(CARE).map(t => `<button type="button" data-g="do" data-t="${t}" style="--c:${Care.TYPES[t].c}" class="${didToday(k.id, t) ? 'off' : ''}">${icon(t)}<span>${didToday(k.id, t) ? '오늘 했어요' : CARE[t][1]}</span></button>`).join('')}</div>`;
}
async function gameDo(t) {
  if (!gm || gm.busy || !gm.near) return; const k = kidOf(gm.near); if (didToday(k.id, t)) return careWarn(k, t);
  const i = gm.ids.indexOf(k.id), c = gm.el.querySelector(`[data-gid="${k.id}"]`), h = gm.el.querySelector(".ghero"), prev = plantState(k);
  gm.busy = true; gm.dir = gx(i) >= gm.x ? 1 : -1;
  if (!await careSave([k.id], t)) { gm.busy = false; return; }
  h.classList.add('work'); c.className = `gp ${prev} near wet act-${t}`; const can = c.querySelector('.can'); can.className = 'can t-' + t; can.innerHTML = TOOL[t];
  if (t === 'water') setTimeout(() => { c.className = `gp ${plantState(k)} near wet act-water`; }, 1100);
  setTimeout(() => { if (!gm) return; c.className = `gp ${plantState(k)} near`; can.innerHTML = ''; h.classList.remove('work'); gm.busy = false; gamePanel(); gameSub(); }, 2500);
  toast(`${k.name}에게 ${CARE[t][0]}`);
}
