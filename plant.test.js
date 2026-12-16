const test = require('node:test'), assert = require('node:assert');
const P = require('./plant.js'), N = require('./notice.js'), S = require('./schedule.js');

test('학명으로 식물 자료 찾기: 종이 먼저, 없으면 속', () => {
  assert.strictEqual(P.match('Monstera deliciosa'), 'monstera');
  assert.strictEqual(P.match('Ficus lyrata'), 'lyrata');
  assert.strictEqual(P.match('Echeveria elegans'), 'echeveria');
  assert.strictEqual(P.match('Quercus robur'), '');
});

test('물 주기: 마지막 물 준 날부터, 겨울엔 간격이 길다', () => {
  const k = { id: 'p1', kind: 'plant', plant: 'monstera', birth: '2026-06-01', since: '2026-06-01' };
  const logs = [{ kid: 'p1', type: 'water', date: '2026-07-01', done: true }, { kid: 'x', type: 'water', date: '2026-07-05', done: true }];
  assert.deepStrictEqual(P.water(k, logs, '2026-07-03'), { last: '2026-07-01', due: '2026-07-08', n: 7, left: 5 });
  assert.strictEqual(P.water(k, logs, '2026-12-16').n, 14);
  assert.strictEqual(P.water(Object.assign({}, k, { every: 3 }), logs, '2026-07-03').due, '2026-07-04');
});

test('식물 알림: 물 줄 날, 지났으면 오늘. 식물 전용 앱은 식물만', () => {
  const db = { hour: 9, kids: [{ id: 'p1', kind: 'plant', name: '몬몬', plant: 'monstera', birth: '2026-06-01', since: '2026-06-01', born: true }, { id: 'k1', name: '아기', birth: '2026-01-01', born: true, since: '2026-01-01', options: {}, records: {} }], logs: [{ id: 'l', kid: 'p1', type: 'water', date: '2026-07-01', time: '09:00', done: true }], events: [] };
  const one = N.build(N.only(db, 'plant'), S, '2026-07-20');
  assert.strictEqual(N.only(db, 'plant').kids.length, 1);
  assert.deepStrictEqual(one.map(n => [n.date, n.time, n.title]), [['2026-07-20', '09:00', '물 줄 날이에요']]);
  assert.strictEqual(N.only(db, 'baby').kids[0].id, 'k1');
});
