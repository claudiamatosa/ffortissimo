# Building the ffortissimo redesign

**Goal:** the app looks and works as drawn in the [ffortissimo Figma file](https://www.figma.com/design/akprPhozdIgSmzZnQ7P0GP), and keeps every feature it has today. The checklist on the "Screens" page says which screen has each feature.

**Where:** step 1 is on `main`. All later steps are on one branch, `redesign/your-songs`, which is merged only when the whole redesign is approved. After each step, all five checks pass and the app works.

## Rules from the design

- Colours come from the Figma variables only. Text has a contrast of 7:1.
- Gold is for playing, repeating and what is switched on. Raspberry is for the bar.
- No coloured edge on the side of a notice, a card or a menu item.
- A control that opens becomes part of the sheet it opens: same surface, same width, no gap.
- A pencil is shown as a dot in its colour.
- The full screen has only the play button and the place in the song.
- Files from before the new name don't open. Songs already in the browser do, from any version.

## Steps

1. [x] **Design system.** Tokens, fonts, name, logo, buttons, switch, slider, play button and file ending. Existing layouts stay.
2. [x] **Your songs** (A1 to A9, tablet and phone). This is now where the app starts (`/`), and adding music is at `/add`. Recent songs, search, filters, sorting by heading, the menu for a song, and the shortcuts bar. Songs keep the composer, when they were last opened and at which measure. `A` adds music, `/` finds a song. Shortcuts made of one letter can be switched off (WCAG 2.1.4). Compose buttons wait for step 9. The other pages keep the side menu until their own step.
3. [x] **Practice** (C1 to C4, C6 to C10). The bar with Speed, Repeat and Sound, Playing help, Export, undo and redo, and the small full-screen bar. Review goes away: the excerpt becomes "Ready" (B6), and the downloads move to Export. Songs are renamed only from the list. The fingerboard, strings and finger numbers in Playing help wait for step 7, and the pencil for step 8.
4. [x] **Add music** (B1 to B8). Same steps and messages as today, in the new layout. The button to compose waits for step 9. While a score is made, its empty staves fill with ink: the real notes are known only at the end.
5. [x] **Keep songs safe** (A10, D1 to D3). "Only in this browser" beside "Save a copy", and the reminder. Songs keep when a copy was last saved, and whether the score or the name changed since. "Choose songs to save" opens a list, saved one file at a time (A11). The reminder for one song is on Practice.
6. [x] **Arrange** (E1, E2, E4 to E10). The Add and Selected note panels replace the toolbar and palettes. Play starts from the selected note. The changes are listed one by one, from the history of the song. New: triplets, moving the start of a slur, keys for lengths and fingers, and a list of all shortcuts. Tablets held upright show one panel at a time. The strings in the Selected note panel wait for step 7, and the pencil for step 8.
7. [x] **Strings.** The string of every note, chosen automatically and changed by hand, with the fingerboard in Playing help. The spec is in `docs/superpowers/specs/2026-12-13-strings-design.md`: open strings first, unless the sheet music says otherwise.
8. [x] **Pencil** (C5, E3, F3). Marks drawn on the score, kept with the song. The menu for printing (C11) gets a third switch, "Pencil marks", on at first. The spec is in `docs/superpowers/specs/2026-12-14-pencil-design.md`.
9. [ ] **Compose** (F1 to F4). Adding Compose to `src/app/modes.ts` shows it in the tabs and in the menu for a song. In four parts: the empty page (done), recording with a microphone (done), other endings and ideas (done), and a second violin (steps 1 and 2 of 3 done: writing and hearing it, practising and printing it). The spec for the first is in `docs/superpowers/specs/2026-12-14-compose-design.md`, and each of the others gets one first.

Steps 2 to 6 only rearrange what the app already does, apart from the small additions listed. Steps 7 to 9 are new features, and each one gets a spec first.

## When to ask for the reminder

- After the first change to a song that has no copy, once for each song. "Not now" hides it for that song. The status in the bar stays.
- On Your songs, when songs without a copy have been there for a week. "Not now" hides it for another month.

A website can't see whether a file still exists, so the app only says when a copy was saved.
