/* 식물 수첩: 많이 키우는 실내식물의 관리법, 물 주기 계산, 계절 팁. 화면과 무관한 순수 함수와 자료만 둔다.
   물 주기 날짜는 시작점이다. 화분 크기, 흙, 햇빛에 따라 달라서 "흙 윗부분이 말랐는지"를 먼저 보게 안내한다. 2026-12-16 정리. */
(function (root) {
  'use strict';
  const is = k => Boolean(k && k.kind === 'plant');
  const LOGS = ['water', 'feed', 'repot', 'memo'];
  // id: [이름, 학명(PlantNet 결과와 맞춰 볼 이름, 종 → 속 순서), 물 주기 일수 [봄~가을, 겨울], 햇빛, 온도, 물 주는 법, 한 줄 팁]
  const L = { bright: '밝은 간접광', sun: '햇빛 잘 드는 창가', shade: '반그늘도 괜찮아요', any: '어두운 곳도 잘 버텨요' };
  const R = (name, sci, water, light, temp, how, tip) => ({ name, sci, water, light: L[light] || light, temp, how, tip });
  const SOIL = '흙 윗부분 2~3cm가 마르면 화분 밑으로 물이 나올 만큼 흠뻑 줘요.';
  const DRY = '흙이 완전히 마르고 며칠 더 지나서 줘요. 과습에 약해요.';
  const WET = '흙이 마르지 않게 촉촉하게 유지해요.';
  const PLANTS = {
    monstera: R('몬스테라', ['Monstera deliciosa', 'Monstera'], [7, 14], 'bright', '18~27℃', SOIL, '잎이 갈라지려면 밝은 빛이 필요해요. 공기뿌리는 자르지 말고 흙 쪽으로 유도해요.'),
    stuckyi: R('스투키', ['Dracaena angolensis', 'Sansevieria cylindrica', 'Sansevieria stuckyi'], [30, 45], 'any', '15~30℃', DRY, '물을 너무 자주 주면 밑동부터 물러요. 한 달에 한 번이면 충분해요.'),
    sansevieria: R('산세베리아', ['Dracaena trifasciata', 'Sansevieria trifasciata', 'Sansevieria'], [21, 35], 'any', '15~30℃', DRY, '겨울에는 거의 물을 주지 않아도 돼요. 10℃ 아래로 내려가지 않게 해요.'),
    rubber: R('고무나무', ['Ficus elastica'], [10, 14], 'bright', '16~28℃', SOIL, '잎에 먼지가 쌓이면 젖은 천으로 닦아 주세요. 빛이 부족하면 잎이 떨어져요.'),
    lyrata: R('떡갈잎고무나무', ['Ficus lyrata'], [7, 14], 'bright', '16~28℃', SOIL, '자리를 자주 옮기면 잎을 떨궈요. 밝은 곳 한 자리에 두세요.'),
    benghal: R('벵갈고무나무', ['Ficus benghalensis'], [10, 14], 'bright', '16~28℃', SOIL, '키우기 쉬운 편이에요. 겨울엔 물을 줄이고 찬바람을 피하세요.'),
    pothos: R('스킨답서스', ['Epipremnum aureum', 'Epipremnum'], [7, 12], 'shade', '15~28℃', SOIL, '잎이 처지면 물이 부족하다는 신호예요. 줄기를 잘라 물에 꽂으면 뿌리가 나요.'),
    philodendron: R('필로덴드론', ['Philodendron'], [7, 12], 'bright', '16~28℃', SOIL, '습도를 좋아해요. 잎에 가끔 분무해 주세요.'),
    schefflera: R('홍콩야자', ['Heptapleurum arboricola', 'Schefflera arboricola', 'Schefflera'], [7, 14], 'bright', '15~28℃', SOIL, '웃자라면 가지를 잘라 모양을 잡아요. 공기 정화 식물로 알려져 있어요.'),
    zz: R('금전수', ['Zamioculcas zamiifolia'], [21, 30], 'any', '15~28℃', DRY, '뿌리에 물을 저장해요. 잎이 노래지면 물을 너무 많이 준 거예요.'),
    parlor: R('테이블야자', ['Chamaedorea elegans', 'Chamaedorea'], [5, 10], 'shade', '16~27℃', WET, '잎 끝이 마르면 습도가 낮은 거예요. 가습기 근처가 좋아요.'),
    areca: R('아레카야자', ['Dypsis lutescens'], [5, 10], 'bright', '16~27℃', WET, '물을 좋아하지만 받침에 고인 물은 버려 주세요.'),
    rhapis: R('관음죽', ['Rhapis excelsa', 'Rhapis'], [7, 12], 'shade', '10~28℃', SOIL, '추위에 강한 편이에요. 직사광선은 잎을 태워요.'),
    strelitzia: R('극락조화', ['Strelitzia nicolai', 'Strelitzia reginae', 'Strelitzia'], [7, 14], 'sun', '18~28℃', SOIL, '잎이 찢어지는 건 자연스러운 모습이에요. 밝을수록 잘 자라요.'),
    calathea: R('칼라데아', ['Goeppertia', 'Calathea'], [5, 8], 'shade', '18~27℃', WET, '수돗물은 하루 받아 두었다 주세요. 습도가 낮으면 잎이 말려요.'),
    spathiphyllum: R('스파티필름', ['Spathiphyllum'], [5, 8], 'shade', '16~27℃', WET, '물이 부족하면 잎이 축 처졌다가 물을 주면 금방 일어나요.'),
    anthurium: R('안스리움', ['Anthurium andraeanum', 'Anthurium'], [7, 10], 'bright', '18~28℃', SOIL, '밝은 곳에서 꽃(불염포)이 오래가요. 잎에 분무해 주세요.'),
    fragrans: R('행운목', ['Dracaena fragrans'], [10, 14], 'shade', '15~28℃', SOIL, '잎 끝이 갈색이면 물이 모자라거나 공기가 건조한 거예요.'),
    bamboo: R('개운죽', ['Dracaena sanderiana'], [7, 7], 'shade', '15~28℃', '물에 키운다면 일주일에 한 번 물을 갈아 주세요.', '물 높이는 줄기 아랫부분만 잠기게 해요.'),
    ivy: R('아이비', ['Hedera helix', 'Hedera'], [5, 10], 'shade', '10~25℃', SOIL, '통풍이 안 되면 응애가 생겨요. 잎 뒷면을 가끔 확인하세요.'),
    hoya: R('호야', ['Hoya carnosa', 'Hoya'], [14, 21], 'bright', '15~28℃', DRY, '잎이 두꺼워 물을 저장해요. 꽃대는 자르지 마세요. 다음 꽃이 같은 자리에서 펴요.'),
    dieffenbachia: R('디펜바키아', ['Dieffenbachia'], [7, 12], 'shade', '16~28℃', SOIL, '즙에 독성이 있어요. 아이와 반려동물이 씹지 않게 해요.'),
    alocasia: R('알로카시아', ['Alocasia'], [7, 12], 'bright', '18~28℃', SOIL, '추위에 약해요. 겨울엔 15℃ 이상인 곳에 두세요.'),
    olive: R('올리브나무', ['Olea europaea'], [7, 14], 'sun', '5~30℃', SOIL, '햇빛을 아주 좋아해요. 해가 잘 드는 창가에 두세요.'),
    goldcrest: R('율마', ['Cupressus macrocarpa'], [3, 5], 'sun', '5~25℃', WET, '물이 마르면 잎이 금방 갈색이 돼요. 햇빛과 바람이 필요해요.'),
    rosemary: R('로즈마리', ['Salvia rosmarinus', 'Rosmarinus officinalis'], [5, 10], 'sun', '5~28℃', SOIL, '통풍이 중요해요. 잎을 따서 요리에 쓸 수 있어요.'),
    lavender: R('라벤더', ['Lavandula angustifolia', 'Lavandula'], [7, 14], 'sun', '5~28℃', DRY, '습한 걸 싫어해요. 햇빛과 바람이 잘 드는 곳에 두세요.'),
    basil: R('바질', ['Ocimum basilicum'], [2, 4], 'sun', '18~30℃', WET, '꽃대가 올라오면 잘라 주세요. 잎을 더 오래 딸 수 있어요.'),
    echeveria: R('다육식물', ['Echeveria', 'Crassula', 'Graptopetalum', 'Sedum', 'Haworthia', 'Kalanchoe'], [14, 30], 'sun', '10~28℃', DRY, '잎이 쭈글해지면 물 줄 때예요. 장마철과 겨울엔 물을 줄여요.'),
    cactus: R('선인장', ['Opuntia', 'Mammillaria', 'Echinopsis', 'Gymnocalycium', 'Cereus', 'Schlumbergera', 'Cactaceae'], [21, 45], 'sun', '10~30℃', DRY, '겨울엔 거의 물을 주지 않아요. 해가 잘 드는 곳이 좋아요.'),
    aloe: R('알로에', ['Aloe vera', 'Aloe'], [14, 30], 'sun', '10~28℃', DRY, '잎이 얇아지면 물이 부족한 거예요. 물은 흙에만 주세요.'),
    tillandsia: R('틸란드시아', ['Tillandsia'], [3, 7], 'bright', '15~28℃', '흙 없이 키워요. 물에 30분 담갔다가 거꾸로 말려 주세요.', '물을 준 뒤 잎 사이에 물이 고이지 않게 털어 주세요.'),
    platycerium: R('박쥐란', ['Platycerium'], [7, 12], 'bright', '15~27℃', '뿌리 쪽 이끼가 마르면 물에 잠깐 담가 주세요.', '갈색 방패 잎은 정상이에요. 떼지 마세요.'),
    aglaonema: R('아글라오네마', ['Aglaonema'], [7, 12], 'any', '18~28℃', SOIL, '어두운 곳도 잘 버텨요. 무늬가 진할수록 빛이 더 필요해요.'),
    peperomia: R('페페로미아', ['Peperomia'], [10, 14], 'bright', '16~27℃', DRY, '잎이 도톰해 물을 저장해요. 작은 화분에 두기 좋아요.'),
    pilea: R('필레아', ['Pilea peperomioides', 'Pilea'], [7, 12], 'bright', '15~27℃', SOIL, '빛 쪽으로 기울어요. 일주일에 한 번 화분을 돌려 주세요.'),
    fittonia: R('피토니아', ['Fittonia'], [4, 7], 'shade', '18~27℃', WET, '물이 마르면 축 처져요. 습도가 높은 곳을 좋아해요.'),
    croton: R('크로톤', ['Codiaeum variegatum'], [5, 10], 'sun', '18~28℃', SOIL, '햇빛이 많을수록 잎 색이 선명해져요.'),
    geranium: R('제라늄', ['Pelargonium'], [5, 10], 'sun', '10~25℃', SOIL, '시든 꽃은 바로 따 주면 꽃이 계속 피어요.'),
    hydrangea: R('수국', ['Hydrangea macrophylla', 'Hydrangea'], [2, 7], 'bright', '10~25℃', WET, '물을 아주 좋아해요. 여름엔 매일 확인하세요.'),
    radermachera: R('녹보수', ['Radermachera sinica'], [7, 12], 'bright', '15~28℃', SOIL, '흙이 너무 마르면 잎을 떨궈요.'),
    happytree: R('해피트리', ['Heteropanax fragrans'], [7, 12], 'bright', '15~28℃', SOIL, '잎이 무성해서 통풍이 중요해요.'),
    ravenala: R('여인초', ['Ravenala madagascariensis'], [7, 12], 'sun', '18~28℃', SOIL, '잎이 크고 수분이 많이 날아가요. 여름엔 물을 자주 확인하세요.'),
    pachira: R('파키라', ['Pachira aquatica', 'Pachira glabra', 'Pachira'], [10, 14], 'bright', '15~28℃', DRY, '굵은 밑동에 물을 저장해요. 과습하면 밑동이 물러요.'),
    coffee: R('커피나무', ['Coffea arabica', 'Coffea'], [5, 10], 'bright', '16~27℃', SOIL, '직사광선은 잎을 태워요. 잎이 처지면 물을 주세요.'),
    orchid: R('호접란', ['Phalaenopsis'], [7, 14], 'bright', '18~28℃', '바크가 마르면 물에 10분 담갔다 빼요.', '꽃이 지면 꽃대를 두 마디 위에서 잘라요.'),
    begonia: R('베고니아', ['Begonia'], [5, 10], 'bright', '15~25℃', SOIL, '잎에 물이 닿으면 무를 수 있어요. 흙에만 주세요.'),
  };
  const ORDER = Object.keys(PLANTS).sort((a, b) => PLANTS[a].name < PLANTS[b].name ? -1 : 1);
  // PlantNet 결과 학명 → 우리 자료. 종이 맞으면 그것, 아니면 속이 맞는 것.
  function match(sciName) {
    const s = String(sciName || '').trim(); if (!s) return '';
    const genus = s.split(' ')[0];
    for (const [id, p] of Object.entries(PLANTS)) if (p.sci.some(x => x.includes(' ') && s.startsWith(x))) return id;
    for (const [id, p] of Object.entries(PLANTS)) if (p.sci.some(x => !x.includes(' ') && x === genus)) return id;
    return '';
  }
  const winter = d => { const m = Number(d.slice(5, 7)); return m >= 11 || m <= 3; };
  // 물 주기 간격: 직접 정한 값이 먼저, 없으면 식물 자료의 계절 값, 그것도 없으면 7일
  const every = (k, d) => Number(k.every) > 0 ? Number(k.every) : PLANTS[k.plant] ? PLANTS[k.plant].water[winter(d) ? 1 : 0] : 7;
  const addDays = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const diff = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 86400000);
  // 마지막으로 물 준 날과 다음 물 줄 날. 기록이 없으면 들인 날부터 센다.
  function water(k, logs, today) {
    const last = (logs || []).filter(l => l.kid === k.id && l.type === 'water' && l.done !== false && l.date <= today).map(l => l.date).sort().pop() || '';
    const from = last || k.since || k.birth || today, n = every(k, today), due = addDays(from, n);
    return { last, due, n, left: diff(today, due) };
  }
  const t = (topic, title, body, months) => ({ topic, title, body, months });
  const TIPS = [
    t('물', '날짜보다 흙을 먼저 보세요', '손가락을 흙에 2~3cm 넣어 보고 말라 있으면 물을 줘요. 앱의 물 주기 날짜는 시작점이에요.'),
    t('물', '받침의 물은 버려요', '화분 받침에 물이 고여 있으면 뿌리가 숨을 못 쉬어 썩어요. 물을 주고 10분 뒤 버려 주세요.'),
    t('빛', '화분을 가끔 돌려 주세요', '식물은 빛 쪽으로 기울어요. 일주일에 한 번 돌리면 고르게 자라요.'),
    t('관리', '잎 먼지 닦기', '잎에 먼지가 쌓이면 빛을 덜 받아요. 젖은 천으로 앞뒤를 살살 닦아 주세요.'),
    t('관리', '벌레는 일찍 찾기', '잎 뒷면에 하얀 솜이나 거미줄 같은 게 보이면 그 화분만 떼어 놓고 샤워기로 씻어 주세요.'),
    t('겨울', '겨울엔 물을 줄여요', '자라는 속도가 느려져 물을 덜 먹어요. 같은 간격으로 주면 과습이 되기 쉬워요.', [11, 12, 1, 2, 3]),
    t('겨울', '창가 냉기 조심', '밤에는 창가 온도가 크게 떨어져요. 추위에 약한 식물은 밤에 안쪽으로 옮겨 주세요.', [11, 12, 1, 2]),
    t('겨울', '난방기 바람 피하기', '히터나 온풍기 바람이 직접 닿으면 잎이 말라요. 가습기나 분무로 습도를 올려 주세요.', [12, 1, 2]),
    t('봄', '분갈이는 봄에', '뿌리가 화분 밑으로 나오거나 물이 금방 빠지면 한 치수 큰 화분으로 옮겨요. 3~5월이 가장 좋아요.', [3, 4, 5]),
    t('봄', '영양제 시작', '새잎이 나기 시작하면 한 달에 한 번 묽게 탄 액체 비료를 줘요. 겨울엔 쉬어요.', [3, 4, 5, 6]),
    t('여름', '여름 물 주기는 아침에', '한낮에 주면 뜨거운 흙에서 뿌리가 상할 수 있어요. 아침이나 저녁에 주세요.', [6, 7, 8]),
    t('여름', '장마철 통풍', '습한 날이 이어지면 물 주기를 미루고 창문을 열어 바람을 통하게 해요.', [6, 7]),
    t('가을', '들여놓을 준비', '밤 기온이 15℃ 아래로 내려가면 밖에 둔 화분을 안으로 들여요. 벌레가 없는지 먼저 확인하세요.', [9, 10]),
  ];
  const tips = d => { const m = Number(d.slice(5, 7)); return TIPS.filter(x => !x.months || x.months.includes(m)); };
  // 식물 이름(종류): 목록의 이름, 없으면 직접 쓴 이름이나 학명
  const nameOf = k => PLANTS[k.plant] ? PLANTS[k.plant].name : k.pname || k.sci || '';
  const out = { is, nameOf, LOGS, PLANTS, ORDER, match, every, water, winter, tips };
  if (typeof module !== 'undefined' && module.exports) module.exports = out; else root.Plant = out;
})(typeof window !== 'undefined' ? window : globalThis);
