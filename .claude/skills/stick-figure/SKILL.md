---
name: stick-figure
description: Crea disegni, vignette, fumetti e video animati con omini stilizzati (stick figure). Immagini in SVG e PNG, animazioni in MP4 e GIF. Da usare quando l'utente chiede omini stilizzati, stickman, personaggi a bastoncino, una storia o una spiegazione raccontata con omini.
argument-hint: "[immagine o video] [cosa succede] [testo] [formato]"
---

# Omini stilizzati

Richiesta: $ARGUMENTS

Rispondi nella lingua dell'utente. Usa gli script di esportazione della skill
`minimalistic-graphic`, che deve trovarsi nella cartella accanto a questa.

## 1. Capire la richiesta

Serve solo sapere cosa succede nella scena. Se manca, chiedilo con una sola
domanda e fermati. Fai un video se l'utente parla di video, animazione, reel o
GIF; altrimenti un'immagine. Formati predefiniti: immagine 1080×1080, video
verticale 1080×1920, video orizzontale 1920×1080.

Usa i testi dell'utente parola per parola. Se chiede una storia senza darne i
testi, puoi scrivere battute brevi; non inventare dati o fatti.

## 2. Scrivere le scene

Elenca le scene, una frase ciascuna: chi fa cosa e quale emozione si vede. Una
sola azione per scena. Per una vignetta basta il momento più espressivo; per un
fumetto usa 2-4 riquadri; per un video 1-5 scene da 3-5 secondi.

## 3. Disegnare gli omini

Leggi `${CLAUDE_SKILL_DIR}/modello.svg` e riusa la sua struttura: gruppi annidati
per anca, ginocchio, spalla e gomito, così ruotando un arto si muove anche ciò
che vi è attaccato. Per un'immagine togli le animazioni e assegna a ogni
articolazione una posa fissa, con `style="transform:rotate(...)"`.

- **Proporzioni:** uguali in tutte le scene. Per ingrandire usa `scale` sull'intero omino.
- **Angoli** (omino rivolto a destra): negativo = arto in avanti, positivo =
  indietro. Il ginocchio si piega solo in positivo, il gomito solo in negativo.
  Per guardare a sinistra usa `scale(-1,1)` sull'omino, mai sul testo.
- **Braccia alzate:** non devono attraversare la testa. Tieni la spalla entro
  ±115° e piega il gomito fino a 55° nello stesso verso. In una posa frontale
  il braccio sinistro è lo specchio del destro: spalla e gomito positivi.
- **Appoggio:** almeno un piede tocca terra, salvo salti o cadute. Se pieghi le
  gambe, abbassa il bacino di conseguenza.
- **Emozione:** prima con la posa: busto e testa inclinati, braccia alte o cadenti.
  Aggiungi occhi e bocca solo se servono, con pochi tratti.
- **Più personaggi:** distinguili con un solo dettaglio o colore, costante.
- **Scena:** sfondo chiaro, linee scure dello stesso spessore, un solo colore
  d'accento e solo gli oggetti necessari all'azione.
- **Testo:** fumetti e didascalie brevi, leggibili, mai sopra i personaggi.
  L'SVG non va a capo da solo: usa `<tspan>`.

Non riprodurre personaggi protetti da copyright.

## 4. Animare (solo video)

Usa `@keyframes` CSS nello stesso SVG. Niente JavaScript: l'esportazione non lo segue.

- **Camminata:** parti dal modello. Lo spostamento deve corrispondere alla
  falcata (288 px per ciclo, moltiplicati per la scala), altrimenti i piedi slittano.
- **Catene di animazioni** sulla stessa articolazione: la prima con `backwards`,
  le successive con `forwards`, e ogni `from` uguale alla posa in cui finisce la
  precedente. Nessun intervallo vuoto tra l'una e l'altra: l'arto scatterebbe
  alla posa base. Con `both` sulle successive la prima non si vedrebbe.
- **Naturalezza:** un piccolo movimento contrario prima delle azioni forti,
  articolazioni leggermente sfalsate, una pausa dopo ogni azione.
- **Più scene:** un gruppo per scena, mostrato e nascosto con stacchi netti di
  `opacity` (`steps(1)`), senza sovrapposizioni.
- **Lettura:** ogni testo resta il tempo di leggerlo due volte. Il primo
  fotogramma non è vuoto e l'ultimo resta fermo almeno 1 secondo.
- **Video verticali:** niente di importante nel 15% in alto e nel 20% in basso.

## 5. Esportare e controllare

Salva in `grafiche/<nome-breve>.svg`, senza sovrascrivere file esistenti, salvo
quando stai modificando proprio quel disegno.

```bash
S="${CLAUDE_SKILL_DIR}/../minimalistic-graphic/scripts"
node "$S/render.js" grafiche/<nome>.svg                                # PNG
node "$S/video.js" grafiche/<nome>.svg grafiche/<nome>.mp4 --durata 6  # MP4, o .gif
```

Il video è muto; aggiungi `--audio <file>` solo con un file fornito dall'utente.
Servono Playwright con Chromium e, per i video, `ffmpeg`. Se mancano, consegna
l'SVG e di' cosa non è stato creato o verificato.

Guarda davvero il risultato: il PNG, oppure un provino del video salvato in una
cartella temporanea (per video lunghi, più provini con `-ss`):

```bash
ffmpeg -loglevel error -y -i grafiche/<nome>.mp4 -vf "fps=4,scale=320:-1,tile=6x4" -frames:v 1 <temp>/provino.png
```

Controlla: arti staccati, ginocchia o gomiti al contrario, piedi che slittano o
non toccano terra, scatti tra un'animazione e l'altra, testo tagliato, azione
comprensibile senza spiegazioni. Correggi ed esporta di nuovo finché è a posto.

## 6. Consegnare

Mostra il PNG o il video (con lo strumento di invio file, se c'è) e indica il
percorso dell'SVG. In due righe: cosa succede e le scelte fatte. Fai commit solo
se richiesto.
