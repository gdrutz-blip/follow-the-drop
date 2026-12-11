/* Follow the Drop: the teacher page. Builds the lesson links and the full question list from the bank. */
(function () {
  'use strict';
  var FTD = window.FTD;
  var el = FTD.el;

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('print-page').addEventListener('click', function () { window.print(); });

    var body = document.getElementById('lesson-links');
    FTD.STOPS.forEach(function (s) {
      var tr = el('tr');
      tr.appendChild(el('td', null, String(s.lesson)));
      tr.appendChild(el('td', null, s.icon + ' ' + s.name));
      tr.appendChild(el('td', null, s.lessonTitle));
      var td = el('td');
      var url = FTD.SITE_URL + '?upto=' + s.lesson;
      var a = el('a', { href: '../?upto=' + s.lesson });
      a.appendChild(el('code', null, url));
      td.appendChild(a);
      tr.appendChild(td);
      body.appendChild(tr);
    });

    document.getElementById('q-count').textContent = String(FTD.BANK.length);
    var box = document.getElementById('all-questions');
    FTD.STOPS.forEach(function (s) {
      var qs = FTD.questionsFor(s.id);
      if (!qs.length) {
        if (s.id === 'checkpoint') {
          var d0 = el('details', { className: 'stop-qs' });
          d0.appendChild(el('summary', null, 'Lesson 7 · ' + s.icon + ' ' + s.name + ': one question from each of the first six stops'));
          box.appendChild(d0);
        }
        return;
      }
      var d = el('details', { className: 'stop-qs' });
      d.appendChild(el('summary', null, 'Lesson ' + s.lesson + ' · ' + s.icon + ' ' + s.name + ' (' + qs.length + ' questions)'));
      var ol = el('ol', { className: 'qlist' });
      qs.forEach(function (q) {
        var li = el('li');
        li.appendChild(el('span', null, q.q + ' '));
        var ans = q.type === 'order' ? q.items.join(' → ') : q.a;
        li.appendChild(el('span', { className: 'ans' }, ans));
        li.appendChild(el('br'));
        li.appendChild(el('span', { className: 'src' }, 'From: ' + q.src));
        ol.appendChild(li);
      });
      d.appendChild(ol);
      box.appendChild(d);
    });
  });
})();
