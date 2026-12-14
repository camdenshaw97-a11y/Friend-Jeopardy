'use strict';
/*
 * Checks a typed answer against a clue's response, for games with no host.
 *
 * Forgiving the way a fair host is: "what is" / "who are" and the like don't matter, nor do
 * "a", "an" and "the", capitals, punctuation, accents, small typos, or digits against words
 * ("7" for "Seven"). A response with a part in brackets, like "The Wankel (rotary) engine",
 * takes it with or without the brackets, or the bracketed part alone. A last name alone is
 * enough for a person ("Grant" for "Ulysses S. Grant"), as on the show.
 *
 * It errs on the side of "wrong" when unsure; the players can challenge a call and the table
 * votes (see server.js).
 */

const NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
// Words that end many responses but say little on their own ("The Ottoman Empire" is not "empire").
const GENERIC = new Set(['empire', 'sea', 'ocean', 'river', 'lake', 'island', 'mountain', 'desert', 'city', 'state', 'war', 'bay', 'canal',
  'engine', 'scale', 'key', 'game', 'cup', 'bowl', 'award', 'act', 'law', 'party', 'house', 'tower', 'bridge', 'street', 'park', 'church',
  'company', 'band', 'show', 'movie', 'film', 'book', 'novel', 'song', 'album', 'team', 'club', 'year', 'day', 'month', 'calendar', 'wind',
  'cheese', 'sauce', 'bread', 'cake', 'pie', 'soup', 'wine', 'beer', 'cocktail', 'drink', 'dance', 'style', 'system', 'theory', 'effect']);
const STOP = new Set(['a', 'an', 'the', 'of', 'and', 'to', 'in', 'on', 'at', 'for', 'by', 'its']);
const LEAD = /^(?:(?:what|who|where|when|which|why|how)(?:\s+(?:is|are|was|were|s|re))?|whats|whos|wheres|whens|is|are)\s+/;

function norm(s) {
  let t = String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  t = t.replace(/&/g, ' and ').replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  for (let i = 0; i < 2; i++) t = t.replace(LEAD, '');
  return t.split(' ').filter(Boolean).map(w => {
    const n = NUMS.indexOf(w);
    return n >= 0 ? String(n) : w;
  });
}

const sig = words => words.filter(w => !STOP.has(w));

function lev(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 3) return 99;
  let pp = null, prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], pp[j - 2] + 1);   // swapped letters count once
    }
    pp = prev; prev = cur;
  }
  return prev[b.length];
}

// How many typos a word of this length is allowed: none for short words and numbers.
const slack = w => (/^\d+$/.test(w) || w.length <= 4 ? 0 : w.length <= 8 ? 1 : 2);
// Plurals don't matter either: "bear" for "Bears".
const stem = w => (w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w);
const digits = w => w.replace(/\D/g, '');
const near = (a, b) => a === b || (digits(a) === digits(b) && (lev(a, b) <= Math.min(slack(a), slack(b)) || (a.length > 4 && b.length > 4 && lev(a, b) <= slack(b))));
const close = (a, b) => near(a, b) || near(stem(a), stem(b));

// Every way the response can be given: as written, without the bracketed part, the bracketed part
// alone, and either side of an " or ".
function forms(response) {
  const r = String(response || '');
  const out = new Set();
  const add = s => { const w = norm(s); if (w.length) out.add(w.join(' ')); };
  const pieces = r.split(/\s+or\s+|\s*\/\s*/i);
  if (pieces.length > 1) pieces.push(...pieces.flatMap(x => x.split(/,\s+/)));   // "Weird, cringe or bad"
  for (const piece of pieces) {
    add(piece.replace(/[()]/g, ' '));
    add(piece.replace(/\([^)]*\)/g, ' '));
    const inner = piece.match(/\(([^)]*)\)/g);
    if (inner) for (const x of inner) add(x.slice(1, -1));
  }
  add(r.replace(/[()]/g, ' '));
  return [...out].map(s => s.split(' '));
}

function matchForm(typed, want) {
  const tj = typed.join(''), wj = want.join('');
  if (tj === wj || close(tj, wj)) return true;
  const ts = sig(typed), ws = sig(want);
  if (!ts.length || !ws.length) return false;
  if (ts.join('') === ws.join('') || close(ts.join(''), ws.join(''))) return true;
  // Fewer words than the response: every typed word must be in it, and one of them must be the
  // key word (the last one, as in a surname, or the longest), at least 4 letters long, and no number left out.
  if (ts.length < ws.length) {
    const used = new Set();
    for (const t of ts) {
      const i = ws.findIndex((w, k) => !used.has(k) && (w === t || close(t, w)));
      if (i < 0) return false;
      used.add(i);
    }
    if (ws.some((w, k) => /\d/.test(w) && !used.has(k))) return false;   // every number in the response must be there
    const last = ws.length - 1;
    const longest = ws.reduce((b, w, k) => (w.length > ws[b].length ? k : b), 0);
    return (used.has(last) && ws[last].length >= 4 && !GENERIC.has(stem(ws[last]))) || (used.has(longest) && ws[longest].length >= 4);
  }
  return false;
}

function isRight(typed, response) {
  const t = norm(typed);
  if (!t.length) return false;
  return forms(response).some(f => matchForm(t, f));
}

module.exports = { isRight, norm };
