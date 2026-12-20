/* JavaScript lessons page demo. Same typing rhythm as home.js.
   Pauses while the tab is hidden and respects prefers-reduced-motion. */
(function () {
  'use strict';

  var out = document.getElementById('demo-code');
  var badge = document.getElementById('demo-badge');
  var bug = document.getElementById('ladybug');
  if (!out || !badge || !bug) return;

  var broken = 'consol.log("hello")';
  var fixed = 'console.log("hello")';
  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var pending = null;
  var timer = 0;

  function paint(text, isBug) {
    out.textContent = '';
    var line = document.createElement('span');
    if (isBug) line.className = 'bug-line';
    line.textContent = text;
    out.appendChild(line);
    if (motion.matches) return;
    var caret = document.createElement('span');
    caret.className = 'caret';
    out.appendChild(caret);
  }

  function showFixed() {
    window.clearTimeout(timer);
    pending = null;
    bug.classList.remove('is-landing');
    paint(fixed, false);
    badge.hidden = false;
  }

  if (motion.matches) {
    showFixed();
    return;
  }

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

  if (motion.addEventListener) {
    motion.addEventListener('change', function (event) {
      if (event.matches) showFixed();
    });
  }

  function typeText(text, index, done) {
    paint(text.slice(0, index), false);
    if (index >= text.length) {
      wait(400, done);
      return;
    }
    wait(index === 0 ? 320 : 52, function () {
      typeText(text, index + 1, done);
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
    bug.classList.remove('is-landing');
    typeText(broken, 0, function () {
      paint(broken, false);
      wait(250, function () {
        bug.classList.add('is-landing');
        wait(950, function () {
          paint(broken, true);
          wait(900, function () {
            eraseText(broken, broken.length, function () {
              typeText(fixed, 0, function () {
                paint(fixed, false);
                badge.hidden = false;
                wait(3600, loop);
              });
            });
          });
        });
      });
    });
  }

  loop();
})();
