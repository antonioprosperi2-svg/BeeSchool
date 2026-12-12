/* Remembers finished lessons in localStorage. No account, no network. */
(function () {
  'use strict';

  var KEY = 'beeschool-completed';

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
  }

  function has(id) {
    return read().indexOf(id) !== -1;
  }

  function mark(id) {
    if (!id || has(id)) return;
    var list = read();
    list.push(id);
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch (err) {
      /* Private mode can block storage. The lesson still counts for this page. */
    }
  }

  function applyMarks() {
    var done = read();
    var links = document.querySelectorAll('[data-lesson]');
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      if (done.indexOf(link.getAttribute('data-lesson')) === -1) continue;
      link.classList.add('is-done');
      var markEl = link.querySelector('.mark');
      if (markEl) markEl.textContent = '\u2713';
      var status = link.querySelector('.status');
      if (status) status.textContent = 'Done';
    }
  }

  window.BeeProgress = { read: read, has: has, mark: mark, applyMarks: applyMarks };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyMarks);
  } else {
    applyMarks();
  }
})();
