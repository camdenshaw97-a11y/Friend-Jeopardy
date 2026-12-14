'use strict';
// Checks the no-host answer checker against answers a fair host would (and wouldn't) take.   Run: node test/judge.js
const { isRight } = require('../judge');
const T = [
  ['what is vermont', 'Vermont', 1], ['vermnot', 'Vermont', 1], ['Who is Grant', 'Ulysses S. Grant', 1], ['sea', 'The Caspian Sea', 0],
  ['caspian', 'The Caspian Sea', 1], ['wankel engine', 'The Wankel (rotary) engine', 1], ['rotary', 'The Wankel (rotary) engine', 1],
  ['7', 'Seven', 1], ['seven', '7', 1], ['8', 'Seven', 0], ['tylenol', 'Acetaminophen (Tylenol)', 1], ['acetaminophen', 'Acetaminophen (Tylenol)', 1],
  ['ohio', 'Utah', 0], ['what are bears', 'Bears', 1], ['bear', 'Bears', 1], ['what is 1415', '1415', 1], ['1416', '1415', 0],
  ['the patella', 'The patella', 1], ['knee', 'The patella', 0], ['us route 50', 'U.S. Route 50', 1], ['mise en place', 'Mise en place', 1],
  ['road', 'Boston', 0], ['weird', 'Weird, cringe or bad', 1], ['cringe', 'Weird, cringe or bad', 1], ['jefferson', 'Thomas Jefferson', 1],
  ['thomas', 'Thomas Jefferson', 0], ['ulysses grant', 'Ulysses S. Grant', 1], ['main', 'Maine', 0], ['maine', 'Maine', 1],
  ['hex key', 'A hex key', 1], ['allen key', 'A hex key', 0], ['pancreas', 'The pancreas', 1], ['pancrease', 'The pancreas', 1],
  ['', 'Vermont', 0], ['what is', 'Vermont', 0], ['WHO IS EL NINO', 'El Niño', 1], ['5280', '5,280', 1], ['whats a leap year', 'A leap year', 1],
  ['june 6 1944', 'June 6, 1944', 1], ['june 1944', 'June 6, 1944', 0], ['1984', '1984 (Nineteen Eighty-Four)', 1], ['q and z', 'Q and Z', 1], ['q', 'Q and Z', 0]
];
let bad = 0;
for (const [a, b, want] of T) {
  const got = isRight(a, b) ? 1 : 0;
  if (got !== want) { bad++; console.log('  FAIL "' + a + '" for "' + b + '": got ' + (got ? 'right' : 'wrong')); }
}
console.log(bad ? bad + ' answer check(s) failed' : 'answer checker: all ' + T.length + ' ok');
process.exitCode = bad ? 1 : 0;
