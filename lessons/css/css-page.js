/* CSS lesson list: BeeTyper plus the BeeLadybug landing on the broken property.
   The bug markup is the <span class="bee-ladybug"> in index.html. */
(function () {
  'use strict';

  if (!window.BeeTyper) return;

  var bug = document.querySelector('.bee-ladybug');

  function park(el) {
    el.classList.remove('is-arriving', 'is-landed', 'is-leaving');
  }

  function aim(el) {
    var line = document.querySelector('#typed-code span');
    if (!line) return;
    var from = el.getBoundingClientRect();
    var to = line.getBoundingClientRect();
    el.style.setProperty('--lady-x', Math.round(to.right - from.right) + 'px');
    el.style.setProperty('--lady-y', Math.round(to.top - from.top) + 'px');
  }

  BeeTyper.start({
    root: document.querySelector('.code-window'),
    out: document.getElementById('typed-code'),
    badge: document.getElementById('typed-badge'),
    broken: 'colr: red;',
    fixed: 'color: red;',
    onBeforeBug: function (next, api) {
      if (!bug) {
        next();
        return;
      }
      park(bug);
      aim(bug);
      bug.classList.add('is-arriving');
      api.wait(700, function () {
        bug.classList.remove('is-arriving');
        bug.classList.add('is-landed');
        next();
      });
    },
    onBeforeFix: function (next, api) {
      if (!bug) {
        next();
        return;
      }
      bug.classList.remove('is-landed');
      bug.classList.add('is-leaving');
      api.wait(600, function () {
        park(bug);
        next();
      });
    }
  });
})();
