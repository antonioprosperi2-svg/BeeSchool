# 🐝 BeeSchool
[English](README.md) · [Italiano](README.it.md)

🐝 Fa parte dell'[[BeeEcosistema](https://antonioprosperi2-svg.github.io/BeeSchool/)]: BeeSchool · BeeEngine JS · BeeLadybug

![BeeSchool](assets/beeschool-banner.jpg)

**Impara rompendo e riparando.** BeeSchool è un sito pratico per principianti e giovani sviluppatori.
Copi piccoli esempi, li esegui, li rompi apposta e poi li ripari per capire cosa succede davvero.

👉 **Provalo online:** [antonioprosperi2-svg.github.io/BeeSchool](https://antonioprosperi2-svg.github.io/BeeSchool/)

## Cosa fa oggi

**Cosa fa adesso:** brevi lezioni di HTML, CSS e JavaScript da risolvere nel browser, più una demo playground. Le lezioni finite vengono ricordate su questo computer.
**Cosa NON fa ancora:** account, un corso completo in più linguaggi, o eseguire Python e Rust nella pagina (sono previsti più avanti).

## Come si usa

Apri `index.html` nel browser, oppure usa il sito su GitHub Pages. Non c'è niente da installare.

1. Scegli **HTML**, **CSS** o **JavaScript**.
2. Apri una lezione e modifica il codice. L'anteprima si aggiorna mentre scrivi.
3. Premi **Check**. Se funziona ricevi un Bravo, altrimenti un suggerimento.
4. Dopo tre controlli non riusciti si sblocca **Show solution**.
5. Le lezioni finite ricevono una spunta su questo computer (salvata nel browser).

Il **Playground** nella home apre la demo originale. Puoi anche aprire da solo il file `start/index.html` di ogni lezione.

## Elenchi degli argomenti

La home resta miele e cacao. Ogni elenco può avere un accento suo, in file CSS e JS solo per quella pagina, senza toccare `styles.css`.

| Elenco | Aspetto |
|---|---|
| [HTML](lessons/html/index.html) | Arancione tenue. I tag cadono e formano lo scheletro di una pagina. Una coccinella si posa su `<buton>` e la riga diventa `<button>`. |
| [CSS](lessons/css/index.html) | Blu tenue. Gocce di colore cadono e dipingono un riquadro grigio. Una coccinella si posa su `colr: red;` e la riga diventa `color: red;`. |

Il ciclo di scrittura sta in `bee-typer.js`. Con il movimento ridotto le animazioni si fermano e si vede subito il codice corretto. L'elenco JavaScript usa ancora gli stili condivisi.

## 📁 Struttura del progetto

| Percorso | Cos'è |
|---|---|
| `index.html`, `home.css`, `home.js`, `bee-typer.js` | La home (tema miele, codice che si scrive, api che volano) e il ciclo di scrittura condiviso |
| `lessons/html/html-page.css`, `lessons/html/html-page.js` | Elenco HTML: tema arancione, tag che cadono, coccinella |
| `lessons/css/css-page.css`, `lessons/css/css-page.js` | Elenco CSS: tema blu, gocce che cadono, coccinella |
| `styles.css` | Stili condivisi da tutte le pagine |
| `lessons/` | Le lezioni: `html/`, `css/`, `javascript/`, ognuna con `start` e `solution` |
| `lesson.html`, `lesson.js`, `progress.js` | La pagina della lezione e i progressi salvati |
| `playground.html`, `playground.js`, `editor.js` | Il playground |
| `assets/` | Immagini (banner) |

HTML, CSS e JavaScript puri. Niente framework, niente build.

## 🤝 Contribuire

BeeSchool è open source e i contributi sono benvenuti, anche con idee tue!

- Guarda le [issue](https://github.com/antonioprosperi2-svg/BeeSchool/issues), soprattutto quelle con l'etichetta `good first issue`.
- Hai un'idea per una lezione o una funzione? Apri una issue e ne parliamo.
- Teniamolo semplice: HTML, CSS e JavaScript puri, niente librerie.

## 🐝 L'ecosistema Bee

| Progetto | Cosa fa |
|---|---|
| 🎓 [BeeSchool](https://antonioprosperi2-svg.github.io/BeeSchool/) | Impara HTML, CSS e JavaScript rompendo e riparando il codice |
| 🐝 [BeeEngine JS](https://github.com/antonioprosperi2-svg/BeeEngine-V2.5.0) | Motore 2D modulare per giochi su Canvas HTML5 |
| 🐞 [BeeLadybug](https://wordpress.org/plugins/beeladybug/) | Ispettore di DOM e CSS, anche come plugin WordPress |

## Licenza

Vedi [LICENSE](LICENSE).