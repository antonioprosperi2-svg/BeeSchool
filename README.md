# 🐝 BeeSchool
[English](README.md) · [Italiano](README.it.md)

🐝 Part of the [[BeeEcosistema](https://antonioprosperi2-svg.github.io/BeeSchool/)]: BeeSchool · BeeEngine JS · BeeLadybug

![BeeSchool](assets/beeschool-banner.jpg)

**Learn by breaking and fixing.** BeeSchool is a hands-on learning site for beginners and young developers.
You copy small examples, run them, break them on purpose, and then fix them to understand what really happens.

👉 **Try it live:** [antonioprosperi2-svg.github.io/BeeSchool](https://antonioprosperi2-svg.github.io/BeeSchool/)

## Current scope

**What it does now:** short HTML, CSS, and JavaScript lessons you can solve in the browser, plus a playground demo. Finished lessons are remembered on this computer.
**What it does NOT do yet:** accounts, a full multi-language course, or running Python or Rust inside the page (those are planned later).

## How to use

Open `index.html` in your browser, or use the GitHub Pages site. Nothing to install.

1. Pick **HTML**, **CSS**, or **JavaScript**.
2. Open a lesson and edit the code. The preview updates while you type.
3. Press **Check**. You get a Bravo when it works, or a hint when it does not.
4. After three checks that still need work, **Show solution** unlocks.
5. Finished lessons get a check mark on this computer (saved in the browser).

**Playground** on the home page opens the original demo. You can still open each lesson's `start/index.html` on its own.

## Topic lists

The home page stays honey and cocoa. Each topic list can have its own accent, in its own CSS and JS files, without changing the shared `styles.css`.

| List | Look |
|---|---|
| [HTML](lessons/html/index.html) | Muted orange. Tags fall and stack into a page skeleton. A ladybug lands on `<buton>` and the line is fixed to `<button>`. |
| [CSS](lessons/css/index.html) | Muted blue. Drops of color fall and paint a grey box. A ladybug lands on `colr: red;` and the line is fixed to `color: red;`. |

The typing loop lives in `bee-typer.js`. With reduced motion, the animations stop and the fixed code is shown at once. The JavaScript list still uses the shared styles.

## 📁 Project structure

| Path | What it is |
|---|---|
| `index.html`, `home.css`, `home.js`, `bee-typer.js` | The home page (honey theme, typing code, flying bees) and the shared typing loop |
| `lessons/html/html-page.css`, `lessons/html/html-page.js` | HTML list: orange theme, falling tags, ladybug |
| `lessons/css/css-page.css`, `lessons/css/css-page.js` | CSS list: blue theme, falling drops, ladybug |
| `styles.css` | Shared styles for all pages |
| `lessons/` | The lessons: `html/`, `css/`, `javascript/`, each with `start` and `solution` |
| `lesson.html`, `lesson.js`, `progress.js` | The lesson page and the saved progress |
| `playground.html`, `playground.js`, `editor.js` | The playground |
| `assets/` | Images (banner) |

Pure HTML, CSS and JavaScript. No frameworks, no build step.

## 🤝 Contributing

BeeSchool is open source and contributions are welcome, including your own ideas!

- Look at the [issues](https://github.com/antonioprosperi2-svg/BeeSchool/issues), especially the ones labeled `good first issue`.
- Have an idea for a lesson or a feature? Open an issue and let's talk.
- Keep it simple: pure HTML, CSS and vanilla JavaScript, no libraries.

## 🐝 The Bee Ecosystem

| Project | What it does |
|---|---|
| 🎓 [BeeSchool](https://antonioprosperi2-svg.github.io/BeeSchool/) | Learn HTML, CSS and JavaScript by breaking and fixing code |
| 🐝 [BeeEngine JS](https://github.com/antonioprosperi2-svg/BeeEngine-V2.5.0) | Modular 2D game engine for HTML5 Canvas |
| 🐞 [BeeLadybug](https://wordpress.org/plugins/beeladybug/) | DOM and CSS inspector, also as a WordPress plugin |

## License

See [LICENSE](LICENSE).