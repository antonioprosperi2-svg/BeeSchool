/* Homepage typing story. Pauses while the tab is hidden. */
(function () {
  'use strict';

  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;

  var win = document.querySelector('.code-window');
  var out = document.getElementById('typed-code');
  var badge = document.getElementById('typed-badge');
  if (!win || !out || !badge) return;

  var broken = '<buton>Click me</buton>';
  var fixed = '<button>Click me</button>';
  var pending = null;
  var timer = 0;

  win.classList.add('is-playing');

  function wait(ms, fn) {
    pending = fn;
    window.clearTimeout(timer);
    if (document.hidden) return;
    timer = window.setTimeout(function () {
      var run = pending;
      pending = null;
      if (document.hidden) {
        pending = run;
        return;
      }
      run();
    }, ms);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      window.clearTimeout(timer);
      return;
    }
    if (!pending) return;
    var run = pending;
    pending = null;
    run();
  });

  function paint(text, bug) {
    out.textContent = '';
    var line = document.createElement('span');
    if (bug) line.className = 'bug-line';
    line.textContent = text;
    out.appendChild(line);
    var caret = document.createElement('span');
    caret.className = 'caret';
    out.appendChild(caret);
  }

  function typeText(text, index, bug, done) {
    paint(text.slice(0, index), bug);
    if (index >= text.length) {
      wait(400, done);
      return;
    }
    wait(index === 0 ? 320 : 52, function () {
      typeText(text, index + 1, bug, done);
    });
  }

  function eraseText(text, index, done) {
    paint(text.slice(0, index), true);
    if (index <= 0) {
      wait(240, done);
      return;
    }
    wait(30, function () {
      eraseText(text, index - 1, done);
    });
  }

  function loop() {
    badge.hidden = true;
    typeText(broken, 0, false, function () {
      paint(broken, true);
      wait(900, function () {
        eraseText(broken, broken.length, function () {
          typeText(fixed, 0, false, function () {
            paint(fixed, false);
            badge.hidden = false;
            wait(3200, loop);
          });
        });
      });
    });
  }

  loop();
})();
