/* 화단 게임: 내 캐릭터가 화단을 걸어 다니며 구경하고, 식물 옆에서 물·영양제·분갈이를 한다.
   꾸미기: 식물과 장식을 끌어서 옮기고 장식을 더하거나 뺀다. 자리는 식물(gpos)과 db.gdeco에 저장한다. */
'use strict';
let gm = null;
const GAP = 190, G0 = 150; // 처음 자리: 식물 사이 거리, 첫 식물 자리
const HERO = '<svg viewBox="0 0 60 86" aria-hidden="true"><g class="vf"><rect class="lg1" x="21" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/><rect class="lg2" x="31" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/><rect x="15" y="38" width="30" height="29" rx="11" fill="#6aa0d8"/><rect x="20" y="45" width="20" height="16" rx="4" fill="#4f86c0"/><path d="M22 45l-3-7M38 45l3-7" stroke="#4f86c0" stroke-width="3" stroke-linecap="round"/><rect class="arm" x="40" y="44" width="6" height="15" rx="3" fill="#ffd9c2"/><rect class="arm2" x="14" y="44" width="6" height="15" rx="3" fill="#ffd9c2"/><circle cx="30" cy="26" r="13.5" fill="#ffd9c2"/><circle cx="25" cy="25" r="1.8" fill="#4f3f3a"/><circle cx="35" cy="25" r="1.8" fill="#4f3f3a"/><path d="M27 31q3 2.5 6 0" stroke="#4f3f3a" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="21" cy="29.5" r="2.4" fill="#f4a7a0" opacity=".6"/><circle cx="39" cy="29.5" r="2.4" fill="#f4a7a0" opacity=".6"/><path d="M15 19Q30 3 45 19z" fill="#e8c46a"/><ellipse cx="30" cy="19" rx="21" ry="4.5" fill="#d9b04f"/><path d="M17 17.5h26" stroke="#c46f4a" stroke-width="2.4"/></g><g class="vb"><rect class="lg1" x="21" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/><rect class="lg2" x="31" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/><rect x="15" y="38" width="30" height="29" rx="11" fill="#4f86c0"/><path d="M20 39l10 9 10-9" stroke="#3f72aa" stroke-width="3" fill="none" stroke-linecap="round"/><rect class="arm" x="40" y="44" width="6" height="15" rx="3" fill="#ffd9c2"/><rect class="arm2" x="14" y="44" width="6" height="15" rx="3" fill="#ffd9c2"/><circle cx="30" cy="26" r="13.5" fill="#8a5a3c"/><path d="M19 32q11 6 22 0" stroke="#7a4d33" stroke-width="2" fill="none"/><path d="M15 19Q30 3 45 19z" fill="#e8c46a"/><ellipse cx="30" cy="19" rx="21" ry="4.5" fill="#d9b04f"/><path d="M17 17.5h26" stroke="#c46f4a" stroke-width="2.4"/></g><g class="vs"><rect class="lg1" x="25" y="62" width="8" height="19" rx="3.5" fill="#4a382b"/><rect class="lg2" x="27" y="62" width="8" height="19" rx="3.5" fill="#5b4636"/><rect x="18" y="38" width="24" height="29" rx="10" fill="#6aa0d8"/><rect x="28" y="45" width="12" height="16" rx="4" fill="#4f86c0"/><circle cx="30" cy="26" r="13.5" fill="#ffd9c2"/><path d="M18 22q2-8 9-9v14q-6 2-9-5z" fill="#8a5a3c"/><circle cx="37.5" cy="25" r="1.8" fill="#4f3f3a"/><path d="M43 26.5l2.4 1.6-2.4 1" fill="#ffd9c2"/><path d="M36 31q2.5 1.5 5-.5" stroke="#4f3f3a" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="38" cy="29.5" r="2.4" fill="#f4a7a0" opacity=".6"/><rect class="arm" x="27" y="44" width="6" height="15" rx="3" fill="#ffd9c2"/><path d="M15 19Q30 3 45 19z" fill="#e8c46a"/><ellipse cx="30" cy="19" rx="21" ry="4.5" fill="#d9b04f"/><path d="M17 17.5h26" stroke="#c46f4a" stroke-width="2.4"/></g></svg>'; // 앞·뒤·옆 모습: 걷는 방향에 따라 바뀐다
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
// 장식 더: 건물, 나무, 소품, 돌아다니는 동물
const RB = '#ddd5c8';
Object.assign(DECO, {
  house: ['집', 130, 120, '<rect x="92" y="14" width="10" height="26" fill="#8a5d3b"/><rect x="15" y="50" width="100" height="70" fill="#f7e8cc" stroke="#c9a576" stroke-width="2"/><path d="M5 54L65 8l60 46z" fill="#c46f4a"/><rect x="52" y="80" width="26" height="40" rx="3" fill="#8a5d3b"/><circle cx="73" cy="101" r="2" fill="#ffd976"/><rect x="24" y="66" width="20" height="18" fill="#bfe3f3" stroke="#fff" stroke-width="3"/><rect x="86" y="66" width="20" height="18" fill="#bfe3f3" stroke="#fff" stroke-width="3"/>'],
  shed: ['창고', 100, 90, '<rect x="8" y="34" width="84" height="56" fill="#c8553d"/><path d="M2 38L50 4l48 34z" fill="#8a3b2a"/><rect x="32" y="52" width="36" height="38" fill="#f7e8cc"/><path d="M32 52l36 38M68 52L32 90" stroke="#c8553d" stroke-width="4"/><rect x="40" y="18" width="20" height="12" fill="#f7e8cc"/>'],
  green: ['온실', 120, 86, '<rect x="6" y="36" width="108" height="50" fill="#d8eef5" stroke="#fff" stroke-width="3"/><path d="M6 38Q60-6 114 38z" fill="#e6f5fb" stroke="#fff" stroke-width="3"/><path d="M33 36v50M60 14v72M87 36v50" stroke="#fff" stroke-width="3"/><circle cx="22" cy="74" r="7" fill="#6aa646"/><circle cx="48" cy="72" r="8" fill="#5f9f45"/><circle cx="76" cy="74" r="7" fill="#ef6f86"/><circle cx="100" cy="72" r="8" fill="#6aa646"/>'],
  well: ['우물', 60, 70, '<rect x="11" y="14" width="4" height="32" fill="#8a5d3b"/><rect x="45" y="14" width="4" height="32" fill="#8a5d3b"/><rect x="8" y="44" width="44" height="26" rx="4" fill="#a9a59c"/><path d="M8 52h44M8 61h44M22 44v8M38 52v9M22 61v9" stroke="#8a867d" stroke-width="1.5"/><path d="M2 16L30 0l28 16z" fill="#c46f4a"/><path d="M30 16v16" stroke="#5b4636"/><rect x="25" y="32" width="10" height="9" rx="2" fill="#8a5d3b"/>'],
  dogh: ['개집', 70, 60, '<rect x="8" y="24" width="54" height="36" fill="#d9a66b"/><path d="M2 28L35 2l33 26z" fill="#6aa0d8"/><path d="M24 60V44a11 11 0 0 1 22 0v16z" fill="#5b4636"/>'],
  mail: ['우체통', 30, 56, '<rect x="13" y="20" width="4" height="36" fill="#8a5d3b"/><path d="M3 24V12a12 10 0 0 1 24 0v12z" fill="#e2453d"/><rect x="24" y="2" width="3" height="12" fill="#ffd25e"/>'],
  tree: ['나무', 80, 110, '<rect x="34" y="60" width="12" height="50" rx="4" fill="#8a5d3b"/><circle cx="40" cy="38" r="30" fill="#5f9f45"/><circle cx="20" cy="54" r="18" fill="#6aa646"/><circle cx="60" cy="54" r="18" fill="#4f8a3f"/>'],
  apple: ['사과나무', 80, 110, '<rect x="34" y="60" width="12" height="50" rx="4" fill="#8a5d3b"/><circle cx="40" cy="38" r="30" fill="#6aa646"/><circle cx="20" cy="54" r="18" fill="#5f9f45"/><circle cx="60" cy="54" r="18" fill="#6aa646"/>' + [[28, 28], [52, 24], [40, 46], [18, 56], [62, 58], [46, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#e2453d"/>`).join('')],
  sun: ['해바라기', 40, 80, '<path d="M20 80V30" stroke="#4f8a3f" stroke-width="3"/><ellipse cx="12" cy="56" rx="9" ry="4" fill="#6aa646" transform="rotate(-25 12 56)"/><ellipse cx="28" cy="48" rx="9" ry="4" fill="#6aa646" transform="rotate(25 28 48)"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<ellipse cx="20" cy="9" rx="4" ry="8" fill="#ffd25e" transform="rotate(${a} 20 20)"/>`).join('') + '<circle cx="20" cy="20" r="8" fill="#8a5d3b"/>'],
  stump: ['그루터기', 50, 30, '<path d="M6 30V12h38v18z" fill="#8a5d3b"/><ellipse cx="25" cy="12" rx="19" ry="6" fill="#d9a66b"/><ellipse cx="25" cy="12" rx="10" ry="3" fill="none" stroke="#b88f5c"/>'],
  pot: ['꽃화분', 40, 40, '<path d="M8 22h24l-4 18H12z" fill="#c46f4a"/><circle cx="20" cy="14" r="9" fill="#6aa646"/><circle cx="14" cy="10" r="4" fill="#ffd25e"/><circle cx="25" cy="9" r="4" fill="#ef6f86"/><circle cx="20" cy="17" r="3.5" fill="#b98ae6"/>'],
  arch: ['꽃아치', 90, 92, '<path d="M10 92V42a35 35 0 0 1 70 0v50" fill="none" stroke="#b07a4a" stroke-width="6"/>' + [[10, 52], [13, 30], [27, 12], [45, 7], [63, 12], [77, 30], [80, 52], [10, 72], [80, 72]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" fill="#6aa646"/><circle cx="${x + 2}" cy="${y - 2}" r="3.5" fill="${['#ef6f86', '#ffd25e', '#fff'][i % 3]}"/>`).join('')],
  crow: ['허수아비', 50, 80, '<rect x="23" y="20" width="4" height="60" fill="#8a5d3b"/><rect x="4" y="30" width="42" height="4" fill="#8a5d3b"/><path d="M12 30h26l-3 24H15z" fill="#e2453d"/><circle cx="25" cy="18" r="9" fill="#f2d79a"/><path d="M14 12h22l-4-10H18z" fill="#8a5d3b"/><rect x="8" y="11" width="34" height="3" fill="#6b4a33"/><circle cx="22" cy="18" r="1.3" fill="#4f3f3a"/><circle cx="28" cy="18" r="1.3" fill="#4f3f3a"/>'],
  cart: ['수레', 70, 44, '<path d="M6 10h48l-6 20H12z" fill="#b07a4a"/><circle cx="20" cy="8" r="6" fill="#ef6f86"/><circle cx="32" cy="7" r="6" fill="#ffd25e"/><circle cx="43" cy="8" r="5" fill="#6aa646"/><path d="M54 12l14-6" stroke="#8a5d3b" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="34" r="9" fill="#4f4a45"/><circle cx="44" cy="34" r="3" fill="#a9a59c"/>'],
  hay: ['건초', 56, 36, '<rect x="2" y="6" width="52" height="30" rx="6" fill="#e8c46a"/><path d="M2 16h52M2 26h52" stroke="#c9a14a" stroke-width="2"/><path d="M8 6l-3-5M20 6l1-5M40 6l3-5" stroke="#e8c46a" stroke-width="2"/>'],
  hive: ['벌통', 40, 50, '<rect x="18" y="34" width="4" height="16" fill="#8a5d3b"/><ellipse cx="20" cy="22" rx="16" ry="14" fill="#f2c94c"/><path d="M6 16h28M4 24h32M7 31h26" stroke="#d9a63a" stroke-width="2"/><circle cx="20" cy="30" r="2.5" fill="#5b4636"/>'],
  cat: ['고양이', 44, 34, '<path d="M6 20q-6-14 4-16" stroke="#f0a35e" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="20" cy="24" rx="14" ry="8" fill="#f0a35e"/><rect x="10" y="27" width="4" height="7" rx="2" fill="#f0a35e"/><rect x="26" y="27" width="4" height="7" rx="2" fill="#f0a35e"/><circle cx="34" cy="14" r="9" fill="#f0a35e"/><path d="M27 8l2-8 5 6zM36 6l5-6 1 8z" fill="#f0a35e"/><circle cx="37" cy="13" r="1.4" fill="#4f3f3a"/><circle cx="31" cy="13" r="1.4" fill="#4f3f3a"/><path d="M33 17l1 1 1-1" stroke="#4f3f3a" stroke-width="1" fill="none"/>'],
  dog: ['강아지', 48, 38, '<path d="M6 18l-4-8" stroke="#c99a6b" stroke-width="4" stroke-linecap="round"/><ellipse cx="20" cy="24" rx="15" ry="9" fill="#e8c9a0"/><rect x="9" y="28" width="5" height="10" rx="2" fill="#e8c9a0"/><rect x="26" y="28" width="5" height="10" rx="2" fill="#e8c9a0"/><circle cx="36" cy="14" r="10" fill="#e8c9a0"/><ellipse cx="29" cy="14" rx="4" ry="8" fill="#a87a4f"/><ellipse cx="44" cy="17" rx="3" ry="2.5" fill="#4f3f3a"/><circle cx="38" cy="11" r="1.5" fill="#4f3f3a"/>'],
  bunny: ['토끼', 36, 40, `<g stroke="${RB}" stroke-width=".8"><ellipse cx="16" cy="30" rx="12" ry="9" fill="#fff"/><circle cx="4" cy="28" r="4" fill="#fff"/><ellipse cx="24" cy="9" rx="3" ry="9" fill="#fff"/><ellipse cx="30" cy="9" rx="3" ry="9" fill="#fff"/><circle cx="27" cy="22" r="7" fill="#fff"/></g><ellipse cx="30" cy="9" rx="1.3" ry="6" fill="#f7b6c6"/><circle cx="30" cy="21" r="1.3" fill="#4f3f3a"/><circle cx="33.5" cy="24" r="1" fill="#f08ca0"/>`],
  chick: ['병아리', 24, 24, '<circle cx="12" cy="13" r="9" fill="#ffd94a"/><circle cx="16" cy="9" r="1.3" fill="#4f3f3a"/><path d="M20 11l4 1.5-4 1.5z" fill="#f08a3c"/><path d="M10 24v-3M14 24v-3" stroke="#f08a3c" stroke-width="1.5"/>'],
  hen: ['닭', 44, 44, `<g stroke="${RB}"><path d="M4 20q-2-12 8-8" fill="#fff"/><ellipse cx="20" cy="26" rx="15" ry="11" fill="#fff"/><circle cx="32" cy="14" r="7" fill="#fff"/></g><path d="M28 7q2-5 4-1 2-4 4 1z" fill="#e2453d"/><path d="M39 14l5 2-5 2z" fill="#f2b33d"/><path d="M36 18q1 4-2 4" fill="#e2453d"/><circle cx="34" cy="13" r="1.3" fill="#4f3f3a"/><path d="M16 37v7M24 37v7" stroke="#f2b33d" stroke-width="2"/>`],
  duck: ['오리', 44, 36, `<ellipse cx="18" cy="24" rx="16" ry="10" fill="#fff" stroke="${RB}"/><circle cx="32" cy="12" r="7" fill="#3f8f5a"/><path d="M38 12l6 2-6 2z" fill="#f2b33d"/><circle cx="34" cy="10" r="1.2" fill="#fff"/><path d="M14 34v2M22 34v2" stroke="#f2b33d" stroke-width="2"/>`],
  hog: ['고슴도치', 40, 26, '<path d="M6 12l-4-2M10 7l-3-4M16 4l-1-4M23 4l1-4M29 6l3-3" stroke="#5b4636" stroke-width="2"/><path d="M4 22Q4 4 22 4q12 0 14 12z" fill="#7a5a43"/><path d="M28 14q8 0 10 6l-8 3z" fill="#e8c9a0"/><circle cx="37" cy="20" r="1.6" fill="#4f3f3a"/><circle cx="31" cy="17" r="1.2" fill="#4f3f3a"/><path d="M8 22v4M24 22v4" stroke="#5b4636" stroke-width="2.5"/>'],
});
const ANIMALS = ['cat', 'dog', 'bunny', 'chick', 'hen', 'duck', 'hog'];
// 꾸미기 고르기 칸: 종류별로 나눈다
const PCAT = [['자연', ['tulip', 'sun', 'pot', 'bush', 'tree', 'apple', 'grass', 'mush', 'stone', 'stump']], ['길·울타리', ['path', 'dirt', 'fence', 'hedge', 'arch', 'pond']], ['건물', ['house', 'shed', 'green', 'well', 'dogh', 'bird', 'mail']], ['소품', ['bench', 'lamp', 'mill', 'gnome', 'sign', 'crow', 'cart', 'hay', 'hive']], ['동물', ANIMALS]];
// 동물: 놓은 자리 둘레를 천천히 돌아다니다 쉬다 한다(자리는 그대로, 보이는 것만 움직인다)
function gameAnimals(dt) {
  if (!gm.anim) gm.anim = gm.deco.filter(d => ANIMALS.includes(d.t)).map(d => ({ d, el: gm.el.querySelector(`[data-did="${d.id}"]`), ox: 0, oy: 0, tx: 0, ty: 0, wait: Math.random() * 2, f: 1 }));
  gm.anim.forEach(a => {
    if (!a.el) return;
    const dx = a.tx - a.ox, dy = a.ty - a.oy, dist = Math.hypot(dx, dy); let moving = false;
    if (a.wait > 0) a.wait -= dt;
    else if (dist < 2 && a.go) { a.go = false; a.wait = 1 + Math.random() * 3; } // 다 왔으면 잠깐 쉰다
    else if (dist < 2) { a.go = true; const r = 150, ang = Math.random() * Math.PI * 2; a.tx = Math.cos(ang) * r * Math.random(); a.ty = Math.sin(ang) * r * .5 * Math.random(); a.tx = Math.max(30 - a.d.x, Math.min(gm.W - 30 - a.d.x, a.tx)); a.ty = Math.max(-20 - a.d.y, Math.min(maxY() - a.d.y, a.ty)); }
    else { const top = a.d.t === 'hog' || a.d.t === 'duck' ? 22 : a.d.t === 'chick' ? 30 : 40; a.v = (a.v || 0) + (Math.min(top, dist * 1.6) - (a.v || 0)) * (1 - Math.exp(-dt * 4)); const st = Math.min(a.v * dt, dist); a.ox += dx / dist * st; a.oy += dy / dist * st; if (Math.abs(dx) > 3) a.f = Math.sign(dx); a.ph = (a.ph || 0) + st / (a.d.t === 'chick' ? 5 : 8); moving = true; }
    if (!moving) a.v = 0;
    const hop = moving ? -Math.abs(Math.sin(a.ph)) * (a.d.t === 'bunny' ? 6 : 3) * Math.min(1, a.v / 20) : 0;
    a.el.style.transform = `translate(${a.ox.toFixed(1)}px,${a.oy.toFixed(1)}px)`; a.el.style.zIndex = zOf(a.d.y + a.oy); a.el.style.setProperty('--hop', hop.toFixed(1) + 'px');
    a.el.classList.toggle('aleft', a.f < 0);
  });
}
const GY = { plant: [-45], deco: [-60] };
const maxY = () => gm.H - GT - 40;
const posOf = id => gm.pos[id];
const gk = id => gm.kids.find(k => k.id === id) || kidOf(id);
const zOf = y => 10 + Math.round(y + 80);
const FLAT = ['path', 'dirt', 'pond', 'grass']; // 바닥에 까는 것: 늘 맨 아래
const gcell = k => { const p = posOf(k.id); return `<div class="gp ${plantState(k, gm.logs)}" data-gid="${k.id}" style="left:${p.x - 80}px;top:${GT + p.y - 168}px;z-index:${zOf(p.y)}"><span class="plot"><svg class="art" viewBox="0 0 100 100" aria-hidden="true">${plantArt(k)}<g class="dewd">${DEW}</g><ellipse cx="50" cy="93.5" rx="14" ry="3.2" fill="#85593a"/></svg><span class="can"></span><span class="drops"><i></i><i></i><i></i><i></i></span></span><b>${esc(k.name)}</b></div>`; };
const dcell = d => { const [n, w, h, svg] = DECO[d.t]; return `<div class="gdeco${ANIMALS.includes(d.t) ? ' ani' : ''}" data-did="${d.id}" style="left:${d.x - w / 2}px;top:${GT + d.y - h}px;width:${w}px;z-index:${FLAT.includes(d.t) ? 1 : zOf(d.y)}" aria-label="${n}"><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${svg}</svg><button type="button" class="gdel" data-g="del" data-id="${d.id}" aria-label="${n} 빼기">×</button></div>`; };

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
    <div class="gworld" style="width:${gm.W}px;height:${gm.H}px"><div class="gfence"></div><div class="gground"></div>${ps.map(gcell).join('')}${gm.deco.map(dcell).join('')}<i class="bfly b1"></i><i class="bfly b2"></i><div class="ghero"><i class="gshad"></i>${HERO}</div></div>
    <div class="ghud"><button type="button" class="gbtn" data-g="exit" aria-label="화단에서 나가기">${icon('left')}</button><span><b>${gm.view ? esc(gm.view.name || '놀러 온 화단') : gm.edit ? '화단 꾸미기' : esc(gName())}</b><em id="gsub"></em></span>${gm.view ? '' : `<button type="button" class="btn ${gm.edit ? 'main' : ''} gedit" data-g="edit">${gm.edit ? '완료' : '꾸미기'}</button>`}</div>
    <div class="gjoy" hidden><i></i></div>
    <div class="gpanel ${gm.edit ? 'wide' : ''}" id="gpanel" aria-live="polite"></div>${gm.edit ? '<div class="gmini" aria-hidden="true"></div>' : ''}`;
  gm.near = undefined; gm.anim = null; gm.cam = false; gameSub(); if (gm.edit) gamePalette(); gm.t = performance.now();
}
const gamePalette = () => { $('#gpanel').hidden = false; $('#gpanel').innerHTML = `<div class="gsize"><span>맵 크기 <em id="gsz"></em></span><button type="button" data-g="size" data-d="-1">줄이기</button><button type="button" data-g="size" data-d="1">넓히기</button></div><div class="gtabs">${PCAT.map(([n], i) => `<button type="button" data-g="pcat" data-i="${i}" aria-pressed="${(gm.pc || 0) === i}">${n}</button>`).join('')}</div><div class="gpal">${PCAT[gm.pc || 0][1].map(t => [t, DECO[t]]).map(([t, [n, w, h, svg]]) => `<button type="button" data-g="add" data-t="${t}" aria-label="${n} 놓기"><svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${svg}</svg><span>${n}</span></button>`).join('')}</div>`; };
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
    if (g === 'pcat') { gm.pc = Number(b.dataset.i); return gamePalette(); }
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
    const ease = 1 - Math.exp(-dt * 9); gm.vx = (gm.vx || 0) + (vx * 180 - (gm.vx || 0)) * ease; gm.vy = (gm.vy || 0) + (vy * 130 - (gm.vy || 0)) * ease;
    if (!vx && !vy && Math.hypot(gm.vx, gm.vy) < 4) gm.vx = gm.vy = 0;
    const nx = Math.max(30, Math.min(gm.W - 30, gm.x + gm.vx * dt)), ny = Math.max(-20, Math.min(my, gm.y + gm.vy * dt));
    const sp = Math.hypot(nx - gm.x, ny - gm.y) / Math.max(dt, .001), r = Math.min(1, sp / 170); gm.x = nx; gm.y = ny;
    if (r > .12) { // 바라보는 쪽: 자주 바뀌어 떨리지 않게 조금 여유를 둔다
      const ax = Math.abs(gm.vx), ay = Math.abs(gm.vy) * 1.38, side = gm.face === 's' ? ay < ax * 1.5 : ax > ay * 1.1;
      const f = side ? 's' : gm.vy > 0 ? 'f' : 'b'; if (Math.abs(gm.vx) > 20) gm.dir = Math.sign(gm.vx);
      if (f !== gm.face) { gm.face = f; h.classList.remove('turn'); void h.offsetWidth; h.classList.add('turn'); }
    }
    gameStep(h, sp * dt, r);
    h.style.left = (gm.x - 33) + 'px'; h.style.top = `${GT + gm.y - 94}px`; h.style.zIndex = zOf(gm.y);
    h.classList.toggle('flip', gm.dir < 0 && gm.face === 's'); h.dataset.face = gm.face || 'f'; h.classList.toggle('carry', Boolean(gm.carry));
    if (gm.carry) { gm.pos[gm.carry] = { x: Math.round(gm.x + gm.dir * 46), y: Math.round(gm.y + 2) }; placePlant(gm.carry, true); }
    const tcx = Math.max(0, Math.min(gm.W - innerWidth, gm.x - innerWidth / 2)), tcy = Math.max(0, Math.min(gm.H - innerHeight, GT + gm.y - innerHeight * .45)), ce = gm.cam ? 1 - Math.exp(-dt * 5) : 1; // 화면은 살짝 늦게 따라온다
    gm.cx += (tcx - gm.cx) * ce; gm.cy += (tcy - gm.cy) * ce; gm.cam = true;
    let near = null, best = 1; gm.ids.forEach(id => { if (id === gm.carry) return; const p = gm.pos[id], d = Math.hypot((p.x - gm.x) / 85, (p.y - gm.y) / 60); if (d < best) { best = d; near = id; } });
    if (gm.carry) near = gm.carry;
    if (gm.view) near = null;
    if (near !== gm.near) { gm.near = near; gm.el.querySelectorAll('.gp').forEach(c => c.classList.toggle('near', c.dataset.gid === near)); gamePanel(); }
  } else { h.style.left = (gm.x - 33) + 'px'; h.style.top = `${GT + gm.y - 94}px`; }
  world.style.transform = `translate(${-gm.cx}px,${-gm.cy}px)`;
  if (gm.edit) gameMini(); else gameAnimals(dt);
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
// 걸음: 걸은 거리만큼 다리·팔이 흔들리고 몸이 오르내린다. 빨리 걸을수록 크게. 서 있으면 숨쉬듯 살짝.
function gameStep(h, dist, r) {
  gm.ph = (gm.ph || 0) + dist / 21; const sn = Math.sin(gm.ph), side = gm.face === 's', set = (k, v) => h.style.setProperty(k, v);
  const bob = r > .05 ? -Math.abs(Math.cos(gm.ph)) * 3.2 * r : Math.sin(performance.now() / 650) * .7;
  set('--bob', bob.toFixed(2) + 'px'); set('--lean', (side ? 5 * r : 0).toFixed(2) + 'deg');
  set('--l1', (side ? sn * 32 * r : 0).toFixed(1) + 'deg'); set('--l2', (side ? -sn * 32 * r : 0).toFixed(1) + 'deg');
  set('--u1', (side ? 0 : -Math.max(0, sn) * 4.5 * r).toFixed(2) + 'px'); set('--u2', (side ? 0 : -Math.max(0, -sn) * 4.5 * r).toFixed(2) + 'px');
  set('--a1', (-sn * (side ? 38 : 16) * r).toFixed(1) + 'deg'); set('--a2', (sn * 16 * r).toFixed(1) + 'deg');
  const step = Math.floor(gm.ph / Math.PI); // 발이 땅에 닿을 때마다 흙먼지
  if (r > .55 && step !== gm.step) { const w = gm.el.querySelector('.gworld'), d = document.createElement('i'); d.className = 'gdust'; d.style.left = (gm.x - 6 - gm.dir * 8) + 'px'; d.style.top = (GT + gm.y - 10) + 'px'; d.style.zIndex = zOf(gm.y) - 1; w.append(d); setTimeout(() => d.remove(), 650); }
  gm.step = step;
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
