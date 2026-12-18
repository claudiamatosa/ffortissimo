# Movements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Imported music keeps its movements: each starts on a new line, under its name or number when known, in its own key.

**Architecture:** `Score` gains an optional `movements` list. One pure function, `findMovements`, decides from clues that each kind of file gives: MusicXML attributes and words, homr-web's layout and PDF text, and in stage 2 text recognition on strips of picture pages. Everything that reads the key for a note or a measure asks `keyAt`. The sheet is drawn from MusicXML, with a new system and key at each movement and the heading over it as real text.

**Tech Stack:** React 19, TypeScript, Vitest, Playwright, OpenSheetMusicDisplay 3.0.0, homr-web (the user's fork at `~/Code/homr-web`, pinned by commit), PDF.js inside homr-web, Tesseract.js in stage 2.

**Spec:** `docs/superpowers/specs/2026-12-18-movements-design.md`

## Global Constraints

- Figma first: the heading is drawn in Figma (file `akprPhozdIgSmzZnQ7P0GP`) before it is built, and checked against the drawing after.
- Every score change goes through `src/core/score/edit.ts`; `performance.ts` decides what is heard.
- New song fields are optional; `readDetails.ts` checks and copies them. `VERSION` in `practiceFile.ts` stays as it is.
- The page contacts only itself. Tesseract files are pinned by version and fingerprint, downloaded in a worker, cached with the models, and work offline.
- Text in `src/i18n/en.json`; the heading is real text, announced by screen readers; 7:1 contrast in Dark and Light.
- `src/core` never imports from `src/app`.
- Weak evidence means no split.
- Before a push: `npm run format`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run e2e`, checking exit codes; push in a separate call. Safari e2e needs the display on (`caffeinate -d -u`).
- Songs from sheet music have one score for all levels (`library.ts:372`), so levels need no work here.

## Review Focus

1. Text right above the first line is the title of the piece ("Sonata", "Concert in H moll"): not a movement heading, and no split at measure 0.
2. A double bar with a key change inside a movement (Mozart K 379's "Var. I" has a heading; a key change alone must not split).
3. Editing a note in a later movement (dragging its pitch, choosing a string) spells and fingers it in that movement's key.
4. A saved song with `movements` that are out of range, unsorted or with a key that doesn't parse: the bad list is dropped and the song still opens.
5. "D.C." inside movement 2 goes back to the start of movement 2; a loop in Practice across two movements plays through.

Each has a test in the task that owns it (Tasks 3, 4, 5 and 7).

---

## Stage 1: MusicXML and typeset PDFs

### Task 1: Draw the movement heading in Figma

**Files:** Figma only.

- [ ] **Step 1:** Load `figma:figma-use` and `figma:figma-generate-design`. On the "Screens" page, find the Practice screens for desktop, tablet and phone. Copy one of each into a new state "Practice · movements" in the same group, with a sheet of two movements: "I. Allegro moderato" in B minor, then "II. Andante" in D major with its new key signature.
- [ ] **Step 2:** Make a component `Movement heading` on the components page for score parts (the category of `ScoreSheet`), with a card saying what it is for and its name in code (`MovementHeading`). Text style: the score's heading style, colour `text/main` from Colour · Semantic, in both modes. Space above it: one stave gap more than between systems.
- [ ] **Step 3:** Add an arrow and a prototype link to the new state from Practice, and update the overview map.
- [ ] **Step 4:** Screenshot the three states and show them to the user before Task 6 starts building the drawing.

### Task 2: Movements in the score, and the key at any measure

**Files:**

- Modify: `src/core/score/types.ts` (add `Movement`, `Score.movements`)
- Create: `src/core/score/movements.ts`, `src/core/score/movements.test.ts`
- Modify: `src/core/project/readDetails.ts:190-270`, `src/core/project/readDetails.test.ts`

**Interfaces:**

- Produces:
  - `interface Movement { measure: number; title?: string; key?: Key }` in `types.ts`, with `Score.movements?: Movement[]`
  - `keyAt(score: Pick<Score, 'key' | 'movements'>, measure: number): Key`
  - `keyAtTick(score: Pick<Score, 'key' | 'movements' | 'meters'>, tick: number): Key`
  - `movementAt(score: Pick<Score, 'movements'>, measure: number): Movement | undefined`
  - `movementRanges(score: Pick<Score, 'movements' | 'measures'>): { first: number; last: number }[]` (one range for a score without movements)

- [ ] **Step 1: Write failing tests** in `movements.test.ts`:
  - `keyAt` returns `score.key` before the first movement with a key, the movement's key from its measure on, and carries a key forward through a movement without one.
  - `keyAtTick` agrees with `keyAt` at bar starts, using `barStart` from `bars.ts`.
  - `movementRanges` on `{ measures: 30, movements: [{ measure: 0 }, { measure: 12 }] }` is `[{ first: 0, last: 11 }, { first: 12, last: 29 }]`, and `[{ first: 0, last: 29 }]` without movements. When the first movement starts at 4, the introduction is its own range `{ first: 0, last: 3 }`.
- [ ] **Step 2:** Run `npx vitest run src/core/score/movements.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3:** Add the type and the four functions.
- [ ] **Step 4: Write failing `readDetails` tests:**
  - Valid `movements` are copied.
  - Titles are trimmed and cut to 80 characters.
  - A list with a measure out of range, two at one measure, unsorted measures or a bad key is dropped whole, and the song still opens (Review Focus 4).
  - A song without `movements` reads exactly as before.
- [ ] **Step 5:** Read `movements` in `readSheet`/the score reader with the existing helpers (`whole`, `list`, `readKey`). Run `npx vitest run src/core/project/readDetails.test.ts src/core/score/movements.test.ts`. Expected: PASS.
- [ ] **Step 6:** Commit: "Keep a list of movements in a score, each with its key".

### Task 3: Read the key of the movement wherever a note is spelt, played or fingered

**Files:**

- Modify: `src/core/score/performance.ts:96-97`, `src/core/score/edit.ts:238,584-585`, `src/core/score/musicxml.ts:107,125`
- Modify: `src/app/components/editor/useScoreEditor.ts:99`, `EditableScore/EditableScore.tsx:308,327,356`, `ScoreDraft/ScoreDraft.tsx:28`, `SymbolTools/SymbolTools.tsx:53`, `StringChoice/StringChoice.tsx:24`, `src/app/hooks/usePitchText.ts:10`
- Tests beside each.

**Interfaces:**

- Consumes: `keyAt`, `keyAtTick` (Task 2).
- Leaves as they are: `score.key` in `library.ts:362` and the song list (key of the whole song = first key), `take.ts`, `ideas.ts`, `KeyMenu` (Compose songs never have movements).

- [ ] **Step 1: Write failing tests:**
  - `performance.test.ts`: a note in a G minor movement after a G major one plays with the G minor scale.
  - `edit.test.ts`: `setFinger` keeps a finger that is right in the movement's key and wrong in the first.
  - `musicxml.test.ts`: a B♭ in a movement with `fifths: -2` is written without an `<alter>` sign problem: `<step>B</step><alter>-1</alter>` and no accidental, where the first key is G major.
  - `usePitchText`/`StringChoice` tests: the selected note in movement 2 is named and placed in that key (Review Focus 3).
- [ ] **Step 2:** Run those tests. Expected: FAIL.
- [ ] **Step 3:** Replace each `score.key` read for a particular note with `keyAtTick(score, note.start)`, and each read for a measure with `keyAt(score, measure)`. In the editor, `fifths` comes from the selected or drafted note's place.
- [ ] **Step 4:** Run `npx vitest run src/core/score src/app/components/editor src/app/hooks`. Expected: PASS.
- [ ] **Step 5:** Commit: "Spell, play and finger each note in the key of its movement".

### Task 4: Repeats and jumps stay inside their movement

**Files:** Modify `src/core/score/playOrder.ts`, `src/core/score/playOrder.test.ts`.

**Interfaces:**

- Consumes: `movementRanges` (Task 2).
- Changes: `playOrder(score: Pick<Score, 'measures' | 'signs' | 'movements'>): number[]`, the same result as today without movements.

- [ ] **Step 1: Write failing tests:**
  - With movements at 0 and 8 and a `dc` at measure 11, the order is `0..7, 8..11, 8..11` (Review Focus 5).
  - A repeat in movement 1 doesn't send movement 2 back.
  - A `segno` in movement 2 is the target of a `ds` in movement 2 even when movement 1 has its own `segno`.
- [ ] **Step 2:** Run `npx vitest run src/core/score/playOrder.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Run today's algorithm once per range from `movementRanges`, with measures and signs shifted to the range, and join the results.
- [ ] **Step 4:** Run `npx vitest run src/core/score`. Expected: PASS, including `performance.test.ts` and `section.test.ts`: loops across a movement boundary still play through.
- [ ] **Step 5:** Commit: "Keep repeats and jumps inside their movement".

### Task 5: Find movements from clues

**Files:** Create `src/core/score/findMovements.ts`, `src/core/score/findMovements.test.ts`.

**Interfaces:**

- Produces:

```ts
export interface LineStart {
  measure: number;
  /** Text just above the line, joined in reading order. */
  heading?: string;
  /** Font size of that text over the size of the words in the music, where known. */
  headingSize?: number;
  /** Empty space above the line, in stave heights, where known. */
  gapAbove?: number;
  /** The line starts further in than the others on its page. */
  indented?: boolean;
}
export interface MovementClues {
  measures: number;
  lineStarts: LineStart[];
  /** How each measure ends, where it isn't a plain bar line. */
  endings: Record<number, 'final' | 'double'>;
  keyChanges: { measure: number; key: Key }[];
  timeChanges: number[];
  tempoChanges: number[];
  /** Measures numbered 1 again in the file. */
  numberRestarts: number[];
  /** The title of the piece, so that it isn't taken for a heading. */
  title?: string;
}
export function findMovements(clues: MovementClues): Movement[];
/** Whether text reads as a movement heading: numerals, "Mvt", tempo or form words. */
export function isHeading(text: string): boolean;
```

The rules are those in the spec under "Finding movements". A start needs a line start plus one of: a final bar before it; a double bar before it with a key, time or tempo change; bar numbers starting again; a heading that `isHeading` accepts with `headingSize >= 1.2` or `gapAbove >= 1`. The result is `[]` unless at least two movements are found. A heading on the first line becomes the first movement's title, unless it equals the title (case and punctuation ignored). Keys come from `keyChanges` at or before each start, inside the movement.

- [ ] **Step 1: Write failing tests**, one clue set per test file, built by hand from the PDFs in `.tmp/sheet-music` and named after them:
  - IMSLP Rieding: "I." "II." "III." on new pages → 3 movements titled "I.", "II.", "III.".
  - BWV 1041 Mutopia: "— I —" headings → titles "I", "II", "III", without the dashes.
  - Mutopia Rieding: heading mid-page and bar numbers restarting → split there.
  - BWV 1017: tempo words with a final bar → split.
  - Handel HWV 361: "Adagio" mid-page, no double bar, `headingSize 1.3` → split.
  - Mozart K 379: "Tema" and "Var. I" → split; a key change with a double bar and no heading inside a variation → no split (Review Focus 2).
  - Eccles: "Grave" then "Courante" with a final bar → 2 movements.
  - The first line's heading equal to the title "Sonata" → not a title (Review Focus 1).
  - A plain piece with one double bar and a key change → `[]`.
  - `isHeading`: true for "II", "iii.", "2.", "Mvt. 3", "Allegro moderato", "Var. I", "Tema", "Menuet"; false for "Violin", "mf", "cresc.", "Johann Sebastian Bach", "Opus 35".
- [ ] **Step 2:** Run `npx vitest run src/core/score/findMovements.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run it again. Expected: PASS.
- [ ] **Step 5:** Commit: "Find where movements start from what a file shows".

### Task 6: Draw movements on the sheet and in exports

**Files:**

- Modify: `src/core/score/musicxml.ts` (`toMusicXml`)
- Modify: `src/app/components/score/ScoreView/useDrawnScore.ts`, `ScoreView.tsx`, `ScoreView.module.css`
- Create: `src/app/components/score/MovementHeading/MovementHeading.tsx`, `.module.css`, `.stories.tsx`
- Modify: `src/app/components/export/scorePdf.ts`
- Tests: `musicxml.test.ts`, `ScoreView.test.tsx`, `MovementHeading` story (rendered by `src/stories/stories.test.tsx`)

**Interfaces:**

- Consumes: `Score.movements`, `keyAt` (Task 2).
- Produces: `<MovementHeading title={string} />`, shared by the practice and editor sheets.

- [ ] **Step 1: Write failing tests:**
  - `toMusicXml` writes `<print new-system="yes"/>` in the first measure of each movement after the first, `<attributes><key><fifths>` there when the key changes, and `<direction placement="above"><direction-type><words>` with the title.
  - It writes nothing new for a score without movements; compare with a stored string from before the change.
  - `ScoreView.test.tsx`: with two titled movements the sheet has two headings named "I. Allegro moderato" and "II. Andante", at heading level 2.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Write the MusicXML. Turn on `newSystemFromXML: true` in both OSMD option sets (`useDrawnScore.ts:95`, `scorePdf.ts:31`). In the drawn sheet, hide the words for titles and draw `MovementHeading` over the system from the measure's position in the drawing (the anchors `useAnchors.ts` already keeps). The PDF export keeps the words as drawn text. Match the Figma drawing from Task 1.
- [ ] **Step 4:** Run `npx vitest run src/core/score src/app/components/score src/stories`. Expected: PASS.
- [ ] **Step 5:** Screenshot Practice with a two-movement song on desktop, tablet and phone in Dark and Light, and compare with Figma. Fix any difference in the code.
- [ ] **Step 6:** Commit: "Start each movement on a new line, under its heading".

### Task 7: Movements from MusicXML files

**Files:**

- Modify: `src/core/score/readMusicXml.ts` (gather clues; keep key changes; call `findMovements`)
- Create fixtures: `e2e/fixtures/movements.musicxml` (two movements, words headings, a key change), `src/core/score/fixtures/final-bars.musicxml` (final bars and key changes, no words), `src/core/score/fixtures/one-piece.musicxml` (double bar and key change, no movements)
- Test: `readMusicXml.test.ts`

**Interfaces:**

- Consumes: `findMovements`, `MovementClues` (Task 5).
- Produces: `readMusicXml(...).score.movements`, and `readClues(document: Document): MovementClues` exported for Task 9.

- [ ] **Step 1: Write failing tests:**
  - `movements.musicxml` gives two movements with their titles, and the second has its key.
  - `final-bars.musicxml` gives untitled movements.
  - `one-piece.musicxml` gives none, and its key is the first key.
  - `movement-title` alone names the first movement only when a second one is found.
- [ ] **Step 2:** Run `npx vitest run src/core/score/readMusicXml.test.ts`. Expected: FAIL.
- [ ] **Step 3:** In `readClues`, gather:
  - Line starts from `<print new-system|new-page="yes">` and measure 0.
  - Headings from `<words>`, `<rehearsal>` and `<credit>` in the first measure of a line.
  - Endings from `<bar-style>` `light-heavy` (final) and `light-light`/`heavy-heavy` (double).
  - Key, time and tempo changes.
  - `number="1"` restarts.

  Pass the result to `findMovements`. The comment at `readMusicXml.ts:315` changes, since later keys are now kept.
- [ ] **Step 4:** Run `npx vitest run src/core`. Expected: PASS. `sheetSong` round-trips the movements through `readSheet`.
- [ ] **Step 5:** Commit: "Read movements from MusicXML files".

### Task 8: homr-web returns the layout of each page and the PDF text

**Repository:** `~/Code/homr-web` (the user's fork). Commit there and push to its GitHub repository, with the user's go-ahead before the push.

**Files:** `src/protocol.ts`, `src/pages.ts`, `src/worker.ts`, `src/homr/musicXmlGenerator.ts` (the first measure of each system), with tests beside them, plus `README.md`.

**Interfaces:**

- Produces, on `ReadResult`:

```ts
interface LineLayout {
  /** The first measure of the line, counted from 0 through the whole piece, as in the MusicXML. */
  measure: number;
  /** Shares of the page, from 0 to 1. */
  top: number;
  bottom: number;
  left: number;
  right: number;
}
interface TextItem {
  text: string;
  left: number;
  top: number;
  width: number;
  height: number;
}
interface PageLayout {
  file: number;
  page: number;
  lines: LineLayout[];
  /** The PDF's text layer (PDF.js getTextContent), empty for pictures and scans. */
  text: TextItem[];
}
interface ReadResult {
  musicXml: string;
  pages: PageResult[];
  warnings: Warning[];
  layout: PageLayout[];
}
```

- [ ] **Step 1: Write failing tests** in homr-web: a two-page typeset fixture from `corpus/` gives one `LineLayout` per system, with measures that match the `<print new-system>` positions in its MusicXML, and text items including its title. A picture gives `text: []`.
- [ ] **Step 2:** Run its tests. Expected: FAIL.
- [ ] **Step 3:** Implement: `getTextContent()` beside `render()` in `pages.ts`; the staff bounds of the first part's staves per system in the worker; measure counts from the generator.
- [ ] **Step 4:** Run homr-web's unit and browser tests. Expected: PASS.
- [ ] **Step 5:** Commit in homr-web: "Return where each line of music is on its page, and the text of PDFs". Ask the user before pushing. Then pin the new commit in this repository's `package.json` and run `npm install`.

### Task 9: Movements from typeset PDFs

**Files:**

- Modify: `src/core/sheet/types.ts` (`SheetReading.layout?: PageLayout[]`, a local copy of homr-web's type so `src/core` stays independent of it)
- Modify: `src/core/sheet/browserSheetReader.ts`, `e2eSheetReader.ts` (a `movements` scenario returning `e2e/fixtures/movements.musicxml` and a matching layout)
- Create: `src/core/sheet/headingsFromLayout.ts`, test beside it
- Modify: `src/app/ProjectProvider.tsx:269` (pass the layout on)
- Modify: `src/core/score/readMusicXml.ts` (`readMusicXml(file, fileName, layout?)`)

**Interfaces:**

- Consumes: `readClues` (Task 7), `findMovements` (Task 5), `ReadResult.layout` (Task 8).
- Produces: `headingsFromLayout(layout: PageLayout[], clues: MovementClues): MovementClues`. It fills `heading`, `headingSize` and `gapAbove` for each line start from the text items between that line's top and the bottom of the line above (or the top of the page). Size is relative to the median height of text items on the page.

- [ ] **Step 1: Write failing tests:** layouts copied from what Task 8 returns for the Mutopia BWV 1041 and Rieding PDFs (saved as JSON fixtures), with their MusicXML. Expected: 3 movements, titled as in Task 5. The piece title at the top of page 1 isn't a movement title.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement, and pass the layout from `browserSheetReader` through `SheetReading` to `readMusicXml`.
- [ ] **Step 4:** Run `npx vitest run src/core`. Expected: PASS.
- [ ] **Step 5:** Commit: "Read movement headings from the text of typeset PDFs".

### Task 10: End-to-end checks and documents for stage 1

**Files:** `e2e/movements.spec.ts` (new), `e2e/quality.spec.ts` (screen list), `README.md`.

- [ ] **Step 1: Write the e2e tests:**
  - Choosing `movements.musicxml` and pressing "Let’s practise!" shows the headings "I. Allegro" and "II. Andante" as headings.
  - The second movement starts a new line: its first bar is lower on the page than the last bar of the first.
  - The same through `openForSheet(page, 'movements')` with a PDF.
  - Practice with movements joins the `quality.spec.ts` list, in both colour modes.
- [ ] **Step 2:** Run `npx playwright test e2e/movements.spec.ts e2e/quality.spec.ts --project=desktop --project=phone --project=tablet`. Expected: PASS.
- [ ] **Step 3:** Add movements to the README's import section.
- [ ] **Step 4:** Run the full checks before pushing: `npm run format`, `npm run lint`, `npm run typecheck`, `npm test`, `caffeinate -d -u -t 2400 npm run e2e`, each exiting 0. Commit "Check movements from end to end". Ask the user before pushing stage 1.

## Stage 2: Pictures and scanned PDFs

### Task 11: homr-web marks final bars and indents, and cuts out strips above likely starts

**Repository:** `~/Code/homr-web`.

**Interfaces:**

- Adds to `LineLayout`: `indented: boolean` (left edge further in than the median of its page by at least one stave height), `gapAbove: number` (in stave heights), `endsFinal: boolean` (the line's last bar line is thin then thick).
- Adds to `PageLayout`: `strips: { line: number; image: ImageData }[]`. These cover the area above each line that has `indented`, `gapAbove >= 1` or follows an `endsFinal` line, on pages with an empty `text`. Each strip runs from the line above (or the top of the page) to the top of the line, full width.
- The MusicXML writes `<bar-style>light-heavy</bar-style>` for final bars.

- [ ] **Step 1: Write failing tests** on a scanned page from `corpus/` with a movement break: the line after the break has `indented: true`, the line before has `endsFinal: true`, and one strip comes back for it.
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Implement: thick bar lines from the bar-line detection widths, indents from staff `minX`, strips from the page image.
- [ ] **Step 4:** Run homr-web's tests. Expected: PASS.
- [ ] **Step 5:** Commit in homr-web and ask before pushing. Then pin the commit here.

### Task 12: Read the strips with Tesseract.js

**Files:**

- `package.json` (add `tesseract.js` at an exact version)
- Create: `src/core/sheet/headingWorker.ts`, `src/core/sheet/readHeadings.ts`, tests beside them
- Modify: `src/core/sheet/models.ts` (the Tesseract core and `eng.traineddata`, pinned by version and SHA-256, downloaded and cached like the sheet models), `src/core/sheet/browserSheetReader.ts`, `src/core/sheet/headingsFromLayout.ts`
- Modify: `vite.config.ts` only if the worker needs `wasm-unsafe-eval`. It already runs ONNX in WebAssembly, so check the policy before changing it.

**Interfaces:**

- Produces: `readHeadings(strips: { line: number; image: ImageData }[], onBytes: (received: number) => void, signal?: AbortSignal): Promise<Map<number, string>>`. It runs in its own worker, which is ended with `terminate()` afterwards.
- `headingsFromLayout` takes the map as a source of `heading` for pages without text, with `headingSize` unknown.

- [ ] **Step 1: Write failing tests:**
  - `readHeadings` with a fake worker returns text per line and ends the worker, including on abort.
  - `browserSheetReader` downloads the text recognition files only when a page has strips. Their bytes join the existing "tools" progress step.
  - A strip with no text leaves that line without a heading, and the movement is still found from `endsFinal` and `indented`.
- [ ] **Step 2:** Run `npx vitest run src/core/sheet`. Expected: FAIL.
- [ ] **Step 3:** Implement. The files are served from this site's model host as the sheet models are, and are kept for offline use.
- [ ] **Step 4:** Run `npx vitest run src/core`. Expected: PASS.
- [ ] **Step 5:** Commit: "Read movement headings on pictures of music".

### Task 13: End-to-end checks for stage 2

**Files:** `e2e/movements.spec.ts`, `src/core/sheet/e2eSheetReader.ts` (a `scanned-movements` scenario with strips and a stand-in text reader), `e2e/offline.spec.ts`, `README.md`.

- [ ] **Step 1:**
  - Add a test: importing pictures through `openForSheet(page, 'scanned-movements')` shows the headings.
  - Add a test: a second import offline still reads headings, with the files kept from the first.
- [ ] **Step 2:** Run the new tests on desktop, phone and tablet. Expected: PASS.
- [ ] **Step 3:** Update the README (text recognition download, size and when it happens). Run the full checks as in Task 10 Step 4. Commit, and ask the user before pushing stage 2.
