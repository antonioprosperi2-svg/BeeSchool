/* Shared live preview. The iframe stays sandboxed with allow-scripts only. */
(function () {
  'use strict';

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

  function create(iframe) {
    var shownHtml = '';
    var renderGen = 0;
    var renderChain = Promise.resolve();
    var previewTimer = 0;

    function renderNow(code, force) {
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
          iframe.removeEventListener('load', onload);
          resolve(ok);
        }
        function onload() { finish(true); }
        var timer = window.setTimeout(function () { finish(false); }, 2000);
        iframe.addEventListener('load', onload);
        iframe.srcdoc = docHtml;
      });
    }

    function render(code, force) {
      var job = renderChain.then(function () {
        return renderNow(code, force);
      });
      renderChain = job.then(function () { return undefined; }, function () { return undefined; });
      return job;
    }

    function cancel() {
      window.clearTimeout(previewTimer);
    }

    function schedule(code) {
      cancel();
      previewTimer = window.setTimeout(function () {
        render(code, false);
      }, 250);
    }

    return { render: render, schedule: schedule, cancel: cancel };
  }

  function bindTab(textarea, onChange) {
    textarea.addEventListener('keydown', function (event) {
      if (event.key !== 'Tab' || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      var start = textarea.selectionStart;
      var end = textarea.selectionEnd;
      var value = textarea.value;
      textarea.value = value.slice(0, start) + '  ' + value.slice(end);
      textarea.selectionStart = textarea.selectionEnd = start + 2;
      if (onChange) onChange();
    });
  }

  window.BeePreview = { create: create, bindTab: bindTab };
})();
