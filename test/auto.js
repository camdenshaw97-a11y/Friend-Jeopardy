'use strict';
/*
 * Plays a game with no host against a real server: the TV reads, the buzzers open by themselves,
 * players type their answers, a challenge is won and one is lost, a Daily Double and Final run
 * on their own.   Run with: node test/auto.js  (npm test runs it too)
 */
process.env.AUTO_SPEED = '8';
const WebSocket = require('ws');
const { server, rooms } = require('../server');

const PORT = 3998;
let failures = 0;
function check(name, ok, extra) {
  if (ok) console.log('  ok   ' + name);
  else { failures++; console.log('  FAIL ' + name + (extra ? ' — ' + extra : '')); }
}
const wait = ms => new Promise(r => setTimeout(r, ms));

class Screen {
  constructor(name) {
    this.name = name; this.state = null; this.last = {};
    this.ws = new WebSocket('ws://localhost:' + PORT + '/ws');
    this.ready = new Promise(res => this.ws.on('open', res));
    this.ws.on('message', raw => { const m = JSON.parse(raw); if (m.t === 'state') this.state = m.s; this.last[m.t] = m; });
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  async until(fn, ms = 3000) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { try { if (fn(this.state, this.last)) return true; } catch (e) { /* not there yet */ } await wait(15); }
    return false;
  }
  close() { this.ws.close(); }
}

