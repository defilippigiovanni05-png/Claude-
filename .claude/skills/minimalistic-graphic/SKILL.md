---
name: minimalistic-graphic
description: Crea grafiche e video minimalisti. Immagini (poster, icone, loghi, copertine, post social) in SVG e PNG; video e animazioni (reel, storie, intro, loghi animati, loop) in MP4 e GIF. Da usare quando l'utente chiede una grafica, un'immagine, un video o un'animazione in stile minimal, essenziale o pulito. Non per grafici di dati.
argument-hint: "[immagine o video] [soggetto] [testo] [formato]"
---

# Grafica e video minimalisti

Richiesta: $ARGUMENTS

Rispondi nella lingua dell'utente.

## 1. Capire la richiesta

Serve solo il soggetto. Se manca, chiedilo con una sola domanda e fermati.
Fai un video se l'utente parla di video, animazione, reel, intro, loop o GIF;
altrimenti un'immagine. Per il resto scegli tu e dichiara le scelte alla fine:

| Uso | Dimensioni (px) |
|---|---|
| Post social (predefinito) | 1080×1080 |
| Storia / reel / video verticale (predefinito per i video) | 1080×1920 |
| Copertina / banner | 1600×900 |
| Video orizzontale | 1920×1080 |
| Poster | 1200×1600 |
| Icona / logo | 512×512, sfondo trasparente se richiesto |

Usa il testo dell'utente parola per parola. Non inventare slogan, date, nomi o
dati: se non c'è testo, fai una grafica senza testo.

## 2. Trovare una sola idea

Prima di disegnare, formula l'idea in una frase: quale forma semplice rende
riconoscibile il soggetto? Preferisci un'immagine specifica a una decorazione
generica. Se togliendo un elemento l'idea resta chiara, toglilo.

## 3. Disegnare

Scrivi un SVG a mano, con `viewBox`, `width` e `height` espliciti.

- **Spazio:** almeno il 60% della superficie vuota; margini di almeno l'8% del lato corto.
- **Forme:** da 1 a 5 elementi geometrici; un solo punto focale.
- **Colori:** uno sfondo, un colore scuro o chiaro per le forme, un solo accento
  usato con parsimonia. Scegli la palette in base al soggetto.
- **Tratti:** un solo spessore in tutta la grafica.
- **Testo:** un solo font, al massimo due dimensioni e due pesi. Contrasto col
  fondo di almeno 4.5:1. L'SVG non va a capo da solo: spezza le righe con `<tspan>`.
- **Allineamento:** scegli un asse o una griglia e rispettala; correggi a occhio
  le forme che sembrano fuori centro anche se matematicamente centrate.
- **Evita:** sfumature, ombre, texture, cornici, emoji, icone di riempimento.

Non copiare loghi o marchi esistenti.

## 4. Esportare e controllare un'immagine

Per un video passa alla sezione 5.

Salva in `grafiche/<nome-breve>.svg`, senza sovrascrivere file esistenti, salvo
quando stai modificando proprio quella grafica. Poi esporta il PNG:

```bash
node "${CLAUDE_SKILL_DIR}/scripts/render.js" grafiche/<nome-breve>.svg
```

Lo script richiede Playwright con Chromium. Se non è disponibile, consegna
l'SVG e di' che il PNG non è stato creato e l'aspetto non è stato verificato.

Apri il PNG e guardalo davvero. Controlla: testo tagliato o sovrapposto, margini,
equilibrio, leggibilità in piccolo, soggetto riconoscibile. Correggi ed esporta
di nuovo finché è a posto.

## 5. Animare, esportare e controllare un video

Disegna prima il fotogramma principale con le regole della sezione 3, poi
animalo nello stesso SVG con `@keyframes` CSS dentro `<style>`. Niente JavaScript:
lo script imposta il tempo a mano e non lo seguirebbe.

- **Durata:** 5-8 secondi, salvo richiesta diversa.
- **Racconto:** un solo movimento principale che esprime l'idea. Le altre
  entrate sono secondarie e sfalsate, non tutte insieme.
- **Ritmo:** entrate di 0.6-1.2 s con `cubic-bezier(.2,.8,.2,1)`. Tieni fermo il
  fotogramma finale per almeno 1.5 s, e ogni testo il tempo di leggerlo due volte.
- **Inizio:** il primo fotogramma non deve essere vuoto, perché spesso fa da anteprima.
- **Loop:** se richiesto, stato iniziale e finale devono coincidere.
- **Tecnica:** usa `animation-fill-mode: both`; per scale e rotazioni aggiungi
  `transform-box: fill-box; transform-origin: center`. Per disegnare una linea usa
  `pathLength="1"`, `stroke-dasharray: 1` e anima `stroke-dashoffset` da 1 a 0.
- **Video verticali:** tieni testo e soggetto lontani dal 15% in alto e dal 20% in
  basso, coperti dall'interfaccia delle app.
- **Evita:** rimbalzi, lampeggi, zoom continui, transizioni decorative.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/video.js" grafiche/<nome>.svg grafiche/<nome>.mp4 --durata 6
```

Con un output `.gif` crea una GIF. Il video è muto: aggiungi `--audio <file>` solo
con un file fornito dall'utente. Serve anche `ffmpeg`; se manca, consegna l'SVG
animato e di' che il video non è stato creato.

Poi estrai dei fotogrammi in una cartella temporanea e guardali davvero:

```bash
ffmpeg -loglevel error -y -i grafiche/<nome>.mp4 -vf "fps=2,scale=270:-1,tile=6x3" -frames:v 1 <temp>/provino.png
```

Controlla inizio, passaggi intermedi e fine: elementi che appaiono prima del
tempo, sovrapposizioni, testo tagliato, movimento poco chiaro. Correggi ed
esporta di nuovo finché è a posto. Il provino serve a te, non va consegnato.

## 6. Consegnare

Mostra il PNG o il video all'utente (con lo strumento di invio file, se c'è) e indica il
percorso dell'SVG. In due righe: l'idea e le scelte fatte su formato e colori.
Se il testo dipende da un font, avvisa che l'SVG può apparire diverso dove quel
font non è installato, mentre PNG e video restano uguali. Fai commit solo se richiesto.
