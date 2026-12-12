/* In-browser lessons. Classic script (no modules) so it works on GitHub Pages and from a local file.
   Starter and solution text is copied from each lesson's start/ and solution/ files.
   Spoilers in starter comments are left out. Those folders are not changed. */
(function () {
  window.BEESCHOOL_LESSONS = [
    {
      id: 'html-01-fix-the-button',
      topic: 'html',
      title: 'Fix the button',
      task: 'The button should be gold (#ffc107), and a click should change its words.\nFind the bugs and make the button say Fixed!',
      starter: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Fix the button</title>\n  <style>\n    body {\n      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;\n      background: #0d1117;\n      color: #e6edf3;\n      min-height: 100vh;\n      margin: 0;\n      display: grid;\n      place-items: center;\n    }\n    button {\n      background: gray;\n      color: #0d1117;\n      padding: 15px 30px;\n      font-size: 18px;\n      border: none;\n      border-radius: 10px;\n      cursor: pointer;\n    }\n  </style>\n</head>\n<body>\n  <button id="bee">Click me</button>\n\n  <script>\n    const btn = document.getElementById(\'be\');\n    btn.addEventListener(\'click\', () => {\n      btn.textContent = \'Fixed! 🐝\';\n    });\n  </script>\n</body>\n</html>\n',
      check: function (doc) {
        var btn = doc.querySelector('button');
        if (!btn || !doc.defaultView) return false;
        var bg = String(doc.defaultView.getComputedStyle(btn).backgroundColor || '')
          .replace(/\s+/g, '')
          .toLowerCase();
        var gold = bg === 'rgb(255,193,7)' || bg === 'rgba(255,193,7,1)';
        if (!gold) return false;
        var before = btn.textContent || '';
        btn.click();
        var after = btn.textContent || '';
        return after.indexOf('Fixed!') !== -1 && after !== before;
      },
      hints: [
        'Two things are wrong: the button color, and a name in the script.',
        'Gold here is #ffc107. The script looks up an id. Compare that id with the button.',
        'Set the button background to #ffc107. Change getElementById(\'be\') to getElementById(\'bee\').'
      ],
      solution: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Fix the button - solution</title>\n  <style>\n    body {\n      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;\n      background: #0d1117;\n      color: #e6edf3;\n      min-height: 100vh;\n      margin: 0;\n      display: grid;\n      place-items: center;\n    }\n    button {\n      background: #ffc107;\n      color: #0d1117;\n      padding: 15px 30px;\n      font-size: 18px;\n      border: none;\n      border-radius: 10px;\n      cursor: pointer;\n    }\n  </style>\n</head>\n<body>\n  <button id="bee">Click me</button>\n\n  <script>\n    const btn = document.getElementById(\'bee\');\n    btn.addEventListener(\'click\', () => {\n      btn.textContent = \'Fixed! 🐝\';\n    });\n  </script>\n</body>\n</html>\n'
    },
    {
      id: 'css-01-fix-the-color',
      topic: 'css',
      title: 'Fix the color',
      task: 'The title should be gold (#ffc107).\nFix the CSS so the title uses that color.',
      starter: '<!DOCTYPE html>\n<html lang="en">\n\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Fix the color</title>\n  <style>\n    body {\n      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;\n      background: #0d1117;\n      color: #e6edf3;\n      min-height: 100vh;\n      margin: 0;\n      display: grid;\n      place-items: center;\n    }\n\n    .card {\n      background: #161b22;\n      border: 1px solid #30363d;\n      border-radius: 14px;\n      padding: 24px 32px;\n      text-align: center;\n    }\n\n    .title {\n      colour: #ffc107;\n      font-size: 2rem;\n      margin: 0 0 8px;\n    }\n\n    .note {\n      color: #8b949e;\n      margin: 0;\n    }\n  </style>\n</head>\n\n<body>\n  <div class="card">\n    <h1 class="title">BeeSchool</h1>\n    <p class="note">Make this title gold.</p>\n  </div>\n</body>\n\n</html>\n',
      check: function (doc) {
        var title = doc.querySelector('.title') || doc.querySelector('h1');
        if (!title || !doc.defaultView) return false;
        var color = String(doc.defaultView.getComputedStyle(title).color || '')
          .replace(/\s+/g, '')
          .toLowerCase();
        return color === 'rgb(255,193,7)' || color === 'rgba(255,193,7,1)';
      },
      hints: [
        'Look at the CSS rule that styles the title.',
        'The title needs color set to #ffc107. Check the spelling of the property name.',
        'In the .title rule, write color: #ffc107; so the title turns gold.'
      ],
      solution: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Fix the color - solution</title>\n  <style>\n    body {\n      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;\n      background: #0d1117;\n      color: #e6edf3;\n      min-height: 100vh;\n      margin: 0;\n      display: grid;\n      place-items: center;\n    }\n    .card {\n      background: #161b22;\n      border: 1px solid #30363d;\n      border-radius: 14px;\n      padding: 24px 32px;\n      text-align: center;\n    }\n    .title {\n      color: #ffc107;\n      font-size: 2rem;\n      margin: 0 0 8px;\n    }\n    .note {\n      color: #8b949e;\n      margin: 0;\n    }\n  </style>\n</head>\n<body>\n  <div class="card">\n    <h1 class="title">BeeSchool</h1>\n    <p class="note">Make this title gold.</p>\n  </div>\n</body>\n</html>\n'
    },
    {
      id: 'javascript-01-fix-the-array',
      topic: 'javascript',
      title: 'Fix the array',
      task: 'The page should show all three bees: Maya, Buzz, and Luna.\nFind the bug in the list code and fix it.',
      starter: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Fix the array</title>\n  <style>\n    body {\n      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;\n      background: #0d1117;\n      color: #e6edf3;\n      min-height: 100vh;\n      margin: 0;\n      display: grid;\n      place-items: center;\n      text-align: center;\n    }\n    .box {\n      background: #161b22;\n      border: 1px solid #30363d;\n      border-radius: 14px;\n      padding: 24px 32px;\n    }\n    h1 { color: #ffc107; margin-top: 0; }\n    #result { font-size: 1.1rem; }\n  </style>\n</head>\n<body>\n  <div class="box">\n    <h1>Bee list</h1>\n    <p id="result">Loading...</p>\n  </div>\n\n  <script>\n    const bees = [\'Maya\', \'Buzz\', \'Luna\'];\n\n    const names = bees.slice(1).join(\', \');\n    document.getElementById(\'result\').textContent = \'Bees: \' + names;\n  </script>\n</body>\n</html>\n',
      check: function (doc) {
        var el = doc.getElementById('result') || doc.body;
        if (!el) return false;
        var text = el.textContent || '';
        return text.indexOf('Maya') !== -1 && text.indexOf('Buzz') !== -1 && text.indexOf('Luna') !== -1;
      },
      hints: [
        'The list is missing one bee. Look at the line that cuts the array.',
        'Arrays start at index 0. Starting at 1 skips Maya.',
        'Change slice(1) to slice(0) so Maya, Buzz, and Luna all show.'
      ],
      solution: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Fix the array - solution</title>\n  <style>\n    body {\n      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;\n      background: #0d1117;\n      color: #e6edf3;\n      min-height: 100vh;\n      margin: 0;\n      display: grid;\n      place-items: center;\n      text-align: center;\n    }\n    .box {\n      background: #161b22;\n      border: 1px solid #30363d;\n      border-radius: 14px;\n      padding: 24px 32px;\n    }\n    h1 { color: #ffc107; margin-top: 0; }\n    #result { font-size: 1.1rem; }\n  </style>\n</head>\n<body>\n  <div class="box">\n    <h1>Bee list</h1>\n    <p id="result">Loading...</p>\n  </div>\n\n  <script>\n    const bees = [\'Maya\', \'Buzz\', \'Luna\'];\n\n    // Fixed: start at index 0 to include every bee.\n    const names = bees.slice(0).join(\', \');\n    document.getElementById(\'result\').textContent = \'Bees: \' + names;\n  </script>\n</body>\n</html>\n'
    }
  ];
})();