async function main() {
  await new Promise(res => server.listen(PORT, res));
  const tv = new Screen('tv'); await tv.ready;
  tv.send({ t: 'create', used: [], custom: { cats: [], finals: [] } });
  check('room created', await tv.until((s, l) => l.created && s));
  const code = tv.last.created.code;
  const ann = new Screen('Ann'), ben = new Screen('Ben');
  for (const p of [ann, ben]) { await p.ready; p.send({ t: 'join', code, name: p.name }); }
  for (const p of [ann, ben]) check(p.name + ' joined', await p.until((s, l) => l.joined && s));
  for (const p of [ann, ben]) p.send({ t: 'play', on: true });
  check('two podiums, no host', await tv.until(s => s.players.length === 2 && !s.host));

  // A player changes the setup and starts the game.
  ann.send({ t: 'h', a: 'settings', packs: ['general', 'science'] });
  check('a player can change the packs when nobody hosts', await ann.until(s => s.settings.packs.length === 2));
  ann.send({ t: 'h', a: 'start' });
  check('a player can start a game with no host', await tv.until(s => s.phase === 'pick' && s.game.auto));
  const room = rooms.get(code), g = () => room.game;
  const byId = id => (tv.state.players.find(p => p.id === id).name === 'ANN' ? ann : ben);
  const other = scr => (scr === ann ? ben : ann);
  const idOf = scr => tv.state.players.find(p => p.name === scr.name.toUpperCase()).id;
  ben.send({ t: 'host', on: true });
  check('nobody can take over as host mid-game', await ben.until((s, l) => l.error && /without a host/.test(l.error.msg)));

  // ---- a clue: the TV reads, the buzzers open, a wrong typed answer, then a right one
  const plain = () => { for (let c = 0; c < 6; c++) for (let r = 0; r < 5; r++) { const q = g().board[c].clues[r]; if (!q.done && !q.dd) return { c, r, q }; } };
  let pick = plain(), picker = byId(g().control);
  picker.send({ t: 'pick', cat: pick.c, row: pick.r });
  check('clue up, the TV is reading', await tv.until(s => s.phase === 'read' && s.game.readLeft > 0));
  tv.send({ t: 'readDone', cat: pick.c, row: pick.r });
  check('buzzers open once the TV has read the clue', await tv.until(s => s.phase === 'buzz' && s.game.windowLeft > 0));
  ann.send({ t: 'buzz' });
  check('Ann buzzes in and gets a typing clock', await ann.until(s => s.phase === 'answer' && s.me.answering && s.game.answerLeft > 0));
  ann.send({ t: 'answer', text: 'what is', lock: false });
  ann.send({ t: 'answer', text: 'what is a zebra crossing', lock: false });
  check('the TV sees what Ann types', await tv.until(s => s.game.typed === 'what is a zebra crossing'));
  ann.send({ t: 'answer', text: 'what is a zebra crossing', lock: true });
  check('a wrong answer costs the value and reopens the buzzers', await tv.until(s => s.phase === 'buzz' && s.game.scores[idOf(ann)] === -pick.q.value));
  ben.send({ t: 'buzz' });
  await ben.until(s => s.phase === 'answer' && s.me.answering);
  ben.send({ t: 'answer', text: 'what is ' + pick.q.r, lock: true });
  check('a right answer adds the value and shows the response', await tv.until(s => s.phase === 'reveal' && s.game.result.why === 'right' && s.game.result.r === pick.q.r && s.game.scores[idOf(ben)] === pick.q.value));
  check('Ben has the board', g().control === idOf(ben));

  // ---- Ann challenges her call; Ben agrees
  check('Ann may challenge', await ann.until(s => s.me.canChallenge));
  check('Ben may not', !ben.state.me.canChallenge);
  ann.send({ t: 'challenge' });
  check('Ben is asked to vote', await ben.until(s => s.me.canVote && s.game.vote && s.game.vote.text === 'what is a zebra crossing'));
  ben.send({ t: 'vote', yes: true });
  check('upheld: Ann gets the value back and then some', await tv.until(s => !s.game.vote && s.game.scores[idOf(ann)] === pick.q.value));
  check('Ben keeps the board (he got it too)', g().control === idOf(ben));
  check('the board comes back by itself', await tv.until(s => s.phase === 'pick', 4000));

  // ---- the TV never says it read: the buzzers open anyway; nobody buzzes: time runs out
  pick = plain(); picker = byId(g().control);
  picker.send({ t: 'pick', cat: pick.c, row: pick.r });
  check('buzzers open without the TV', await tv.until(s => s.phase === 'buzz', 6000));
  check('nobody buzzes: the response is shown', await tv.until(s => s.phase === 'reveal' && s.game.result.why === 'time', 7000));
  check('then the board again', await tv.until(s => s.phase === 'pick', 4000));

  // ---- a buzz with no answer typed is wrong when the clock runs out
  pick = plain(); picker = byId(g().control);
  picker.send({ t: 'pick', cat: pick.c, row: pick.r });
  await tv.until(s => s.phase === 'read');
  tv.send({ t: 'readDone', cat: pick.c, row: pick.r });
  await tv.until(s => s.phase === 'buzz');
  const sBen = g().scores[idOf(ben)];
  ben.send({ t: 'buzz' });
  check('silence counts as wrong', await tv.until(s => s.phase === 'buzz' && s.game.scores[idOf(ben)] === sBen - pick.q.value, 4000));
  check('nothing to challenge with no answer', !(g().misses || []).some(m => m.pid === idOf(ben)));
  ann.send({ t: 'buzz' });
  await ann.until(s => s.phase === 'answer' && s.me.answering);
  ann.send({ t: 'answer', text: pick.q.r.toLowerCase(), lock: true });
  check('Ann gets it', await tv.until(s => s.phase === 'reveal' && s.game.result.why === 'right'));
  await tv.until(s => s.phase === 'pick', 4000);

  // ---- the Daily Double, picked by whoever has the board
  let dd = null;
  for (let c = 0; c < 6 && !dd; c++) for (let r = 0; r < 5; r++) if (g().board[c].clues[r].dd && !g().board[c].clues[r].done) { dd = { c, r, q: g().board[c].clues[r] }; break; }
  picker = byId(g().control);
  const pid = idOf(picker), before = g().scores[pid];
  picker.send({ t: 'pick', cat: dd.c, row: dd.r });
  check('Daily Double', await picker.until(s => s.phase === 'dd' && s.me.wagering));
  picker.send({ t: 'wager', amount: 5 });
  check('wager in: they type the answer', await picker.until(s => s.phase === 'ddAnswer' && s.me.answering));
  picker.send({ t: 'answer', text: dd.q.r, lock: true });
  check('Daily Double right', await tv.until(s => s.phase === 'reveal' && s.game.scores[pid] === before + 5));

  // ---- skip to Final: clear the rest of the boards
  for (const c of g().board) for (const q of c.clues) q.done = true;
  g().round = 2;
  g().scores[idOf(ann)] = 1000; g().scores[idOf(ben)] = 2000;
  check('Final', await tv.until(s => s.phase === 'final' && s.game.final.stage === 'wager', 4000));
  ann.send({ t: 'wager', amount: 1000 });
  ben.send({ t: 'wager', amount: 500 });
  check('the clue comes up once every wager is in', await tv.until(s => s.game.final.stage === 'clue'));
  const fr = g().final.r;
  ann.send({ t: 'fAnswer', text: 'something else entirely', lock: true });
  ben.send({ t: 'fAnswer', text: fr, lock: true });
  check('everyone locked: the reveal starts', await tv.until(s => s.game.final.stage === 'reveal'));
  check('Ann (lowest) is judged wrong first', await tv.until(s => s.game.final.shown[0].correct === false && s.game.scores[idOf(ann)] === 0, 4000));
  check('Ann may challenge her Final', await ann.until(s => s.me.canChallenge));
  ann.send({ t: 'challenge' });
  await ben.until(s => s.me.canVote);
  ben.send({ t: 'vote', yes: false });
  check('the table says no: the call stands', await tv.until(s => s.game.scores[idOf(ann)] === 0 && !s.game.vote));
  check('Ben is right, and the game ends on its own', await tv.until(s => s.phase === 'gameOver', 6000));
  check('Ben wins with 2,500', tv.state.game.scores[idOf(ben)] === 2500 && tv.state.game.winner[0] === idOf(ben));
  ann.send({ t: 'h', a: 'endGame' });
  check('a player takes everyone back to the lobby', await tv.until(s => s.phase === 'lobby'));

  for (const s of [tv, ann, ben]) s.close();
  server.close();
  console.log(failures ? '\n' + failures + ' check(s) failed' : '\nno-host game: all checks passed');
  process.exit(failures ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
