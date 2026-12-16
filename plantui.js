/* 식물 수첩 화면: 식물 고르기와 사진으로 알아보기, 홈의 물 주기 카드, 관리법과 팁 */
'use strict';
// Pl@ntNet 키(my.plantnet.org). 이 사이트 주소에서만 쓰이게 막아 둔 키라 공개돼도 된다. 비어 있으면 사진 인식 단추를 숨긴다.
const PLANTNET_KEY = '';
let plantPic = null, plantHits = null; // 사진으로 알아볼 때 찍은 사진과 결과('busy' | [] | [{...}])

const plantHitsHtml = () => plantHits === 'busy' ? '<p class="sub">사진을 보고 있어요…</p>'
  : !plantHits ? '' : !plantHits.length ? '<p class="notice">무슨 식물인지 찾지 못했어요. 잎이나 꽃이 잘 보이게 가까이서 다시 찍어 보세요.</p>'
  : `<div class="f"><span>비슷한 식물 (눌러서 고르기)</span><div class="list">${plantHits.map((h, i) => `<button type="button" class="item" data-act="plantpick" data-i="${i}" style="grid-template-columns:minmax(0,1fr) auto"><span><b>${esc(h.id ? Plant.PLANTS[h.id].name : h.common || h.sci)}</b><span class="when">${esc(h.sci)}${h.id ? '' : ' · 관리법 자료 없음'}</span></span><span class="chip">${h.score}%</span></button>`).join('')}</div><p class="sub">식물 인식: Pl@ntNet</p></div>`;
const drawHits = () => { const b = $('#plantHits'); if (b) b.innerHTML = plantHitsHtml(); };

const plantFields = (v, first) => `${first ? `<div data-kidbox="0" style="display:contents"><button type="button" class="avpick" data-act="obphoto" data-i="0"><span class="av xl pet">${icon('leaf')}</span><span>${icon('cam', 's')}사진 넣기</span></button></div>` : ''}
  ${PLANTNET_KEY ? `<button type="button" class="btn" data-act="plantid">${icon('cam', 's')}사진으로 무슨 식물인지 알아보기</button><div id="plantHits">${plantHitsHtml()}</div>` : ''}
  <label class="f">어떤 식물인가요<select name="plant"><option value="">목록에 없어요 (물 주기 직접 정하기)</option>${Plant.ORDER.map(id => `<option value="${id}" ${v.plant === id ? 'selected' : ''}>${Plant.PLANTS[id].name}</option>`).join('')}</select></label>
  <label class="f">식물 이름 (목록에 없을 때 직접 쓰기)<input name="pname" maxlength="30" placeholder="예: 무늬 스킨답서스" autocomplete="off" value="${esc(v.pname || '')}"></label>
  <label class="f">별명<input name="name" maxlength="20" placeholder="예: 몬몬이" autocomplete="off" value="${esc(v.name || '')}"></label>
  <label class="f">들인 날<input type="date" name="birth" required max="${today()}" value="${v.birth || today()}"></label>
  <label class="f">물 주기 (며칠마다, 선택)<input type="number" inputmode="numeric" min="1" max="90" name="every" value="${v.every || ''}" placeholder="비우면 식물과 계절에 맞춰 정해요"></label>
  <input type="hidden" name="sci" value="${esc(v.sci || '')}">
  <p class="sub">마지막으로 물 준 날부터 세서 물 줄 날에 알려 드려요. 겨울에는 간격을 알아서 늘려요.</p>`;

function plantDlg(id) {
  const k = id ? kidOf(id) : null; plantPic = null; plantHits = null;
  openDlg(`<form data-form="${k ? 'plant' : 'addplant'}" data-id="${k ? k.id : ''}"><h2>${k ? esc(k.name) + ' 정보' : '식물 더하기'}</h2>${k ? `<button type="button" class="avpick" data-act="avatar" data-id="${k.id}">${face(k, 'xl')}<span>${icon('cam', 's')}사진 ${k.photo ? '바꾸기' : '넣기'}</span></button>` : ''}${plantFields(k || {})}${acts(k && manyAll() && ['kid', k.id, '이 식물 빼기'])}</form>`);
}

