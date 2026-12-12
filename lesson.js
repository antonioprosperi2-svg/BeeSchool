/* Lesson page: editor, live preview, check, hints, and solution unlock. */
(function () {
  'use strict';

  var TOPIC_NAMES = { html: 'HTML', css: 'CSS', javascript: 'JavaScript' };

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
  var topicLink = document.getElementById('topic-link');
  var doneFlag = document.getElementById('done-flag');
  var solutionHelp = document.getElementById('solution-help');
  var nextHelp = document.getElementById('next-help');
  var feedback = document.getElementById('feedback');
  var popup = document.getElementById('popup');
  var popupLead = document.getElementById('popup-lead');
  var popupError = document.getElementById('popup-error');
  var popupMessage = document.getElementById('popup-message');
  var popupClose = document.getElementById('popup-close');

  var lesson = null;
  var fails = 0;
  var shownHtml = '';
  var renderGen = 0;
  var renderChain = Promise.resolve();
  var busy = false;
  var previewTimer = 0;
  var pendingToken = '';
  var pendingTimer = 0;
  var focusOnClose = null;
  var restored = false;

  function findLesson(id) {
    var list = window.BEESCHOOL_LESSONS || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return { lesson: list[i], index: i, list: list };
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

  function bridgeSource() {
    return '<script>' +
      'window.addEventListener("error",function(event){' +
      'if(event&&event.message)window.__beeError=event.message;' +
      '},true);' +
      'window.addEventListener("message",function(event){' +
      'var data=event.data||{};' +
      'if(!data||data.type!=="beeschool-check")return;' +
      'var ok=false;var error=window.__beeError||"";' +
      'try{var check=new Function("return ("+data.fn+")")();ok=!!check(document);}' +
      'catch(err){ok=false;error=(err&&err.message)?err.message:String(err);}' +
      'parent.postMessage({type:"beeschool-result",token:data.token,ok:ok,error:error},"*");' +
      '});' +
      '<' + '/script>';
  }

  function inject(html) {
    var bridge = bridgeSource();
    if (/<head[^>]*>/i.test(html)) {
      return html.replace(/<head[^>]*>/i, function (tag) { return tag + bridge; });
    }
    return bridge + html;
  }

  function renderPreviewNow(code, force) {
    var html = inject(code);
    if (!force && html === shownHtml) return Promise.resolve(true);
    var gen = ++renderGen;
    shownHtml = html;
    var docHtml = html;
    if (force) {
      docHtml = html.replace(/<head[^>]*>/i, function (tag) {
        return tag + '<!-- ' + gen + ' -->';
      });
      if (docHtml === html) docHtml = '<!-- ' + gen + ' -->' + html;
    }
    return new Promise(function (resolve) {
      var settled = false;
      function finish(ok) {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        preview.removeEventListener('load', onload);
        resolve(ok);
      }
      function onload() { finish(true); }
      var timer = window.setTimeout(function () { finish(false); }, 2000);
      preview.addEventListener('load', onload);
      preview.srcdoc = docHtml;
    });
  }

  function renderPreview(code, force) {
    var job = renderChain.then(function () {
      return renderPreviewNow(code, force);
    });
    renderChain = job.then(function () { return undefined; }, function () { return undefined; });
    return job;
  }

  function schedulePreview() {
    window.clearTimeout(previewTimer);
    previewTimer = window.setTimeout(function () {
      renderPreview(codeEl.value, false);
    }, 250);
  }

  function isPopupOpen() {
    return !!(popup.open || popup.hasAttribute('open'));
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
    var nextFocus = nextLink && nextLink.getAttribute('aria-disabled') !== 'true' ? nextLink : checkBtn;
    showPopup({
      title: 'Bravo! 🐝',
      error: '',
      message: 'You fixed this lesson. Nice work.',
      focusAfter: nextFocus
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
    window.clearTimeout(previewTimer);
    renderPreview(codeEl.value, true).then(function (ready) {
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
    if (!lesson) return;
    codeEl.value = lesson.starter;
    renderPreview(lesson.starter, true);
    codeEl.focus();
  }

  function onShowSolution() {
    if (!lesson || showBtn.disabled) return;
    codeEl.value = lesson.solution;
    renderPreview(lesson.solution, true);
    codeEl.focus();
  }

  function insertSpaces() {
    var start = codeEl.selectionStart;
    var end = codeEl.selectionEnd;
    var value = codeEl.value;
    codeEl.value = value.slice(0, start) + '  ' + value.slice(end);
    codeEl.selectionStart = codeEl.selectionEnd = start + 2;
    schedulePreview();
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

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (isPopupOpen()) {
      event.preventDefault();
      closePopup();
      return;
    }
    if (event.target === codeEl && checkBtn) checkBtn.focus();
  });

  codeEl.addEventListener('keydown', function (event) {
    if (event.key !== 'Tab' || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    insertSpaces();
  });

  codeEl.addEventListener('input', schedulePreview);
  checkBtn.addEventListener('click', onCheck);
  resetBtn.addEventListener('click', onReset);
  showBtn.addEventListener('click', onShowSolution);
  nextLink.addEventListener('click', function (event) {
    if (nextLink.getAttribute('aria-disabled') === 'true') event.preventDefault();
  });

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
    var next = found.list[found.index + 1];
    document.title = lesson.title + ' \u00b7 BeeSchool';
    lessonTitle.textContent = lesson.title;
    taskText.textContent = lesson.task;
    codeEl.value = lesson.starter;
    topicLink.hidden = false;
    topicLink.href = 'lessons/' + lesson.topic + '/index.html';
    topicLink.textContent = TOPIC_NAMES[lesson.topic] || lesson.topic;
    if (window.BeeProgress && window.BeeProgress.has(lesson.id)) doneFlag.hidden = false;
    if (next) {
      nextLink.href = 'lesson.html?id=' + encodeURIComponent(next.id);
    } else {
      nextLink.removeAttribute('href');
      nextLink.setAttribute('aria-disabled', 'true');
      nextLink.classList.add('is-disabled');
      nextLink.tabIndex = -1;
      nextHelp.hidden = false;
    }
    updateSolutionHelp();
    renderPreview(lesson.starter, false);
  }

  boot();
})();
