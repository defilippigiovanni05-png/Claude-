---
name: minimalistic-graphic
description: Crea grafiche minimaliste (poster, icone, loghi, copertine, post social, illustrazioni di un concetto) in SVG e PNG. Da usare quando l'utente chiede una grafica, un'immagine o un'illustrazione in stile minimal, essenziale o pulito. Non per grafici di dati.
argument-hint: "[soggetto] [testo] [formato]"
---

# Grafica minimalista

Richiesta: $ARGUMENTS

Rispondi nella lingua dell'utente.

## 1. Capire la richiesta

Serve solo il soggetto. Se manca, chiedilo con una sola domanda e fermati.
Per il resto scegli tu e dichiara le scelte alla fine:

| Uso | Dimensioni (px) |
|---|---|
| Post social (predefinito) | 1080×1080 |
| Storia | 1080×1920 |
| Copertina / banner | 1600×900 |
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

## 4. Esportare e controllare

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

## 5. Consegnare

Mostra il PNG all'utente (con lo strumento di invio file, se c'è) e indica il
percorso dell'SVG. In due righe: l'idea e le scelte fatte su formato e colori.
Se il testo dipende da un font, avvisa che l'SVG può apparire diverso dove quel
font non è installato, mentre il PNG resta uguale. Fai commit solo se richiesto.
