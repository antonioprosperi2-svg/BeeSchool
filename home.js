/* Homepage typing story. Timing and text live in BeeTyper defaults. */
(function () {
  'use strict';

  if (!window.BeeTyper) return;

  BeeTyper.start({
    root: document.querySelector('.code-window'),
    out: document.getElementById('typed-code'),
    badge: document.getElementById('typed-badge'),
    broken: '<buton>Click me</buton>',
    fixed: '<button>Click me</button>'
  });
})();
