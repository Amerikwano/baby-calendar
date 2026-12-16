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
  <label class="f">이름<input name="name" maxlength="20" placeholder="예: 거실 몬스테라" autocomplete="off" value="${esc(v.name || '')}"></label>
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
  e.plant.value = h.id || ''; e.sci.value = h.sci;
  if (!e.name.value.trim()) e.name.value = h.id ? Plant.PLANTS[h.id].name : (h.common || h.sci).slice(0, 20);
  toast(h.id ? `${Plant.PLANTS[h.id].name}(으)로 골랐어요` : '앱에 관리법이 없는 식물이에요. 물 주기를 직접 정해 주세요.');
}

async function savePlant(kind, id, v) {
  if (!isDate(v.birth) || v.birth > today()) { toast('들인 날을 확인해 주세요.'); return false; }
  const n = Number(v.every), info = Plant.PLANTS[v.plant];
  const p = { kind: 'plant', plant: info ? v.plant : '', sci: v.sci || '', name: (v.name || '').trim() || (info ? info.name : '내 식물'), birth: v.birth, born: true, sex: '', time: '', every: n > 0 && n <= 90 ? Math.round(n) : '' };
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

async function waterNow() {
  const k = K(), d = new Date();
  if (!await save(x => { x.logs.push({ id: uid(), kid: k.id, type: 'water', sub: '', date: today(), time: d.toTimeString().slice(0, 5), end: '', amount: '', memo: '', done: true }); })) return;
  render(); toast(`${k.name}에게 물을 줬어요. 다음은 ${kd(Plant.water(K(), db.logs, today()).due)}이에요`);
}

// 홈: 물 줄 날과 관리 요약
function plantCard(k) {
  const w = Plant.water(k, db.logs, today()), info = Plant.PLANTS[k.plant];
  const head = w.left > 0 ? `물 주기 D-${w.left}` : w.left === 0 ? '오늘 물 줄 날이에요' : `물 줄 날이 ${-w.left}일 지났어요`;
  return `<div class="notice ${w.left <= 0 ? 'hot' : ''}"><div class="row between"><span><b>${head}</b><br><span class="sub">${w.last ? `마지막 물 ${kd(w.last)}` : '아직 물 준 기록이 없어요'} · ${w.n}일마다</span></span><button class="btn main" data-act="water">${icon('water', 's')}물 줬어요</button></div>${info ? `<p class="sub">${esc(info.how)}</p><p class="sub">${info.light} · ${info.temp}</p>` : ''}<div class="row"><button class="btn" data-tab="tips">관리법·키우기 팁</button></div></div>`;
}

function plantTips() {
  const k = K(), info = Plant.PLANTS[k.plant], w = Plant.water(k, db.logs, today());
  const card = (topic, title, body) => `<article class="paper"><div class="row"><span class="chip">${esc(topic)}</span></div><h2>${esc(title)}</h2><p>${esc(body)}</p></article>`;
  return `<section class="stack"><h2>${esc(k.name)} 관리법</h2>${info ? card('물', `${info.name} 물 주기`, `${info.how} 지금 계절엔 ${w.n}일쯤마다 흙을 확인해 보세요.`) + card('햇빛', info.light, `알맞은 온도는 ${info.temp}예요.`) + card('팁', `${info.name} 키우기`, info.tip)
    : `<p class="notice">${k.sci ? esc(k.sci) + ': ' : ''}앱에 관리법 자료가 없는 식물이에요. 물 주기는 ${w.n}일마다로 잡았어요. 수첩 고치기에서 바꿀 수 있어요.</p>`}</section>
    <section class="stack"><h2>지금 계절 키우기 팁</h2>${Plant.tips(today()).map(t => card(t.topic, t.title, t.body)).join('')}<p class="sub">관리법은 참고용이에요. 날짜보다 흙과 잎 상태를 먼저 보세요.</p></section>`;
}
