# Movements in imported music

## Intent

Concertos, sonatas and suites come as one file with several movements. Today ffortissimo reads them as one long piece: the headings are lost, every movement is drawn in the first key, and nothing shows where one movement ends and the next begins. A student practising the second movement of the Bach A minor concerto has to find it by counting bars.

When the original marks its movements, in any way (Roman numerals, Arabic numerals or words such as "Andante" or "Var. I"), the imported song keeps them: still one piece, with each movement as a section that starts on a new line, under its name or number when that is known.

## Goals

- Find where movements start in MusicXML, in typeset PDFs and, in a second stage, in pictures and scanned PDFs.
- Show each movement from a new line, under a heading with its name or number when known.
- Let each movement start in its own key, with its key signature drawn where it starts. Notes and fingering use the key of their movement.
- Songs from earlier versions, and files without movements, open and behave as now.

## Non-goals

- Splitting or renaming movements by hand in the editor. That is the next piece of work, once this ships (agreed 2026-12-18), and it will edit the same list of movements.
- Key changes anywhere other than at the start of a movement.
- Separate songs per movement, or playing or saving one movement alone.
- Reading other text from the music, such as dynamics in words, lyrics or composer credits.

## Anti-goals

- Splitting a piece where it doesn't divide. A wrong split is worse than none: weak evidence means no split.
- Contacting any other site while reading text. The text recognition files are downloaded like the models are now, pinned, and kept for offline use.
- Making people wait on every import for something only picture pages need.

## Constraints

