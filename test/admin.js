'use strict';
/* The admin panel, pausing and the recap, played over real connections. Part of `npm test`. */
process.env.ADMIN_PIN = '2468';
const assert = require('assert');
const WebSocket = require('ws');
const { server, rooms, packRoom, restoreRoom } = require('../server');
let checks = 0;
const ok = (v, what) => { checks++; assert.ok(v, what); };
const wait = ms => new Promise(r => setTimeout(r, ms));
function client(port, first) {
  return new Promise(res => {
    const ws = new WebSocket('ws://localhost:' + port + '/ws'), c = { ws, all: [], s: null, last: t => c.all.filter(m => m.t === t).pop() };
    c.send = async m => { ws.send(JSON.stringify(m)); await wait(40); };
    ws.on('message', d => { const m = JSON.parse(d); c.all.push(m); if (m.t === 'state') c.s = m.s; });
    ws.on('open', async () => { await c.send(first); res(c); });
  });
}
(async () => {
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const tv = await client(port, { t: 'create' }), code = tv.last('created').code, room = rooms.get(code);
  const [host, a, b, c] = await Promise.all(['HOST', 'ANN', 'BOB', 'CAT'].map(name => client(port, { t: 'join', code, name })));
  const id = x => x.s.me.id;
  await host.send({ t: 'host', on: true });
  for (const x of [a, b, c]) await x.send({ t: 'play', on: true });

  // locked until the PIN is right
  await a.send({ t: 'a_kick', id: id(b) }); ok(room.players.has(id(b)) && !a.s.adm.on, 'no PIN, no powers');
  await c.send({ t: 'adminPin', pin: '1111' }); ok(c.last('adminNo') && !c.s.adm.on, 'wrong PIN');
  await c.send({ t: 'adminPin', pin: '2468' }); ok(c.last('adminOk') && c.s.adm.on, 'the right PIN unlocks');
  ok(!JSON.stringify(tv.s).includes('2468') && !('adm' in tv.s) && !b.s.adm.on, 'and nobody else');

  // hosted: pause freezes the clocks, nothing moves, resume carries on
  await c.send({ t: 'a_do', a: 'start' }); ok(c.s.phase === 'pick', 'start');
  room.game.board.forEach(x => x.clues.forEach(q => { q.dd = false; }));
  await host.send({ t: 'h', a: 'pick', cat: 0, row: 0 }); await host.send({ t: 'h', a: 'open' });
  await b.send({ t: 'pause', on: true }); ok(!b.s.paused, 'players can’t pause');
  await host.send({ t: 'pause', on: true }); const left = b.s.game.windowLeft;
  ok(b.s.paused && tv.s.paused && left > 4000 && !room.timer, 'the host can');
  await wait(250); await b.send({ t: 'buzz' }); await host.send({ t: 'h', a: 'close' });
  await host.send({ t: 'h', a: 'settings', final: true });
  ok(b.s.phase === 'buzz' && b.s.game.windowLeft === left, 'the clock stands still and nothing moves');
  const back = (() => { const blob = packRoom(room); rooms.delete(code); const r = restoreRoom(blob, code, room.adminToken, 0); clearTimeout(r.tidyTimer); rooms.set(code, room); return r; })();
  ok(back.paused && back.game.windowEndsAt - back.paused.at === left && [...back.players.values()].some(p => p.admin), 'a restart keeps the pause and the admin');
  await c.send({ t: 'a_do', a: 'pause' }); ok(!b.s.paused && b.s.game.windowLeft > left - 300 && room.timer, 'an admin can resume');

  // the recap, and undo taking it back
  await b.send({ t: 'buzz' }); await host.send({ t: 'h', a: 'wrong' }); await a.send({ t: 'buzz' }); await host.send({ t: 'h', a: 'right' });
  const l = room.game.log; ok(l.length === 1 && l[0].right === id(a) && l[0].wrong[0] === id(b), 'who got it and who missed it');
  await host.send({ t: 'h', a: 'undo' }); ok(room.game.log[0].right === null, 'undo takes it back'); await host.send({ t: 'h', a: 'right' });

  // scores, hosting, players
  await c.send({ t: 'a_score', id: id(b), d: 1000 }); ok(b.s.me.score === 800, 'fix a score');
  await c.send({ t: 'a_score', id: id(b), d: 5 }); ok(b.s.me.score === 800, 'only by the steps on offer');
  await c.send({ t: 'a_host', id: id(b) }); ok(b.s.me.isHost && b.s.hostView && !host.s.me.isHost && !host.s.hostView && b.s.players.length === 2, 'hand over the hosting mid-game');
  await c.send({ t: 'a_host', id: id(host) }); ok(host.s.me.isHost && !b.s.me.isHost, 'and back');
  await c.send({ t: 'a_rename', id: id(a), name: 'annie' }); ok(a.s.me.name === 'ANNIE', 'rename');
  await c.send({ t: 'a_do', a: 'endRound' }); ok(c.s.game.round === 2 && c.s.game.marks[0].scores[id(a)] === 200, 'on to Double, scores noted');
  await c.send({ t: 'a_do', a: 'finish' }); ok(a.s.phase === 'gameOver' && a.s.game.winner[0] === id(a) && a.s.game.marks.map(m => m.name).join() === 'Round one,Double' && a.s.game.log.length === 1, 'call it');
  await c.send({ t: 'a_kick', id: id(b), block: true }); const b2 = await client(port, { t: 'join', code, name: 'Bob' }); ok(!b2.last('joined') && b2.last('error'), 'kick and block');
  await c.send({ t: 'a_do', a: 'end' }); ok(a.s.phase === 'lobby', 'end');

  // no host: the game's own clocks stop too
  await host.send({ t: 'host', on: false }); await a.send({ t: 'h', a: 'start' }); ok(a.s.game.auto, 'no host');
  room.game.board.forEach(x => x.clues.forEach(q => { q.dd = false; })); room.game.control = id(a);
  await a.send({ t: 'pick', cat: 1, row: 1 }); await tv.send({ t: 'readDone', cat: 1, row: 1 }); await a.send({ t: 'buzz' }); ok(a.s.phase === 'answer', 'buzzed');
  await c.send({ t: 'a_do', a: 'pause' }); const al = a.s.game.answerLeft; ok(al > 5000 && !room.autoTimer, 'paused');
  await wait(200); await a.send({ t: 'answer', text: 'x', lock: true }); ok(a.s.phase === 'answer' && a.s.game.answerLeft === al, 'still');
  await c.send({ t: 'a_do', a: 'pause' }); ok(a.s.game.answerLeft > al - 300 && room.autoTimer, 'and on again');
  await c.send({ t: 'a_host', id: id(host) }); ok(!host.s.me.isHost && c.last('adminSay'), 'no host mid-way through a game that runs itself');
  await a.send({ t: 'answer', text: 'zzz', lock: true }); await c.send({ t: 'a_do', a: 'skip' });
  ok(c.s.phase === 'reveal' && room.game.log.pop().wrong[0] === id(a), 'skip');
  console.log('admin, pause and recap: all ' + checks + ' ok'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
