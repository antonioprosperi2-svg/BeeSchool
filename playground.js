/* Free playground: same editor and sandboxed preview, no checks. */
(function () {
  'use strict';

  var DRAFT_KEY = 'beeschool-code:playground';
  var EXAMPLE = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="UTF-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    '<title>Playground</title>',
    '<style>',
    '  body {',
    '    font-family: system-ui, sans-serif;',
    '    background: #0d1117;',
    '    color: #e6edf3;',
    '    min-height: 100vh;',
    '    margin: 0;',
    '    display: grid;',
    '    place-items: center;',
    '  }',
    '  button {',
    '    background: #ffc107;',
    '    color: #0d1117;',
    '    border: none;',
    '    border-radius: 10px;',
    '    padding: 15px 30px;',
    '    font-size: 18px;',
    '    cursor: pointer;',
    '  }',
    '</style>',
    '</head>',
    '<body>',
    '  <button id="bee">Click me</button>',
    '  <script>',
    "    const btn = document.getElementById('bee');",
    "    btn.addEventListener('click', () => {",
    "      btn.textContent = 'Hello! 🐝';",
    '    });',
    '  </script>',
    '</body>',
    '</html>',
    ''
  ].join('\n');

  var codeEl = document.getElementById('code');
  var preview = document.getElementById('preview');
  var resetBtn = document.getElementById('reset');
  var clearBtn = document.getElementById('clear');
  var restoredNote = document.getElementById('restored-note');
  var confirmDialog = document.getElementById('confirm');
  var confirmLead = document.getElementById('confirm-lead');
  var confirmText = document.getElementById('confirm-text');
  var confirmYes = document.getElementById('confirm-yes');
  var confirmNo = document.getElementById('confirm-no');
  var previewApi = window.BeePreview.create(preview);
  var saveTimer = 0;
  var focusOnClose = null;
  var pendingAction = null;
  var confirmClosing = false;

  function readDraft() {
    try {
      return localStorage.getItem(DRAFT_KEY);
    } catch (err) {
      return null;
    }
  }

  function writeDraft(code) {
    window.clearTimeout(saveTimer);
    try {
      if (code === EXAMPLE) localStorage.removeItem(DRAFT_KEY);
      else localStorage.setItem(DRAFT_KEY, code);
    } catch (err) {}
  }

  function scheduleSave() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(function () {
      writeDraft(codeEl.value);
    }, 400);
  }

  function onEdit() {
    previewApi.schedule(codeEl.value);
    scheduleSave();
  }

  function askConfirm(title, text, yesLabel, action) {
    pendingAction = action;
    confirmLead.textContent = title;
    confirmText.textContent = text;
    confirmYes.textContent = yesLabel;
    focusOnClose = document.activeElement;
    if (typeof confirmDialog.showModal === 'function' && !confirmDialog.open) confirmDialog.showModal();
    else confirmDialog.setAttribute('open', '');
    confirmLead.focus();
  }

  function closeConfirm(accepted) {
    var open = confirmDialog.open || confirmDialog.hasAttribute('open');
    if (confirmClosing || !open) return;
    confirmClosing = true;
    var action = accepted ? pendingAction : null;
    pendingAction = null;
    if (typeof confirmDialog.close === 'function' && confirmDialog.open) confirmDialog.close();
    else confirmDialog.removeAttribute('open');
    confirmClosing = false;
    if (action) action();
    else if (focusOnClose && focusOnClose.focus) focusOnClose.focus();
  }

  function applyCode(code) {
    codeEl.value = code;
    writeDraft(code);
    restoredNote.hidden = true;
    previewApi.render(code, true);
    codeEl.focus();
  }

  window.BeePreview.bindTab(codeEl, onEdit);
  codeEl.addEventListener('input', onEdit);
  window.addEventListener('pagehide', function () { writeDraft(codeEl.value); });

  resetBtn.addEventListener('click', function () {
    askConfirm(
      'Reset the playground?',
      'This brings back the example and deletes your saved code.',
      'Reset',
      function () { applyCode(EXAMPLE); }
    );
  });

  clearBtn.addEventListener('click', function () {
    askConfirm(
      'Clear the editor?',
      'This empties the editor and saves the blank page.',
      'Clear',
      function () { applyCode(''); }
    );
  });

  confirmYes.addEventListener('click', function () { closeConfirm(true); });
  confirmNo.addEventListener('click', function () { closeConfirm(false); });
  confirmDialog.addEventListener('click', function (event) {
    if (event.target === confirmDialog) closeConfirm(false);
  });
  confirmDialog.addEventListener('cancel', function (event) {
    event.preventDefault();
    closeConfirm(false);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (confirmDialog.open || confirmDialog.hasAttribute('open')) {
      event.preventDefault();
      closeConfirm(false);
      return;
    }
    if (event.target === codeEl) resetBtn.focus();
  });

  var saved = readDraft();
  if (saved !== null && saved !== EXAMPLE) {
    codeEl.value = saved;
    restoredNote.hidden = false;
  } else {
    codeEl.value = EXAMPLE;
  }
  previewApi.render(codeEl.value, false);
})();
