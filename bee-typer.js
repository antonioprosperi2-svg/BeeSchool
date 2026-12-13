/* BeeTyper
 * Types a broken line, marks it as an error, erases it, types the fix,
 * shows a badge, then loops. No dependencies.
 *
 * Load it with defer, before the page script:
 *   <script src="bee-typer.js" defer></script>
 *   <script src="home.js" defer></script>
 *
 * BeeTyper.start({
 *   root: codeWindowElement,   // gets class "is-playing" while the story runs
 *   out: lineElement,          // animated line; keep the fixed code in the HTML as a fallback
 *   badge: badgeElement,       // hidden while typing, shown with the fixed line
 *   broken: '<buton>Click me</buton>',
 *   fixed: '<button>Click me</button>'
 * });
 *
 * Optional hooks, for a ladybug or another cue. Call next() to go on.
 * api.wait(ms, fn) uses the same timer as the typer and pauses while the tab is hidden.
 *   onBeforeBug: function (next, api) { next(); },  // after the broken line is typed, before it is marked
 *   onBeforeFix: function (next, api) { next(); }   // after the error has been shown, before it is erased
 * Omit both hooks for the homepage timing.
 *
 * If the visitor prefers reduced motion, start() does nothing and the HTML fallback stays visible.
 * Optional timing overrides, in milliseconds:
 *   firstDelay 320, typeDelay 52, afterType 400,
 *   bugHold 900, eraseDelay 30, afterErase 240, fixedHold 3200.
 * CSS and JavaScript lesson pages can reuse this for their own broken-line story.
 */
(function () {
  'use strict';

  function num(value, fallback) {
    return typeof value === 'number' ? value : fallback;
  }

  function start(options) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!options || !options.root || !options.out || !options.badge) return;

    var root = options.root;
    var out = options.out;
    var badge = options.badge;
    var broken = options.broken;
    var fixed = options.fixed;
    var firstDelay = num(options.firstDelay, 320);
    var typeDelay = num(options.typeDelay, 52);
    var afterType = num(options.afterType, 400);
    var bugHold = num(options.bugHold, 900);
    var eraseDelay = num(options.eraseDelay, 30);
    var afterErase = num(options.afterErase, 240);
    var fixedHold = num(options.fixedHold, 3200);
    var pending = null;
    var timer = 0;

    root.classList.add('is-playing');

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
        wait(afterType, done);
        return;
      }
      wait(index === 0 ? firstDelay : typeDelay, function () {
        typeText(text, index + 1, bug, done);
      });
    }

    function eraseText(text, index, done) {
      paint(text.slice(0, index), true);
      if (index <= 0) {
        wait(afterErase, done);
        return;
      }
      wait(eraseDelay, function () {
        eraseText(text, index - 1, done);
      });
    }

    var api = { wait: wait };

    function loop() {
      badge.hidden = true;
      typeText(broken, 0, false, function () {
        function mark() {
          paint(broken, true);
          wait(bugHold, function () {
            function fix() {
              eraseText(broken, broken.length, function () {
                typeText(fixed, 0, false, function () {
                  paint(fixed, false);
                  badge.hidden = false;
                  wait(fixedHold, loop);
                });
              });
            }
            if (options.onBeforeFix) options.onBeforeFix(fix, api);
            else fix();
          });
        }
        if (options.onBeforeBug) options.onBeforeBug(mark, api);
        else mark();
      });
    }

    loop();
  }

  window.BeeTyper = { start: start };
})();
