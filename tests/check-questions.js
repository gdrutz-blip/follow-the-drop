/*
 * Checks the question bank and the stops. Run with:  node tests/check-questions.js
 * Exits with an error if anything is wrong.
 */
'use strict';
var fs = require('fs');
var path = require('path');

global.window = {};
require('../assets/js/stops.js');
require('../assets/js/questions.js');
require('../assets/js/common.js');
var FTD = global.window.FTD;

var problems = [];
function fail(msg) { problems.push(msg); }

// Stops
var ids = {};
FTD.STOPS.forEach(function (s, i) {
  if (ids[s.id]) fail('Two stops share the id ' + s.id);
  ids[s.id] = true;
  if (s.lesson !== i + 1) fail(s.id + ': stops must be in lesson order (expected Lesson ' + (i + 1) + ')');
  ['icon', 'name', 'topic', 'lessonTitle', 'intro'].forEach(function (k) { if (!s[k]) fail(s.id + ': missing ' + k); });
  if (!s.detours || s.detours.length < 2) fail(s.id + ': needs at least 2 detours');
});
if (FTD.STOPS.length !== FTD.LAST_LESSON) fail('There should be one stop for each of Lessons 1 to ' + FTD.LAST_LESSON);

// Questions
var seen = {};
FTD.BANK.forEach(function (q, i) {
  var where = 'Question ' + (i + 1) + ' (' + q.stop + '): ';
  if (!ids[q.stop]) fail(where + 'unknown stop');
  if (q.stop === 'checkpoint') fail(where + 'the Checkpoint borrows questions; give this one its own stop');
  ['q', 'hint', 'why', 'src'].forEach(function (k) { if (!q[k] || typeof q[k] !== 'string') fail(where + 'missing ' + k); });
  if (seen[q.q]) fail(where + 'the same question appears twice');
  seen[q.q] = true;
  if (q.type === 'order') {
    if (!q.items || q.items.length < 3) fail(where + 'an order question needs at least 3 items');
    else if (new Set(q.items).size !== q.items.length) fail(where + 'order items must all be different');
    return;
  }
  if (!q.a) fail(where + 'missing answer');
  if (q.keep) {
    if (!q.choices || q.choices.indexOf(q.a) < 0) fail(where + 'the answer is not one of the fixed choices');
    else if (new Set(q.choices).size !== q.choices.length) fail(where + 'choices repeat');
    return;
  }
  if (!q.w || q.w.length < 2) fail(where + 'needs at least 2 wrong answers');
  var all = [q.a].concat(q.w || []);
  if (new Set(all).size !== all.length) fail(where + 'the answer and wrong answers must all be different');
});

// Enough questions for a 5-question stop and for the Home Stretch
FTD.STOPS.forEach(function (s) {
  if (s.id === 'checkpoint') return;
  var n = FTD.questionsFor(s.id).length;
  if (n < 8) fail(s.id + ': only ' + n + ' questions (want at least 8 so rounds vary)');
});
if (FTD.questionsFor('home', function (q) { return q.tech; }).length < 2) fail('home: needs at least 2 water tech questions');
if (FTD.questionsFor('home', function (q) { return q.review; }).length < 1) fail('home: needs a review question');

// One name must never appear anywhere in the site. It is built from pieces so this file doesn't contain it.
var BANNED = new RegExp('\\b' + 'th' + 'eo' + '\\b', 'i');
function walk(dir) {
  fs.readdirSync(dir).forEach(function (name) {
    if (name === '.git' || name === 'node_modules') return;
    var p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) return walk(p);
    if (!/\.(html|js|css|md|svg)$/.test(name)) return;
    if (BANNED.test(fs.readFileSync(p, 'utf8'))) fail(p + ': contains a name that must not be used');
  });
}
walk(path.join(__dirname, '..'));

if (problems.length) {
  console.error(problems.length + ' problem(s):\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log('OK: ' + FTD.STOPS.length + ' stops, ' + FTD.BANK.length + ' questions.');
