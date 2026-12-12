/* Lesson page: editor, live preview, check, hints, solution unlock, and autosave. */
(function () {
  'use strict';

  var codeEl = document.getElementById('code');
  var preview = document.getElementById('preview');
  var checkBtn = document.getElementById('check');
  var resetBtn = document.getElementById('reset');
  var showBtn = document.getElementById('show-solution');
  var nextLink = document.getElementById('next-lesson');
  var taskText = document.getElementById('task-text');
  var lessonTitle = document.getElementById('lesson-title');
  var lessonUi = document.getElementById('lesson-ui');
  var missing = document.getElementById('missing');
  var backLink = document.getElementById('back-lessons');
  var doneFlag = document.getElementById('done-flag');
  var solutionHelp = document.getElementById('solution-help');
  var nextHelp = document.getElementById('next-help');
  var feedback = document.getElementById('feedback');
  var restoredNote = document.getElementById('restored-note');
  var popup = document.getElementById('popup');
  var popupLead = document.getElementById('popup-lead');
  var popupError = document.getElementById('popup-error');
  var popupMessage = document.getElementById('popup-message');
  var popupClose = document.getElementById('popup-close');
  var confirmDialog = document.getElementById('confirm');
  var confirmLead = document.getElementById('confirm-lead');
  var confirmYes = document.getElementById('confirm-yes');
  var confirmNo = document.getElementById('confirm-no');

  var lesson = null;
  var fails = 0;
  var busy = false;
  var pendingToken = '';
  var pendingTimer = 0;
  var saveTimer = 0;
  var focusOnClose = null;
  var restored = false;
  var confirmClosing = false;
  var previewApi = window.BeePreview.create(preview);

  function draftKey() {
    return 'beeschool-code:' + lesson.id;
  }

  function readDraft() {
    if (!lesson) return null;
    try {
      return localStorage.getItem(draftKey());
    } catch (err) {
      return null;
    }
  }

  function saveDraftNow() {
    window.clearTimeout(saveTimer);
    if (!lesson) return;
    try {
      if (codeEl.value === lesson.starter) localStorage.removeItem(draftKey());
      else localStorage.setItem(draftKey(), codeEl.value);
    } catch (err) {}
  }

  function scheduleSave() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveDraftNow, 400);
  }

  function onEdit() {
    previewApi.schedule(codeEl.value);
    scheduleSave();
  }

  function findLesson(id) {
    var list = window.BEESCHOOL_LESSONS || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return { lesson: list[i], index: i, list: list };
    }
    return null;
  }

  function nextInTopic(found) {
    var list = found.list;
    var topic = found.lesson.topic;
    for (var i = found.index + 1; i < list.length; i++) {
      if (list[i].topic === topic) return list[i];
    }
    return null;
  }

  function plainError(message) {
    if (!message) return '';
    var m = String(message);
    if (/^The preview /.test(m)) return m;
    if (/SyntaxError|Unexpected token|Unexpected end|Invalid or unexpected token/i.test(m)) {
      return 'There is a typo in the code. Check quotes, brackets, and parentheses.';
    }
    if (/is not defined/i.test(m)) {
      return 'The code uses a name that does not exist. Check the spelling.';
    }
    if (/null|undefined/i.test(m)) {
      return 'The script tried to use an element it could not find. Check that the id in the script matches the id in the HTML.';
    }
    if (/is not a function/i.test(m)) {
      return 'The script tried to call something that is not a function. Check the spelling of that name.';
    }
    var clean = m.replace(/^Uncaught\s+/i, '').replace(/\s+/g, ' ').trim();
    if (clean.length > 180) clean = clean.slice(0, 180) + '\u2026';
    return 'The page script hit a problem: ' + clean;
  }

  function isOpen(dialog) {
    return !!(dialog && (dialog.open || dialog.hasAttribute('open')));
  }

  function restoreFocus() {
    if (restored) return;
    restored = true;
    var el = focusOnClose;
    focusOnClose = null;
    if (el && typeof el.focus === 'function') el.focus();
  }

  function closePopup() {
    if (typeof popup.close === 'function' && popup.open) {
      popup.close();
      return;
    }
    if (popup.hasAttribute('open')) {
      popup.removeAttribute('open');
      restoreFocus();
    }
  }

  function showPopup(options) {
    restored = false;
    focusOnClose = options.focusAfter || document.activeElement;
    popupLead.textContent = options.title;
    if (options.error) {
      popupError.hidden = false;
      popupError.textContent = options.error;
    } else {
      popupError.hidden = true;
      popupError.textContent = '';
    }
    popupMessage.textContent = options.message || '';
    var spoken = options.title;
    if (options.error) spoken += '. ' + options.error;
    if (options.message) spoken += '. ' + options.message;
    popup.setAttribute('aria-label', spoken);
    if (typeof popup.showModal === 'function') {
      if (!popup.open) popup.showModal();
    } else {
      popup.setAttribute('open', '');
    }
    popupLead.focus();
  }

  function closeConfirm(accepted) {
    if (confirmClosing || !isOpen(confirmDialog)) return;
    confirmClosing = true;
    if (typeof confirmDialog.close === 'function' && confirmDialog.open) confirmDialog.close();
    else confirmDialog.removeAttribute('open');
    confirmClosing = false;
    if (!accepted) {
      if (focusOnClose && focusOnClose.focus) focusOnClose.focus();
      return;
    }
    codeEl.value = lesson.starter;
    saveDraftNow();
    restoredNote.hidden = true;
    previewApi.render(lesson.starter, true);
    codeEl.focus();
  }

  function updateSolutionHelp() {
    if (fails >= 3) {
      showBtn.disabled = false;
      solutionHelp.textContent = 'Show solution is unlocked. It replaces the code in the editor.';
      return;
    }
    var left = 3 - fails;
    solutionHelp.textContent = 'Show solution unlocks after ' + left +
      ' more check' + (left === 1 ? '' : 's') + ' that still need work.';
  }

  function failAttempt(scriptError) {
    fails += 1;
    updateSolutionHelp();
    var hintIndex = Math.min(fails - 1, lesson.hints.length - 1);
    var hint = 'Hint ' + (hintIndex + 1) + ' of ' + lesson.hints.length + ': ' + lesson.hints[hintIndex];
    if (fails >= 3) hint += ' Show solution is unlocked.';
    var errorText = plainError(scriptError);
    feedback.hidden = false;
    feedback.textContent = errorText ? (errorText + ' ' + hint) : hint;
    showPopup({
      title: 'Not yet',
      error: errorText,
      message: hint,
      focusAfter: checkBtn
    });
  }

  function succeed() {
    if (window.BeeProgress) window.BeeProgress.mark(lesson.id);
    doneFlag.hidden = false;
    feedback.hidden = true;
    showPopup({
      title: 'Bravo! 🐝',
      error: '',
      message: 'You fixed this lesson. Nice work.',
      focusAfter: nextLink
    });
  }

  function askCheck() {
    var token = String(Date.now()) + '-' + String(Math.random()).slice(2);
    pendingToken = token;
    window.clearTimeout(pendingTimer);
    pendingTimer = window.setTimeout(function () {
      if (pendingToken !== token) return;
      pendingToken = '';
      busy = false;
      checkBtn.disabled = false;
      failAttempt('The preview did not answer. The code may be stuck in a loop.');
    }, 1500);
    try {
      preview.contentWindow.postMessage({
        type: 'beeschool-check',
        token: token,
        fn: lesson.check.toString()
      }, '*');
    } catch (err) {
      window.clearTimeout(pendingTimer);
      pendingToken = '';
      busy = false;
      checkBtn.disabled = false;
      failAttempt('The preview could not be checked.');
    }
  }

  function onCheck() {
    if (!lesson || busy) return;
    busy = true;
    checkBtn.disabled = true;
    previewApi.cancel();
    saveDraftNow();
    previewApi.render(codeEl.value, true).then(function (ready) {
      if (!ready) {
        busy = false;
        checkBtn.disabled = false;
        failAttempt('The preview did not finish loading. The code may be stuck in a loop.');
        return;
      }
      askCheck();
    });
  }

  function onReset() {
    if (!lesson || isOpen(confirmDialog)) return;
    focusOnClose = resetBtn;
    confirmLead.textContent = 'Reset this lesson?';
    if (typeof confirmDialog.showModal === 'function' && !confirmDialog.open) confirmDialog.showModal();
    else confirmDialog.setAttribute('open', '');
    confirmLead.focus();
  }

  function onShowSolution() {
    if (!lesson || showBtn.disabled) return;
    codeEl.value = lesson.solution;
    saveDraftNow();
    previewApi.render(lesson.solution, true);
    codeEl.focus();
  }

  window.addEventListener('message', function (event) {
    if (!preview.contentWindow || event.source !== preview.contentWindow) return;
    var data = event.data;
    if (!data || data.type !== 'beeschool-result' || data.token !== pendingToken) return;
    window.clearTimeout(pendingTimer);
    pendingToken = '';
    busy = false;
    checkBtn.disabled = false;
    if (data.ok) succeed();
    else failAttempt(data.error || '');
  });

  popup.addEventListener('close', restoreFocus);
  popup.addEventListener('click', function (event) {
    if (event.target === popup) closePopup();
  });
  popupClose.addEventListener('click', closePopup);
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
    if (isOpen(confirmDialog)) {
      event.preventDefault();
      closeConfirm(false);
      return;
    }
    if (isOpen(popup)) {
      event.preventDefault();
      closePopup();
      return;
    }
    if (event.target === codeEl && checkBtn) checkBtn.focus();
  });

  window.BeePreview.bindTab(codeEl, onEdit);
  codeEl.addEventListener('input', onEdit);
  window.addEventListener('pagehide', saveDraftNow);
  checkBtn.addEventListener('click', onCheck);
  resetBtn.addEventListener('click', onReset);
  showBtn.addEventListener('click', onShowSolution);

  function showMissing() {
    lessonUi.hidden = true;
    missing.hidden = false;
    lessonTitle.textContent = 'Lesson not found';
    document.title = 'Lesson not found \u00b7 BeeSchool';
    var skip = document.querySelector('.skip');
    if (skip) {
      skip.href = '#missing';
      skip.textContent = 'Skip to message';
    }
  }

  function boot() {
    var params = new URLSearchParams(window.location.search);
    var found = findLesson(params.get('id'));
    if (!found) {
      showMissing();
      return;
    }
    lesson = found.lesson;
    var next = nextInTopic(found);
    var topicHref = 'lessons/' + lesson.topic + '/index.html';
    document.title = lesson.title + ' \u00b7 BeeSchool';
    lessonTitle.textContent = lesson.title;
    taskText.textContent = lesson.task;
    backLink.hidden = false;
    backLink.href = topicHref;
    var saved = readDraft();
    if (saved !== null && saved !== lesson.starter) {
      codeEl.value = saved;
      restoredNote.hidden = false;
    } else {
      codeEl.value = lesson.starter;
    }
    if (window.BeeProgress && window.BeeProgress.has(lesson.id)) doneFlag.hidden = false;
    if (next) {
      nextLink.href = 'lesson.html?id=' + encodeURIComponent(next.id);
      nextLink.textContent = 'Next lesson';
    } else {
      nextLink.href = topicHref;
      nextLink.textContent = 'Back to lessons';
      nextHelp.hidden = false;
    }
    updateSolutionHelp();
    previewApi.render(codeEl.value, false);
  }

  boot();
})();
