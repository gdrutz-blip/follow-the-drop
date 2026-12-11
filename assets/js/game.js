/*
 * Follow the Drop: the home screen and the game.
 *
 * Routes (in the address after #):
 *   (none)        choose a stop
 *   #trip         the full trip: every open stop in order
 *   #stop/<id>    one stop on its own
 *
 * Scoring: 2 points right on the first try, 1 on the second.
 * A wrong answer sends the drop off course and gives a hint. A second wrong
 * answer shows the answer and why.
 */
(function () {
  'use strict';
  var FTD = window.FTD;
  var el = FTD.el;
  var $ = function (id) { return document.getElementById(id); };

  var STOP_ROUND = 5;          // questions in one ordinary stop
  var settings;
  var game = null;             // the round being played

  /* ---------------- Home ---------------- */

  function fillUptoSelect() {
    var sel = $('upto');
    sel.textContent = '';
    FTD.STOPS.forEach(function (s) {
      var label = 'Lesson ' + s.lesson + ': ' + s.lessonTitle;
      if (s.lesson === FTD.LAST_LESSON) label = 'Lesson 14 or later (the whole unit)';
      sel.appendChild(el('option', { value: String(s.lesson) }, label));
    });
  }

  function renderHome() {
    settings = FTD.getSettings();
    document.body.classList.toggle('board', settings.board);
    $('upto').value = String(settings.upto);
    $('per-stop').value = String(settings.perStop);
    $('board').checked = settings.board;
    $('teams').checked = settings.teams;

    var stars = FTD.getStars();
    var open = FTD.STOPS.filter(function (s) { return FTD.isOpen(s, settings.upto); });
    var tripStops = open.filter(function (s) { return !s.boss || s.id === 'home'; });
    var note = 'Visits ' + tripStops.length + (tripStops.length === 1 ? ' stop' : ' stops') +
      ' (' + tripLength() + ' questions).';
    if (stars.trip) note += ' Best: ' + FTD.starText(stars.trip);
    $('trip-note').textContent = note;

    var list = $('tiles');
    list.textContent = '';
    FTD.STOPS.forEach(function (s) {
      var li = el('li');
      var isOpen = FTD.isOpen(s, settings.upto);
      var tile = isOpen ? el('a', { href: '#stop/' + s.id, className: 'tile' }) : el('div', { className: 'tile locked' });
      if (s.boss) tile.classList.add('boss');
      if (isOpen && stars[s.id]) tile.classList.add('done');
      var lessonLabel = s.id === 'checkpoint' ? 'Lesson 7 · Review' : s.id === 'home' ? 'Lesson 14 · Review' : 'Lesson ' + s.lesson;
      tile.appendChild(el('span', { className: 'tile-lesson' }, lessonLabel));
      tile.appendChild(el('span', { className: 'tile-icon', 'aria-hidden': 'true' }, s.icon));
      tile.appendChild(el('span', { className: 'tile-name' }, s.name));
      tile.appendChild(el('span', { className: 'tile-skill' }, s.topic));
      var status = !isOpen ? 'Opens after Lesson ' + s.lesson : stars[s.id] ? 'Play again' : 'Play';
      tile.appendChild(el('span', { className: 'tile-status' }, status));
      if (isOpen && stars[s.id]) {
        var badge = el('span', { className: 'tile-badge', title: stars[s.id] + ' of 3 stars' }, '★');
        tile.appendChild(badge);
        tile.appendChild(el('span', { className: 'sr-only' }, stars[s.id] + ' of 3 stars'));
      }
      li.appendChild(tile);
      list.appendChild(li);
    });
  }

  function tripLength() {
    var n = 0;
    FTD.STOPS.forEach(function (s) {
      if (!FTD.isOpen(s, settings.upto) || s.boss) return;
      n += Math.min(settings.perStop, FTD.questionsFor(s.id).length);
    });
    if (FTD.isOpen(FTD.stopById('home'), settings.upto)) n += 3;
    return n;
  }

  function wireHome() {
    function save() {
      settings.upto = FTD.clampLesson($('upto').value) || settings.upto;
      settings.perStop = parseInt($('per-stop').value, 10) || 2;
      settings.board = $('board').checked;
      settings.teams = $('teams').checked;
      FTD.saveSettings(settings);
      renderHome();
    }
    ['upto', 'per-stop', 'board', 'teams'].forEach(function (id) { $(id).addEventListener('change', save); });
    $('setup').addEventListener('submit', function (e) { e.preventDefault(); });
    $('reset-progress').addEventListener('click', function () {
      if (window.confirm('Reset all your stars on this device?')) { FTD.resetStars(); renderHome(); }
    });
  }

  /* ---------------- Building a round ---------------- */

  function pick(stopId, n, filter) {
    return FTD.shuffle(FTD.questionsFor(stopId, filter)).slice(0, n);
  }

  function buildStopRound(stop) {
    var items = [];
    if (stop.id === 'checkpoint') {
      // One question from each of the first six stops, in trip order.
      stop.from.forEach(function (id) { pick(id, 1).forEach(function (q) { items.push(q); }); });
      return { title: stop.name, key: stop.id, stations: stationsFor(items.length, stop), items: items, trip: false, stop: stop };
    }
    if (stop.id === 'home') {
      pick('home', 2, function (q) { return q.tech; }).forEach(function (q) { items.push(q); });
      pick('home', 1, function (q) { return q.review; }).forEach(function (q) { items.push(q); });
      // Three more from anywhere earlier in the unit.
      var earlier = FTD.BANK.filter(function (q) { return q.stop !== 'home'; });
      FTD.shuffle(earlier).slice(0, 3).forEach(function (q) { items.push(q); });
      return { title: stop.name, key: stop.id, stations: stationsFor(items.length, stop), items: items, trip: false, stop: stop };
    }
    items = pick(stop.id, STOP_ROUND);
    return { title: stop.name, key: stop.id, stations: stationsFor(items.length, stop), items: items, trip: false, stop: stop };
  }

  function stationsFor(n, stop) {
    var list = [];
    for (var i = 1; i <= n; i++) list.push({ icon: String(i), label: 'Question ' + i });
    list.push({ icon: '🏁', label: stop.name });
    return list;
  }

  function buildTrip() {
    var items = [];
    var legs = [];
    FTD.STOPS.forEach(function (s) {
      if (!FTD.isOpen(s, settings.upto)) return;
      var qs;
      if (s.id === 'checkpoint') return; // the trip already visits those stops
      if (s.id === 'home') {
        qs = pick('home', 2, function (q) { return q.tech; }).concat(pick('home', 1, function (q) { return q.review; }));
      } else {
        qs = pick(s.id, settings.perStop);
      }
      legs.push({ stop: s, start: items.length, count: qs.length });
      qs.forEach(function (q) { items.push(q); });
    });
    var stations = legs.map(function (l) { return { icon: l.stop.icon, label: l.stop.name }; });
    stations.push({ icon: '🎉', label: 'Finish' });
    return { title: 'The Full Trip', key: 'trip', stations: stations, items: items, trip: true, legs: legs };
  }

  /* ---------------- Playing ---------------- */

  function startRound(round) {
    settings = FTD.getSettings();
    document.body.classList.toggle('board', settings.board);
    game = round;
    game.idx = 0;
    game.points = 0;
    game.firstTry = 0;
    game.detours = 0;
    game.missedStops = {};
    game.teamPoints = [0, 0];
    game.teams = settings.teams;
    $('home-view').hidden = true;
    $('play-view').hidden = false;
    document.body.classList.remove('home');
    $('play-title').textContent = round.title;
    $('round').hidden = false;
    $('summary').hidden = true;
    drawTrack();
    showQuestion();
  }

  function drawTrack() {
    var list = $('track-stops');
    list.textContent = '';
    game.stations.forEach(function (s, i) {
      var li = el('li', { className: 'track-stop', 'data-i': String(i) });
      li.appendChild(el('span', { className: 'track-dot', 'aria-hidden': 'true' }, s.icon));
      li.appendChild(el('span', { className: 'track-label' }, s.label));
      list.appendChild(li);
    });
    var drop = el('span', { className: 'drop', id: 'drop', 'aria-hidden': 'true' }, '💧');
    list.appendChild(drop);
  }

  // Where the drop sits, as a station number (can be part-way between two).
  function dropPosition(answered) {
    if (!game.trip) return answered;
    for (var i = 0; i < game.legs.length; i++) {
      var l = game.legs[i];
      if (answered < l.start + l.count) return i + (answered - l.start) / l.count;
    }
    return game.legs.length;
  }

  function moveDrop(answered) {
    var n = game.stations.length;
    var pos = dropPosition(answered);
    var drop = $('drop');
    drop.style.left = ((pos + 0.5) / n * 100) + '%';
    drop.classList.remove('bump');
    void drop.offsetWidth;
    drop.classList.add('bump');
    var here = Math.floor(pos + 0.0001);
    Array.prototype.forEach.call($('track-stops').querySelectorAll('.track-stop'), function (li, i) {
      li.classList.toggle('passed', i < here);
      li.classList.toggle('here', i === here);
    });
  }

  function setOffCourse(off) { $('drop').classList.toggle('off', off); }

  function legFor(index) {
    if (!game.trip) return null;
    for (var i = 0; i < game.legs.length; i++) {
      var l = game.legs[i];
      if (index >= l.start && index < l.start + l.count) return l;
    }
    return null;
  }

  function currentStop() {
    var q = game.items[game.idx];
    return FTD.stopById(q.stop);
  }

  function showQuestion() {
    var q = game.items[game.idx];
    var stop = currentStop();
    game.tries = 0;
    game.resolved = false;
    moveDrop(game.idx);
    setOffCourse(false);

    // The intro line: the stop the drop is at.
    var intro = $('intro');
    intro.textContent = '';
    var leg = legFor(game.idx);
    if (game.trip) {
      var stopNo = game.legs.indexOf(leg) + 1;
      intro.appendChild(el('strong', null, 'Stop ' + stopNo + ' of ' + game.legs.length + ': ' + stop.name + '. '));
      intro.appendChild(document.createTextNode(leg.start === game.idx ? stop.intro : stop.topic + '.'));
    } else if (game.stop.boss) {
      intro.appendChild(el('strong', null, game.stop.name + '. '));
      intro.appendChild(document.createTextNode(game.idx === 0 ? game.stop.intro : 'This one is from ' + stop.name + ' (Lesson ' + stop.lesson + ').'));
    } else {
      intro.appendChild(el('strong', null, stop.name + '. '));
      intro.appendChild(document.createTextNode(game.idx === 0 ? stop.intro : stop.topic + '.'));
    }

    $('progress-text').textContent = 'Question ' + (game.idx + 1) + ' of ' + game.items.length;
    $('progress').max = game.items.length;
    $('progress').value = game.idx;

    var turn = $('turn');
    if (game.teams) {
      var t = game.idx % 2;
      turn.hidden = false;
      turn.className = 'turn ' + (t ? 'b' : 'a');
      turn.textContent = (t ? 'Team B' : 'Team A') + '’s turn';
    } else {
      turn.hidden = true;
    }
    updateScore();

    $('prompt').textContent = q.q;
    $('feedback').className = 'feedback';
    $('feedback').textContent = '';
    $('next').hidden = true;

    var area = $('answer-area');
    area.textContent = '';
    if (q.type === 'order') drawOrder(q, area); else drawChoices(q, area);
    $('prompt').focus();
  }

  function updateScore() {
    var score = $('score');
    score.textContent = '';
    if (game.teams) {
      var up = game.idx % 2;
      ['A', 'B'].forEach(function (name, i) {
        score.appendChild(el('span', { className: 'team-score' + (i === up ? ' up' : '') }, 'Team ' + name + ': ' + game.teamPoints[i]));
      });
    } else {
      score.textContent = 'Points: ' + game.points;
    }
  }

  /* Multiple choice and true/false */
  function drawChoices(q, area) {
    var choices = q.keep ? q.choices.slice() : FTD.shuffle([q.a].concat(q.w));
    game.canRetry = choices.length > 2; // true/false: one try, then the answer
    var wrap = el('div', { className: 'options', role: 'group', 'aria-label': 'Choices' });
    choices.forEach(function (c) {
      var b = el('button', { type: 'button', className: 'option' }, c);
      b.addEventListener('click', function () { choose(q, b, c); });
      wrap.appendChild(b);
    });
    area.appendChild(wrap);
  }

  function choose(q, button, choice) {
    if (game.resolved) return;
    var buttons = $('answer-area').querySelectorAll('.option');
    if (choice === q.a) {
      button.classList.add('answer');
      Array.prototype.forEach.call(buttons, function (b) { b.disabled = true; });
      right(q);
      return;
    }
    button.classList.add('picked-wrong');
    button.disabled = true;
    wrong(q, function () {
      Array.prototype.forEach.call(buttons, function (b) {
        if (b.textContent === q.a) b.classList.add('answer');
        b.disabled = true;
      });
    });
  }

  /* Put in order */
  function drawOrder(q, area) {
    game.canRetry = true;
    var picked = [];
    var shown = el('ol', { className: 'order-picked', 'aria-label': 'Your order' });
    var opts = el('div', { className: 'options', role: 'group', 'aria-label': 'Steps to put in order' });
    var controls = el('div', { className: 'actions' });
    var undo = el('button', { type: 'button', className: 'btn' }, 'Undo');
    var check = el('button', { type: 'button', className: 'btn primary' }, 'Check my order');
    controls.appendChild(undo);
    controls.appendChild(check);

    var buttons = FTD.shuffle(q.items).map(function (item) {
      var b = el('button', { type: 'button', className: 'option' }, item);
      b.addEventListener('click', function () {
        if (game.resolved) return;
        picked.push(item);
        b.disabled = true;
        paint();
      });
      opts.appendChild(b);
      return b;
    });

    function paint() {
      shown.textContent = '';
      shown.className = 'order-picked';
      picked.forEach(function (item) { shown.appendChild(el('li', null, item)); });
      if (!picked.length) shown.appendChild(el('li', { className: 'empty' }, 'Tap the steps in order'));
      undo.disabled = !picked.length || game.resolved;
      check.disabled = picked.length !== q.items.length || game.resolved;
    }

    undo.addEventListener('click', function () {
      var last = picked.pop();
      buttons.forEach(function (b) { if (b.textContent === last) b.disabled = false; });
      paint();
    });

    check.addEventListener('click', function () {
      if (game.resolved) return;
      var ok = picked.every(function (item, i) { return item === q.items[i]; });
      if (ok) {
        shown.classList.add('right');
        buttons.forEach(function (b) { b.disabled = true; });
        undo.disabled = true; check.disabled = true;
        right(q);
        return;
      }
      shown.classList.add('wrong');
      wrong(q, function () {
        picked = q.items.slice();
        buttons.forEach(function (b) { b.disabled = true; });
        paint();
        shown.classList.add('right');
        undo.disabled = true; check.disabled = true;
      }, function () {
        // Try again: clear the picks after a moment so they can see what they chose.
        window.setTimeout(function () {
          picked = [];
          buttons.forEach(function (b) { b.disabled = false; });
          paint();
        }, 900);
      });
    });

    area.appendChild(shown);
    area.appendChild(opts);
    area.appendChild(controls);
    paint();
  }

  /* Results of an answer */
  function right(q) {
    var earned = game.tries === 0 ? 2 : 1;
    if (game.tries === 0) game.firstTry++;
    else game.missedStops[q.stop] = true;
    award(earned);
    setOffCourse(false);
    feedback('good', [game.tries === 0 ? 'Right! The drop stays on course.' : 'Right, and the drop is back on course.', q.why], q.src);
    finish();
  }

  function wrong(q, showAnswer, tryAgain) {
    game.tries++;
    game.detours++;
    game.missedStops[q.stop] = true;
    var stop = FTD.stopById(q.stop);
    var detour = stop.detours[(game.detours - 1) % stop.detours.length];
    setOffCourse(true);
    if (game.tries === 1 && game.canRetry) {
      feedback('try', ['Off course! ' + detour, 'Hint: ' + q.hint]);
      if (tryAgain) tryAgain();
      return;
    }
    // Out of tries: show the answer and why.
    showAnswer();
    var answerText = q.type === 'order' ? q.items.join(', then ') : q.a;
    var lead = game.tries === 1 ? 'Off course! ' + detour : 'Not quite. The drop drifts back to the path.';
    feedback('show', [lead, 'The answer: ' + answerText + '.', q.why], q.src);
    window.setTimeout(function () { setOffCourse(false); }, 700);
    finish();
  }

  function award(points) {
    game.points += points;
    if (game.teams) game.teamPoints[game.idx % 2] += points;
    updateScore();
  }

  function feedback(kind, lines, src) {
    var box = $('feedback');
    box.className = 'feedback ' + kind;
    box.textContent = '';
    lines.forEach(function (line) { box.appendChild(el('p', null, line)); });
    if (src) box.appendChild(el('p', { className: 'src' }, 'From: ' + src));
  }

  function finish() {
    game.resolved = true;
    moveDrop(game.idx + 1);
    $('progress').value = game.idx + 1;
    var next = $('next');
    next.textContent = game.idx + 1 < game.items.length ? 'Next question' : 'See how the drop did';
    next.hidden = false;
    next.focus();
  }

  function next() {
    if (!game || !game.resolved) return;
    if (game.idx + 1 < game.items.length) {
      game.idx++;
      showQuestion();
    } else {
      showSummary();
    }
  }

  function starsFor(points, max) {
    var share = max ? points / max : 0;
    if (share >= 0.9) return 3;
    if (share >= 0.6) return 2;
    return 1;
  }

  function showSummary() {
    $('round').hidden = true;
    $('summary').hidden = false;
    moveDrop(game.items.length);
    var max = game.items.length * 2;
    var stars = starsFor(game.points, max);
    var body = $('summary-body');
    body.textContent = '';

    var title;
    if (game.trip) {
      var last = game.legs[game.legs.length - 1].stop;
      title = last.id === 'home' ? 'The drop made the whole trip!' : 'The drop made it to ' + last.name + '!';
    } else {
      title = 'You finished ' + game.title + '!';
    }

    if (game.teams) {
      var a = game.teamPoints[0], b = game.teamPoints[1];
      title = a === b ? 'It’s a tie!' : (a > b ? 'Team A wins!' : 'Team B wins!');
      body.appendChild(el('p', null, 'Team A: ' + a + ' points. Team B: ' + b + ' points.'));
      $('summary-stars').textContent = '';
    } else {
      $('summary-stars').textContent = FTD.starText(stars);
      body.appendChild(el('p', null, stars + ' of 3 stars. ' + game.points + ' of ' + max + ' points.'));
      FTD.saveStar(game.key, stars);
    }
    body.appendChild(el('p', null, game.firstTry + ' of ' + game.items.length + ' right on the first try. ' +
      (game.detours ? 'The drop went off course ' + game.detours + (game.detours === 1 ? ' time.' : ' times.') : 'The drop never went off course.')));

    var review = Object.keys(game.missedStops).map(FTD.stopById)
      .filter(function (s) { return s && s.id !== game.key; })
      .sort(function (x, y) { return x.lesson - y.lesson; });
    if (review.length && (game.trip || game.stop.boss)) {
      body.appendChild(el('p', null, 'Stops worth another look:'));
      var ul = el('ul');
      review.forEach(function (s) {
        var li = el('li');
        li.appendChild(el('a', { href: '#stop/' + s.id }, s.name + ' (Lesson ' + s.lesson + ')'));
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }
    if (game.trip && settings.upto < FTD.LAST_LESSON) {
      body.appendChild(el('p', { className: 'small' }, 'More of the trip opens as the class learns more.'));
    }

    $('summary-title').textContent = title;
    $('summary-title').focus();
  }

  /* ---------------- Routes ---------------- */

  function route() {
    var hash = window.location.hash.replace(/^#/, '');
    settings = FTD.getSettings();
    if (hash === 'trip') {
      startRound(buildTrip());
      return;
    }
    var m = /^stop\/([a-z]+)$/.exec(hash);
    if (m) {
      var stop = FTD.stopById(m[1]);
      if (stop && FTD.isOpen(stop, settings.upto)) { startRound(buildStopRound(stop)); return; }
    }
    game = null;
    $('play-view').hidden = true;
    $('home-view').hidden = false;
    document.body.classList.add('home');
    renderHome();
    if (hash) {
      try { window.history.replaceState(null, '', window.location.pathname); } catch (e) { /* ignore */ }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    FTD.applyUrlSettings();
    fillUptoSelect();
    wireHome();
    $('next').addEventListener('click', next);
    $('again').addEventListener('click', function () {
      startRound(game.trip ? buildTrip() : buildStopRound(game.stop));
    });
    window.addEventListener('hashchange', route);
    route();
  });
})();