// 사진을 1280px 안으로 줄여 Pl@ntNet에 보낸다(하루 500번까지 무료)
async function plantIdentify(f) {
  plantPic = f; plantHits = 'busy'; drawHits();
  try {
    const bmp = await createImageBitmap(f), r0 = Math.min(1, 1280 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
    c.width = Math.round(bmp.width * r0); c.height = Math.round(bmp.height * r0); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
    const blob = await new Promise(x => c.toBlob(x, 'image/jpeg', .85)), fd = new FormData();
    fd.append('organs', 'auto'); fd.append('images', blob, 'plant.jpg');
    const r = await fetch(`https://my-api.plantnet.org/v2/identify/all?api-key=${PLANTNET_KEY}&nb-results=5&lang=en&include-related-images=false`, { method: 'POST', body: fd });
    if (r.status === 404) plantHits = [];
    else if (r.status === 429) throw new Error('오늘 사진 인식 횟수를 다 썼어요. 목록에서 골라 주세요.');
    else if (!r.ok) throw new Error('식물을 알아보지 못했어요. 잠시 뒤 다시 해 주세요.');
    else plantHits = ((await r.json()).results || []).slice(0, 5).map(x => ({ sci: x.species.scientificNameWithoutAuthor, common: (x.species.commonNames || [])[0] || '', score: Math.round(x.score * 100), id: Plant.match(x.species.scientificNameWithoutAuthor) }));
  } catch (e) { plantHits = null; toast(e.message || '식물을 알아보지 못했어요.'); }
  drawHits();
}
function plantPick(i) {
  const h = plantHits && plantHits[i], f = $('#dlg form') || $('form[data-form="plantstart"]'); if (!h || !f) return; const e = f.elements;
  e.plant.value = h.id || ''; e.sci.value = h.sci; e.pname.value = h.id ? '' : (h.common || h.sci).slice(0, 30);
  toast(h.id ? `${Plant.PLANTS[h.id].name}${jo(Plant.PLANTS[h.id].name, '으로', '로')} 골랐어요` : '앱에 관리법이 없는 식물이에요. 물 주기를 직접 정해 주세요.');
}

async function savePlant(kind, id, v) {
  if (!isDate(v.birth) || v.birth > today()) { toast('들인 날을 확인해 주세요.'); return false; }
  const n = Number(v.every), info = Plant.PLANTS[v.plant];
  const pname = (v.pname || '').trim(), p = { kind: 'plant', plant: info ? v.plant : '', pname: info ? '' : pname, sci: v.sci || '', name: (v.name || '').trim() || (info ? info.name : pname || '내 식물'), birth: v.birth, born: true, sex: '', time: '', every: n > 0 && n <= 90 ? Math.round(n) : '' };
  let photo = '';
  const pic = kind === 'plantstart' ? ob.photo[0] || plantPic : plantPic;
  if (pic) try { photo = await saveAvatarBlob(pic); } catch (e) { toast(e.message); return false; }
  if (kind === 'plant') return save(d => { const k = d.kids.find(x => x.id === id); Object.assign(k, p, photo && !k.photo ? { photo } : {}); });
  const nid = kind === 'plantstart' ? 'k1' : uid(), kid = Family.newKid(nid, Object.assign(p, { since: today(), photo }));
  if (kind !== 'plantstart') return save(d => { d.kids.push(kid); d.cur = nid; });
  started = true; const ok = await save(d => { d.kids = [kid]; d.cur = nid; });
  if (!ok) { started = false; render(); return false; }
  tab = 'home'; scrollTo(0, 0); await showSplash(`${kid.name} 수첩을 준비하고 있어요`, photo);
  return ok;
}

let waterAnim = [], waterPrev = {}, careType = 'water'; // 방금 돌본 식물: 물뿌리개·영양제·삽 모션. 물은 그 전 모습에서 싱싱해지는 모습으로 바뀐다
const CARE = { water: ['물을 줬어요', '물 주기'], feed: ['영양제를 줬어요', '영양제 주기'], repot: ['분갈이를 했어요', '분갈이'] };
const jo = (w, a, b) => (c => c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b)(String(w).charCodeAt(String(w).length - 1)); // 받침에 맞는 조사
const didToday = (id, t) => db.logs.some(l => l.kid === id && l.type === t && l.date === today() && l.done !== false);
const careWarn = (k, t) => toast(t === 'water' ? `${k.name}${jo(k.name, '은', '는')} 오늘 이미 물을 줬어요. 물을 더 주면 뿌리가 썩을 수 있어요.` : `${k.name}${jo(k.name, '은', '는')} 오늘 이미 ${CARE[t][1]}${jo(CARE[t][1], '을', '를')} 했어요.`);
const careSave = (ids, type) => { const t = new Date().toTimeString().slice(0, 5); return save(x => { ids.forEach(id => x.logs.push({ id: uid(), kid: id, type, sub: '', date: today(), time: t, end: '', amount: '', memo: '', done: true })); }); };
async function waterNow(ids, type = 'water') {
  ids = ids && ids.length ? ids : [K().id];
  const done = ids.filter(id => didToday(id, type)); ids = ids.filter(id => !didToday(id, type));
  if (!ids.length) return careWarn(kidOf(done[0]), type);
  const prev = Object.fromEntries(ids.map(id => [id, plantState(kidOf(id))]));
  if (!await careSave(ids, type)) return;
  waterPrev = prev; waterAnim = ids; careType = type; render();
  if (type === 'water') setTimeout(() => { ids.forEach(id => { const b = document.querySelector(`.gp[data-id="${id}"]`); if (b) b.className = b.className.replace(/\bs-\w+|\btoday\b/g, '').trim() + ' ' + plantState(kidOf(id)); }); }, 1100);
  setTimeout(() => { waterAnim = []; }, 2600);
  const k = kidOf(ids[0]); toast(ids.length > 1 ? `식물 ${ids.length}개에 ${CARE[type][0].replace('을 줬어요', '을 줬어요')}` : `${k.name}에게 ${CARE[type][0]}${type === 'water' ? `. 다음은 ${kd(Plant.water(k, db.logs, today()).due)}이에요` : ''}`);
}
// 화단에서 식물을 누르면: 물 주기, 영양제, 분갈이 고르기
function potDlg(id) {
  const k = kidOf(id), w = Plant.water(k, db.logs, today()), sp = Plant.nameOf(k);
  openDlg(`<form data-form="none"><h2>${esc(k.name)}${sp && sp !== k.name ? ` <span class="sub">${esc(sp)}</span>` : ''}</h2><p class="sub">${w.last ? `마지막 물 ${kd(w.last)} · ` : ''}${w.left > 0 ? `물 주기 D-${w.left}` : w.left === 0 ? '오늘 물 줄 날이에요' : `물 줄 날이 ${-w.left}일 지났어요`}</p><div class="typegrid">${Object.keys(CARE).map(t => `<button type="button" data-act="potdo" data-t="${t}" data-id="${id}" style="--c:${Care.TYPES[t].c}" ${didToday(id, t) ? 'class="off"' : ''}>${icon(t)}<span>${didToday(id, t) ? '오늘 했어요' : CARE[t][1]}</span></button>`).join('')}<button type="button" data-act="gmemo" data-id="${id}" style="--c:${Care.TYPES.memo.c}">${icon('memo')}<span>메모</span></button></div><div class="row"><button type="button" class="btn" data-act="kidedit" data-id="${id}">정보 고치기</button></div></form>`);
}
async function potDo(t, id) { const k = kidOf(id); if (didToday(id, t)) return careWarn(k, t); dlg.close(); await waterNow([id], t); }
const plantsAll = () => db.kids.filter(Plant.is);
const thirsty = () => plantsAll().filter(k => Plant.water(k, db.logs, today()).left <= 0 && !didToday(k.id, 'water'));
// 모습: 물 준 지 얼마 안 됐으면 싱싱, 물 줄 날이 지날수록 시든다. 물 준 날에는 잎에 물방울.
function plantState(k, logs) {
  const w = Plant.water(k, logs || db.logs, today());
  return (w.left > Math.floor(w.n / 2) ? 's-fresh' : w.left > 0 ? 's-ok' : w.left > -3 ? 's-dry' : w.left > -7 ? 's-wilt' : 's-dead') + (w.last === today() ? ' today' : '');
}

/* ── 식물 그림: 종류마다 비슷한 모양. 100x100, 흙은 y=92 ── */
const f1 = n => Math.round(n * 10) / 10, rad = a => a * Math.PI / 180;
const st = (d, c = '#5b8a3f', w = 2.4) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
// 잎 하나: (x,y)에서 ang 방향. lf 묶음은 시들 때 처지는 단위(l은 왼쪽으로, r은 오른쪽으로 처진다)
function lf(x, y, len, w, ang, c, o = {}) {
  const s = o.side || (ang < 0 ? 'l' : 'r'), t = `translate(${f1(x)} ${f1(y)}) rotate(${ang})`;
  const body = `<path transform="${t}" d="M0 0C${f1(w * .62)} ${f1(-len * .2)} ${f1(w * .5)} ${f1(-len * .82)} 0 ${-len}C${f1(-w * .5)} ${f1(-len * .82)} ${f1(-w * .62)} ${f1(-len * .2)} 0 0z" fill="${c}"/>${o.rib === false ? '' : `<path transform="${t}" d="M0 -1V${f1(-len * .86)}" stroke="#fff" stroke-opacity=".3" stroke-width="1" fill="none"/>`}${o.x ? `<g transform="${t}">${o.x(len, w)}</g>` : ''}`;
  return o.g === false ? body : `<g class="lf ${s}" style="transform-origin:${f1(x)}px ${f1(y)}px">${body}</g>`;
}
const grp = (side, x, y, inner) => `<g class="lf ${side}" style="transform-origin:${f1(x)}px ${f1(y)}px">${inner}</g>`;
const tip = (a, h, x0 = 50, y0 = 92) => [f1(x0 + Math.sin(rad(a)) * h), f1(y0 - Math.cos(rad(a)) * h)];
const PAT = {
  stripe: (l, w) => [.25, .42, .58, .74].map(p => `<path d="M${f1(-w * .32)} ${f1(-l * p)}L${f1(w * .32)} ${f1(-l * (p + .05))}" stroke="#24452a" stroke-width="2" opacity=".55"/>`).join(''),
  spot: (l, w) => [[-.17, .32], [.15, .48], [-.12, .62], [.13, .22]].map(([x, p]) => `<ellipse cx="${f1(w * x)}" cy="${f1(-l * p)}" rx="${f1(w * .12)}" ry="${f1(l * .06)}" fill="#dcebbd" opacity=".85"/>`).join(''),
  vein: (l, w) => [.3, .5, .7].map(p => `<path d="M0 ${f1(-l * p)}L${f1(w * .4)} ${f1(-l * (p - .1))}M0 ${f1(-l * p)}L${f1(-w * .4)} ${f1(-l * (p - .1))}" stroke="#e8f2de" stroke-width="1.1"/>`).join(''),
  slit: (l, w) => [.3, .5, .7].map(p => `<path d="M${f1(w * .12)} ${f1(-l * p)}L${f1(w * .52)} ${f1(-l * (p - .07))}M${f1(-w * .12)} ${f1(-l * p)}L${f1(-w * .52)} ${f1(-l * (p - .07))}" stroke="#f1ead8" stroke-width="2.2" stroke-linecap="round"/>`).join(''),
};
const ART = {
  sprout: () => st('M50 92V64') + lf(50, 72, 22, 14, -55, '#7cbf68') + lf(50, 66, 26, 16, 48, '#4a8a45'),
  monstera: () => st('M50 92Q40 75 32 62') + st('M50 92Q52 70 54 48') + st('M50 92Q62 76 70 64') + lf(32, 62, 28, 30, -50, '#2f7d3a', { x: PAT.slit }) + lf(54, 48, 30, 32, 5, '#3a8a40', { x: PAT.slit, side: 'l' }) + lf(70, 64, 26, 28, 52, '#2f7d3a', { x: PAT.slit }),
  snake: o => [-2, -1, 0, 1, 2].map(i => {
    const x = 50 + i * 6, h = 54 - Math.abs(i) * 8, tx = 50 + i * 10, s = i < 0 ? 'l' : 'r';
    return grp(s, x, 92, o.cyl ? `<path d="M${x - 3} 92L${tx - 2.5} ${95 - h}Q${tx} ${92 - h} ${tx + 2.5} ${95 - h}L${x + 3} 92z" fill="#4f7f4a"/><path d="M${x} 90L${tx} ${96 - h}" stroke="#b5d39a" stroke-opacity=".5" stroke-width="1"/>`
      : `<path d="M${x - 4.5} 92Q${x - 5} ${92 - h * .5} ${tx} ${92 - h}Q${x + 5} ${92 - h * .5} ${x + 4.5} 92z" fill="#35633a" stroke="#cfc45a" stroke-width="1.4"/>${[.2, .4, .6].map(p => `<path d="M${f1(x + (tx - x) * p - 3)} ${f1(92 - h * p)}l5 -2" stroke="#8fb47a" stroke-width="1.5" opacity=".7"/>`).join('')}`);
  }).join(''),
  rubber: o => { let s = st('M50 92V30', '#6b5a3a', 3); [[82, -62], [72, 60], [62, -58], [52, 56], [42, -50], [34, 48]].forEach(([y, a]) => { s += lf(50, y, o.len || 18, o.w || 11, a, o.c, o.vein ? { x: PAT.vein } : {}); }); return s + lf(50, 30, (o.len || 18) * .8, (o.w || 11) * .8, 0, o.c, { side: 'l' }); },
  trail: o => { let s = st('M46 86Q28 74 20 96', '#5b8a3f', 2) + st('M54 86Q72 72 82 96', '#5b8a3f', 2) + st('M50 88Q48 76 40 68', '#5b8a3f', 2) + st('M50 88Q54 76 60 70', '#5b8a3f', 2); [[31, 80, -130], [23, 89, -150], [69, 78, 130], [79, 89, 150], [40, 68, -25], [60, 70, 25], [48, 80, -5]].forEach(([x, y, a]) => { s += lf(x, y, o.len || 12, o.w || 12, a, o.c); }); return s; },
  palm: o => [[22, 46], [32, 30], [50, 22], [68, 30], [78, 46], [38, 58], [62, 58]].map(([ex, ey]) => {
    const cx = (50 + ex) / 2, cy = Math.min(ey, 60) - 14; let f = `<path d="M50 90Q${cx} ${cy} ${ex} ${ey}" stroke="#6b8f3f" stroke-width="1.6" fill="none"/>`;
    for (let t = .35; t < 1; t += .09) { const x = f1((1 - t) ** 2 * 50 + 2 * (1 - t) * t * cx + t * t * ex), y = f1((1 - t) ** 2 * 90 + 2 * (1 - t) * t * cy + t * t * ey); f += `<path d="M${x} ${y}l-5 6M${x} ${y}l5 6" stroke="${o.c}" stroke-width="2.2" stroke-linecap="round"/>`; }
    return grp(ex < 50 ? 'l' : 'r', 50, 90, f);
  }).join(''),
  paddle: o => [[-34, 30], [-12, 38], [10, 40], [32, 32]].map(([a, h]) => { const [x, y] = tip(a, h); return grp(a < 0 ? 'l' : 'r', 50, 92, st(`M50 92L${x} ${y}`, '#6b8f3f', 2) + lf(x, y, 24, 13, a, o.c, { g: false })); }).join(''),
  succ: () => [[-75, 13], [75, 13], [-50, 16], [50, 16], [-25, 18], [25, 18], [0, 19], [-12, 12], [12, 12]].map(([a, l]) => lf(50, 90, l, 11, a, l < 14 ? '#a9cdbd' : '#8fb8a8', { rib: false })).join('') + '<circle cx="50" cy="76" r="2" fill="#c98a9a" opacity=".6"/>',
  cactus: () => grp('r', 50, 92, `<rect x="42" y="38" width="16" height="56" rx="8" fill="#4f8a4a"/><path d="M42 66h-6a5 5 0 0 1-5-5V52a4 4 0 0 1 8 0v6h3z" fill="#4f8a4a"/><path d="M58 58h5a4 4 0 0 0 4-4V46a4 4 0 0 0-8 0v6h-1z" fill="#4f8a4a"/><path d="M47 42V90M53 42V90" stroke="#3c7038" stroke-width="1"/>${[[44, 48], [56, 54], [44, 62], [56, 72], [44, 80], [35, 54], [63, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#f4f0d8"/>`).join('')}<circle cx="50" cy="38" r="3" fill="#e8798e"/>`),
  aloe: () => [-60, -38, -16, 6, 28, 50].map((a, i) => lf(50, 90, 30 + (i % 2) * 6, 9, a, '#6f9f6a', { rib: false, x: l => [.3, .5, .7].map(p => `<circle cx="2.6" cy="${f1(-l * p)}" r=".8" fill="#e8f0d0"/>`).join('') })).join(''),
  zz: () => [[-30, 46], [-10, 52], [12, 50], [32, 44]].map(([a, h]) => { const [x, y] = tip(a, h); let g = st(`M50 92L${x} ${y}`, '#4a6b2f', 2.2); for (let t = .35; t <= 1; t += .16) { const px = 50 + (x - 50) * t, py = 92 + (y - 92) * t; g += lf(px, py, 8, 6, a - 55, '#2e6b33', { g: false, rib: false }) + lf(px, py, 8, 6, a + 55, '#2e6b33', { g: false, rib: false }); } return grp(a < 0 ? 'l' : 'r', 50, 92, g); }).join(''),
  flower: o => (o.la || [-55, -25, 20, 50]).map(a => lf(50, 90, o.ll || 26, o.lw || 10, a, o.lc || '#3f7f3a')).join('') + grp('r', 50, 90, ({
    spathe: c => st('M50 90Q52 60 56 36', '#5b8a3f', 2) + `<path d="M56 36c-8-2-10-16 0-24 10 8 8 22 0 24z" fill="${c}" stroke="#d8d8c8" stroke-width=".6"/><path d="M56 34v-12" stroke="#e9c84a" stroke-width="3" stroke-linecap="round"/>`,
    cluster: c => st('M50 90Q50 66 50 44', '#5b8a3f', 2) + [[50, 38], [45, 42], [55, 42], [47, 34], [53, 34], [50, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`).join(''),
    ball: c => st('M50 90V52', '#5b8a3f', 2.4) + `<circle cx="50" cy="44" r="14" fill="${c}"/>` + [[44, 40], [54, 38], [50, 48], [58, 46], [42, 48], [48, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#fff" opacity=".35"/>`).join(''),
    spike: c => [-14, 0, 14].map(d => st(`M50 90L${50 + d} 38`, '#6b8f4a', 1.6) + [0, 1, 2, 3, 4].map(i => `<circle cx="${f1(50 + d * (1 - i * .04))}" cy="${40 + i * 4}" r="2.4" fill="${c}"/>`).join('')).join(''),
    orchid: c => st('M50 88Q56 50 76 40', '#6b8f3f', 1.8) + [[60, 52], [67, 45], [75, 41]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="5.5" fill="${c}"/><circle r="2" fill="#f4d35e"/></g>`).join(''),
  })[o.b](o.c)),
  needle: () => [-18, -8, 4, 16].map(a => { const [x, y] = tip(a, 44); let g = st(`M50 92L${x} ${y}`, '#6b6a3f', 1.6); for (let t = .25; t < 1; t += .08) { const px = f1(50 + (x - 50) * t), py = f1(92 + (y - 92) * t); g += `<path d="M${px} ${py}l-4 -3M${px} ${py}l4 -3" stroke="#56794f" stroke-width="1.6" stroke-linecap="round"/>`; } return grp(a < 0 ? 'l' : 'r', 50, 92, g); }).join(''),
  cone: () => grp('r', 50, 92, st('M50 92V80', '#7a5a3a', 3) + [[80, 20], [68, 17], [56, 13], [44, 9], [33, 6]].map(([y, w]) => `<path d="M${50 - w} ${y + 4}L50 ${y - 12}L${50 + w} ${y + 4}z" fill="#a9c94a"/>`).join('')),
  tree: o => { let s = st('M50 92V56', '#7a5a3a', 3.5) + st('M50 66L36 50', '#7a5a3a', 2.4) + st('M50 60L64 46', '#7a5a3a', 2.4) + st('M50 56V40', '#7a5a3a', 2.4); [[36, 50], [64, 46], [50, 40]].forEach(([x, y]) => [-80, -40, 0, 40, 80].forEach(a => { s += lf(x, y, o.len || 12, o.w || 6, a, o.c, { side: x < 50 ? 'l' : x > 50 ? 'r' : undefined }); })); return s; },
  corn: () => st('M50 92V50', '#8a7050', 4) + [-70, -45, -20, 5, 30, 55, 75].map(a => lf(50, 50, 26, 6, a, '#4f8a3a', { x: l => `<path d="M0 -2V${f1(-l * .85)}" stroke="#d8d06a" stroke-width="1.2" opacity=".8"/>` })).join(''),
  broad: o => [-48, -22, 4, 30, 54].map((a, i) => lf(50, 90, o.len || 30, o.w || 17, a, o.multi ? o.multi[i % o.multi.length] : o.c, { x: o.p && PAT[o.p] })).join(''),
  air: () => grp('r', 50, 88, [-70, -50, -30, -12, 8, 26, 46, 66].map(a => `<path d="M50 88Q${f1(50 + Math.sin(rad(a)) * 12)} ${f1(88 - Math.cos(rad(a)) * 20)} ${f1(50 + Math.sin(rad(a)) * 24)} ${f1(88 - Math.cos(rad(a)) * 22)}" stroke="#9fb8a6" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join('')),
  antler: () => '<ellipse cx="50" cy="88" rx="12" ry="6" fill="#b89a6a"/>' + [-40, -10, 25].map(a => { const [x, y] = tip(a, 28, 50, 88); return grp(a < 0 ? 'l' : 'r', 50, 88, `<path d="M50 88L${x} ${y}" stroke="#5f8f4a" stroke-width="7" stroke-linecap="round"/>${lf(x, y, 12, 7, a - 30, '#5f8f4a', { g: false, rib: false })}${lf(x, y, 12, 7, a + 30, '#5f8f4a', { g: false, rib: false })}`); }).join(''),
  bamboo: () => [-6, 0, 7].map((d, i) => { const h = [44, 58, 36][i], x = 50 + d; return grp(d < 0 ? 'l' : 'r', x, 92, `<rect x="${x - 2.5}" y="${92 - h}" width="5" height="${h}" rx="2" fill="#8fbf5a"/>${[.33, .66].map(p => `<path d="M${x - 3} ${f1(92 - h * p)}h6" stroke="#5f8f3a" stroke-width="1.4"/>`).join('')}${lf(x, 92 - h, 14, 5, -40, '#5f9f45', { g: false })}${lf(x, 92 - h, 14, 5, 35, '#5f9f45', { g: false })}`); }).join(''),
  round: o => [[-60, 20], [-35, 26], [-10, 30], [15, 28], [40, 24], [65, 18]].map(([a, h]) => { const [x, y] = tip(a, h, 50, 90); return grp(a < 0 ? 'l' : 'r', 50, 90, st(`M50 90L${x} ${y}`, '#6b8f3f', 1.3) + `<ellipse cx="${x}" cy="${y}" rx="${o.r}" ry="${f1(o.r * (o.oval || .9))}" fill="${o.c}"/>${o.v ? `<path d="M${f1(x - o.r * .7)} ${y}h${f1(o.r * 1.4)}M${x} ${f1(y - o.r * .7)}v${f1(o.r * 1.4)}" stroke="${o.v}" stroke-width=".9"/>` : ''}`); }).join(''),
};
const VIS = { monstera: ['monstera'], stuckyi: ['snake', { cyl: 1 }], sansevieria: ['snake'], rubber: ['rubber', { c: '#24452b' }], lyrata: ['rubber', { c: '#3f7a35', len: 22, w: 16 }], benghal: ['rubber', { c: '#3b6e3a', vein: 1 }], pothos: ['trail', { c: '#6aa646' }], philodendron: ['trail', { c: '#3f8a3c', len: 15, w: 13 }], schefflera: ['tree', { c: '#4f8f3f', len: 11, w: 5 }], zz: ['zz'], parlor: ['palm', { c: '#4f8f45' }], areca: ['palm', { c: '#7aa648' }], rhapis: ['palm', { c: '#3f7a3a' }], strelitzia: ['paddle', { c: '#3f7a3f' }], ravenala: ['paddle', { c: '#4f8a3f' }], calathea: ['broad', { c: '#6a9a58', p: 'stripe' }], spathiphyllum: ['flower', { b: 'spathe', c: '#fbfbf4' }], anthurium: ['flower', { b: 'spathe', c: '#d23a3a', lw: 14, ll: 22 }], fragrans: ['corn'], bamboo: ['bamboo'], ivy: ['trail', { c: '#3f6f3a', len: 9, w: 9 }], hoya: ['trail', { c: '#4b7d45', len: 11, w: 8 }], dieffenbachia: ['broad', { c: '#4f8a3f', p: 'spot' }], alocasia: ['broad', { c: '#1f4a2f', p: 'vein', w: 20 }], olive: ['tree', { c: '#8fa58a', len: 11, w: 3.5 }], goldcrest: ['cone'], rosemary: ['needle'], lavender: ['flower', { b: 'spike', c: '#8a6ac9', lc: '#8fa58a', lw: 4, ll: 22 }], basil: ['rubber', { c: '#6fbf4a', len: 12, w: 10 }], echeveria: ['succ'], cactus: ['cactus'], aloe: ['aloe'], tillandsia: ['air'], platycerium: ['antler'], aglaonema: ['broad', { c: '#4f8a4a', p: 'spot', len: 24, w: 12 }], peperomia: ['round', { c: '#3c6e3a', r: 6, oval: .75 }], pilea: ['round', { c: '#5fa045', r: 6.5 }], fittonia: ['round', { c: '#4f7f45', r: 5, v: '#f3c6d0', oval: .8 }], croton: ['broad', { multi: ['#c8462b', '#e3a12f', '#3f7a35'], len: 24, w: 11 }], geranium: ['flower', { b: 'cluster', c: '#e2453d', lw: 14, ll: 16 }], hydrangea: ['flower', { b: 'ball', c: '#7aa0d8', lw: 14, ll: 18 }], radermachera: ['tree', { c: '#4f9a3f', len: 9, w: 5 }], happytree: ['tree', { c: '#3f8a3a', len: 10, w: 6 }], pachira: ['tree', { c: '#3f7f38', len: 14, w: 5 }], coffee: ['rubber', { c: '#2e5d32', len: 15, w: 9 }], orchid: ['flower', { b: 'orchid', c: '#d27ab8', la: [-80, 80], lw: 14, ll: 20 }], begonia: ['flower', { b: 'cluster', c: '#f08aa0', lw: 16, ll: 14 }] };
const plantArt = k => { const [f, o] = VIS[k.plant] || ['sprout']; return ART[f](o || {}); };
const DEW = [[34, 52], [60, 40], [46, 64], [68, 60], [40, 36], [56, 74], [28, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="#e4f4ff" stroke="#86c0ea" stroke-width=".6"/><circle cx="${x - .6}" cy="${y - .6}" r=".55" fill="#fff"/>`).join('');
const TOOL = {}; TOOL.water = '<svg viewBox="0 0 44 32" aria-hidden="true"><path d="M30 13c6 0 8 4 8 9" stroke="#6aa1d1" stroke-width="3" fill="none"/><rect x="14" y="10" width="18" height="17" rx="3" fill="#7fb0d9"/><path d="M15 15L4 8" stroke="#6aa1d1" stroke-width="3.5" stroke-linecap="round"/><path d="M0 6.5l6-2 .5 5z" fill="#6aa1d1"/></svg>';
TOOL.feed = '<svg viewBox="0 0 24 40" aria-hidden="true"><rect x="6" y="8" width="12" height="18" rx="3" fill="#79b84f"/><rect x="9" y="2" width="6" height="7" rx="1.5" fill="#3f7f38"/><path d="M9 26h6l-3 12z" fill="#5f9f3f"/><rect x="8" y="13" width="8" height="6" rx="1" fill="#fff" opacity=".7"/></svg>';
TOOL.repot = '<svg viewBox="0 0 24 48" aria-hidden="true"><rect x="10.5" y="0" width="3" height="26" rx="1.5" fill="#a5764a"/><path d="M7 2h10" stroke="#a5764a" stroke-width="3" stroke-linecap="round"/><path d="M5 26h14v10c0 5-3 10-7 11-4-1-7-6-7-11z" fill="#9aa7b2"/></svg>';
// 위쪽: 하나를 고르는 대신 화단 전체
function gardenHead() {
  const n = plantsAll().length, t = thirsty().length;
  return `<button class="me" data-act="kids" aria-label="${esc(gName())}, 식물 관리"><span class="av pet">${icon('leaf')}</span><span><b><span class="nm">${esc(gName())}</span>${icon('down', 's')}</b><em>식물 ${n}개${t ? ` · 물 줄 식물 ${t}개` : ''}</em></span></button>`;
}
// 홈: 흙에 심은 식물들과 앞쪽 울타리. 누르면 그 식물을 골라 아래에 자세히 보여 준다.
function garden() {
  const t = thirsty(), cur = K().id;
  const cell = k => { const w = Plant.water(k, db.logs, today()), anim = waterAnim.includes(k.id), sp = Plant.nameOf(k); return `<button type="button" class="gp ${anim ? (careType === 'water' ? waterPrev[k.id] : plantState(k)) + ' wet act-' + careType : plantState(k)} ${k.id === cur ? 'on' : ''}" data-act="pot" data-id="${k.id}" aria-label="${esc(k.name)}${sp ? ', ' + esc(sp) : ''}, ${w.left > 0 ? '물 주기 ' + w.left + '일 남음' : '물 줄 날'}"><span class="plot"><svg class="art" viewBox="0 0 100 100" aria-hidden="true">${plantArt(k)}<g class="dewd">${DEW}</g><ellipse cx="50" cy="93.5" rx="14" ry="3.2" fill="#85593a"/></svg><span class="can t-${anim ? careType : 'water'}">${anim ? TOOL[careType] : ''}</span><span class="drops"><i></i><i></i><i></i><i></i></span></span><b>${esc(k.name)}</b>${sp && sp !== k.name ? `<em>${esc(sp)}</em>` : ''}<span class="chip ${w.left <= 0 ? 'hot' : ''}">${w.left > 0 ? 'D-' + w.left : w.left === 0 ? '오늘 물' : -w.left + '일 지남'}</span></button>`; };
  return `<section class="garden"><div class="row between"><button type="button" class="gtitle" data-act="gname" aria-label="화단 이름 바꾸기"><h2>${esc(gName())}</h2>${icon('memo', 's')}</button><div class="row">${t.length > 1 ? `<button class="btn" data-act="waterall">${icon('water', 's')}${t.length}개 모두 물 주기</button>` : ''}<button type="button" class="btn main" data-act="game">입장하기</button><button type="button" class="sq" data-act="addplant" aria-label="식물 더하기">${icon('plus')}</button></div></div><div class="gbed">${plantsAll().map(cell).join('')}</div></section>`;
}

// 홈: 물 줄 날과 관리 요약
// 화단 이름: 내가 정하고, 놀러 온 사람에게도 이 이름으로 보인다
const gName = () => db.gname || '우리 화단';
function gnameDlg() { openDlg(`<form data-form="none"><h2>화단 이름</h2><input name="gname" maxlength="16" placeholder="예: 몬몬이네 정원" autocomplete="off" value="${esc(db.gname || '')}"><p class="sub">놀러 온 사람에게도 이 이름으로 보여요. 비우면 '우리 화단'이에요.</p><button type="button" class="btn main" data-act="gnamesave">저장</button></form>`); }
async function gnameSave() { const v = (dlg.querySelector('[name=gname]').value || '').trim().slice(0, 16); if (await save(d => { if (v) d.gname = v; else delete d.gname; })) { dlg.close(); render(); toast('화단 이름을 바꿨어요'); } }
function plantCard(k) {
  const w = Plant.water(k, db.logs, today()), info = Plant.PLANTS[k.plant], sp = Plant.nameOf(k);
  const head = w.left > 0 ? `D-${w.left}` : w.left === 0 ? '오늘 물 줄 날' : `${-w.left}일 지남`;
  return `<details class="acc pacc ${w.left <= 0 ? 'hot' : ''}" data-key="p:${k.id}"><summary>${icon('water')}<b>${esc(k.name)}${sp && sp !== k.name ? ` <em>${esc(sp)}</em>` : ''}</b><span class="chip">${head}</span>${icon('down', 's')}</summary><div class="pbody"><p class="sub">${w.last ? `마지막 물 ${kd(w.last)}` : '아직 물 준 기록이 없어요'} · ${w.n}일마다</p>${info ? `<p>${esc(info.how)}</p><p class="sub">${info.light} · ${info.temp}</p><p class="sub">${esc(info.tip)}</p>` : ''}</div></details>`;
}

function plantTips() {
  const k = K(), info = Plant.PLANTS[k.plant], w = Plant.water(k, db.logs, today());
  const card = (topic, title, body) => `<article class="paper"><div class="row"><span class="chip">${esc(topic)}</span></div><h2>${esc(title)}</h2><p>${esc(body)}</p></article>`;
  return `<section class="stack"><h2>${esc(k.name)} 관리법</h2>${info ? card('물', `${info.name} 물 주기`, `${info.how} 지금 계절엔 ${w.n}일쯤마다 흙을 확인해 보세요.`) + card('햇빛', info.light, `알맞은 온도는 ${info.temp}예요.`) + card('팁', `${info.name} 키우기`, info.tip)
    : `<p class="notice">${k.sci ? esc(k.sci) + ': ' : ''}앱에 관리법 자료가 없는 식물이에요. 물 주기는 ${w.n}일마다로 잡았어요. 수첩 고치기에서 바꿀 수 있어요.</p>`}</section>
    <section class="stack"><h2>지금 계절 키우기 팁</h2>${Plant.tips(today()).map(t => card(t.topic, t.title, t.body)).join('')}<p class="sub">관리법은 참고용이에요. 날짜보다 흙과 잎 상태를 먼저 보세요.</p></section>`;
}