- `Score.key` is one key today. About 35 files read it: drawing, spelling (`musicxml.ts`, `write.ts`), editing (`edit.ts`), performance, fingering (`StringChoice`), levels, the editor and the compose page.
- All score changes go through `edit.ts`; `performance.ts` decides what is heard.
- New song fields are optional, and `readDetails.ts` checks and copies them. Older versions must keep opening.
- homr-web (the user's fork, `claudiamatosa/homr-web`, pinned by commit) reads the PDF and the pictures. It writes `<print new-system>` and plain double bars, but not the final bar (thin then thick), which page or how far down a line of music is, or how far it is indented.
- Figma first: the heading and the new line are drawn in Figma before they are built.
- All text in `en.json`; WCAG 2.2 AAA, so the heading is real text that screen readers announce.

## Approaches

1. **Sections inside one piece (picked).** The score gets an optional list of movements: the measure each starts at, its heading if known and its key. The sheet starts a new line and draws the heading there. Playback, practice and loops carry on across movements as now. The renaming work later only edits this list.
2. **Each movement as its own score inside the song.** Easy to practise one movement alone, but saving, playback, loops, the editor and levels would all handle several scores. Much bigger, for something not asked for.
3. **Headings as text in the music only.** Cheapest, but the app wouldn't know where movements begin, so it couldn't start a new line reliably, change key, or let people rename them later.

For keys, two ways were weighed: let each movement start in its own key (picked), or keep the first key throughout and write the later movements with accidentals. The second is quicker, but makes the pieces this is for look wrong to the students it is for.

## Design

### The score

```ts
interface Movement {
  /** Counted from 0. The first movement may start after measure 0, when there is an introduction without a heading. */
  measure: number;
  /** As written in the original, such as "II", "2. Adagio" or "Var. I". Missing when only the break was found. */
  title?: string;
  /** The key from this measure on. Missing when it is the key of the movement before. */
  key?: Key;
}

interface Score {
  // …as now; `key` stays the key at measure 0.
  /** Sorted, never two at one measure. Missing or empty: one piece without movements. */
  movements?: Movement[];
}
```

A helper in `src/core/score` gives the key at any measure (`keyAt(score, measure)`), and every reader of `score.key` that deals with a particular note or measure uses it. Readers that mean the key of the whole song, such as the song list, keep `score.key`. Songs from sheet music have one score for every level, so the levels need nothing new.

Repeats and jumps stay inside their movement: "D.C." and "D.S." in a movement go back to the start of that movement or to its sign, and `playOrder.ts` treats each movement start as a beginning. Loops in Practice can still cross from one movement into the next.

Only imported music gets movements. Songs written in Compose never have them, so the key menu there keeps changing the one key of the song. The song list shows the key of the first movement.

`readDetails.ts` checks `movements`: measures in range and increasing, titles as short plain text, keys valid. A file from this version opened in an older one loses the headings and shows the first key throughout, which is today's behaviour, so `VERSION` in `practiceFile.ts` stays as it is.

### Finding movements

One function in `src/core/score`, `findMovements(clues)`, decides from clues gathered by each kind of file. The same rules apply to all of them, so MusicXML, PDFs and pictures behave alike:

- A movement starts at a measure that follows a final bar line, or a double bar line with a new key, time signature or tempo, and that begins a new line of music. More music follows after it.
- Its heading is text found just above that line, if any: numerals (I, II, iii, 1., 2), "Mvt"/"Movement", or tempo and form words (Allegro, Andante, Siciliano, Menuet, Tema, Var. I and so on). Text right above the first line of the piece is its first movement's heading, unless it is the title of the piece.
- Headings without a final or double bar before them count too, when they sit at the start of a line and match the patterns above with a heading-sized font or a clear gap above (Handel HWV 361's "Adagio" is the case to check).
- Bar numbers starting again from 1 also mark a start.
- Anything less certain is not a split.

Clues come from:

- **MusicXML**: `<bar-style>light-heavy</bar-style>`, key, time and tempo changes, `<print new-system/new-page>`, measure numbers, `<words>` and `<rehearsal>` above the first measure of a line, and `movement-number`/`movement-title` for the first. `readMusicXml.ts` gathers them and stops dropping key changes.
- **Typeset PDFs**: homr-web is extended to return, beside the MusicXML, a layout of each page: every line of music with its first measure, top, bottom and left edge, the final bar lines, and the text items of the PDF.js text layer with their positions and font sizes. The app matches text to the line just below it. homr-web already opens the PDF with PDF.js, so the PDF is read only once.
- **Pictures and scanned PDFs (second stage)**: the same layout, without text. Where a line looks like a start (after a final bar, indented, or with extra space above), the strip above it is cut out and read with Tesseract.js. Its files (the WebAssembly core and the English data, about 4 MB) are downloaded in a worker on the first picture import, pinned by version and fingerprint, cached with the models and kept offline. If the strip has no readable text, the movement is still found from the other clues, without a heading.

### Showing movements

- Each movement starts on a new line. Above it, the heading, as real text in the page's heading style, so screen readers announce it and it can be found with the keyboard. A movement without a title has no heading, only the new line, and the new key signature if it changed.
- The key signature changes at the start of a movement. The final bar line before it stays as written.
- How the heading is drawn with OpenSheetMusicDisplay is left to the builder: new systems from the MusicXML, with the headings placed over the drawn score from its measure positions, or anything else that matches the Figma drawing. The drawing is done first, in Figma: the Practice sheet on desktop, tablet and phone with a movement heading, plus the processing page if it changes.
- The score's export to PDF and to MusicXML includes the headings and keys.

### Processing page

No new step. The steps panel doesn't change in the first stage. In the second stage, the text recognition download joins the existing "tools" download step, and only when a picture is imported.

## Testing

- Unit tests for `findMovements` with clue sets for every file in `.tmp/sheet-music/movements` and the Rieding parts, plus pieces with no movements and with only a double bar and a key change mid-movement (no split).
- MusicXML fixtures: a multi-movement file with words headings, one with only final bars and key changes, one without movements.
- homr-web tests for the layout output, in that repository.
- `keyAt` and every reader moved to it: spelling, edits and fingering in a later movement in another key.
- `readDetails`: valid and invalid `movements`; older songs open.
- e2e: importing a typeset multi-movement PDF and a MusicXML file shows the headings in Practice; quality checks for the new heading in both colour modes; a picture import in stage two.
- The test PDFs aren't committed. Fixtures are made from them: small MusicXML files, and the layout homr-web returns for them.

## Stages

1. **MusicXML and typeset PDFs**: the score fields, `keyAt`, `findMovements`, the MusicXML clues, homr-web's layout output with the PDF text, drawing and Figma.
2. **Pictures and scanned PDFs**: homr-web's final bars and indents for pictures, Tesseract.js in a worker, its download and offline caching.

## Left to the builder

- The exact patterns and thresholds in `findMovements`, tuned on the test files.
- How OpenSheetMusicDisplay draws the headings, as long as it matches Figma and the heading is real text.
- The shape of homr-web's layout output.
- Where Tesseract runs (the sheet worker or its own worker), as long as `terminate()` frees it afterwards.
