# Pencil

**Goal:** people can write on the music as they would on paper, and find every mark in the right place on any screen and on the printed score.

**Status:** waiting for approval. Agreed so far, on 2026-12-14: marks are attached to the notes, and they can be printed.

**Not included:** more colours or widths, highlighters, reading handwriting, moving or resizing a mark after it is written, and writing on the full screen.

## What people see

- **Pencil** is a button above the music in Practice and Arrange, also with the key `P`. It opens the tools: red, blue, "Words", "Rub out" and "Done".
- **Drawing:** a press that moves draws a line. With the pencil on, pressing the music doesn't choose a note.
- **Touch:** one finger draws and two fingers scroll. Once a stylus is used, the stylus draws and a finger scrolls.
- **Words:** press a place, or choose a note with the arrow keys and press Enter, then type. The words are shown in Kalam, in the colour of the pencil. This is also how to write with a keyboard.
- **Rub out:** pressing or dragging over a mark takes away the whole mark. With the keyboard, the arrow keys go from mark to mark and Delete takes one away.
- **Undo and redo** cover marks and other changes, in the order they were made.
- **Show** in Playing help gets "Pencil marks", on at first. Turning the pencil on also turns it on.
- **Printing** gets the same switch, on whenever the menu opens. MusicXML has no place for marks, so they are left out.
- Marks are on the full screen too, to read.

## How marks stay in place

Lines drawn one soon after another, close together, are one mark. A word is therefore one mark, however many lines it took.

There are two kinds, and the app chooses between them from where the mark is:

1. **Over the notes,** such as a circle or an arrow across the staff. Every point keeps a place in time and a height on the staff. The mark stretches with the notes. If the notes end up on two lines of music, the mark is cut there and each part stays with its own notes, as a slur does.
2. **Above or below the staff,** such as "light bow here". The mark keeps its shape, and the place in time where it begins. At the edge of the page it moves back inside, rather than being cut.

Sizes are kept in spaces between staff lines, so marks grow and shrink with the music.

A mark belongs to the level it was written on, as the notes of each level differ. If the note under a mark moves or becomes a rest, the mark stays at the same beat. Resetting the score keeps marks.

## Approaches

- **Attach marks to places in time (chosen).** Marks are right at every size and on paper. Circles change shape a little when notes are spaced differently.
- **Keep a picture of each page.** Simple and exact, but wrong as soon as the window, zoom, level or notes change, and on every other device.
- **Attach a whole mark to one note.** Keeps every shape, but a circle around four notes would cover the wrong ones once the spacing changes.

## How it is built

- `src/core/score/marks.ts`: grouping lines into marks, choosing the kind, and turning points into places in time and back, from the measures and notes that were drawn. It has no interface, so paper and screen share it.
- Marks are kept with the song, for each level. The history keeps which marks were there after each change, not copies of them, so songs stay small. Lines are simplified when the pencil is lifted.
- `readDetails.ts` checks and copies them, with limits on how many marks, points and letters there can be. Words are always shown as text.
- A mark counts as a change for "Changed since the last copy".
- `PencilLayer` draws the marks over the score. `PencilTools` is the row of tools. `scorePdf` places the same marks on each page.

## Figma

C5, E3 and the Pencil tools card are drawn. They get "Words", and new states for typing and for rubbing out. C11 has the switch for printing already. F3 waits for Compose.

## Tests

Both kinds of mark at several widths and zooms, marks cut between two lines, a mark near the edge, notes changed under a mark, songs saved before this, files with wrong or huge marks, undo across marks and notes, mouse, touch, stylus and keyboard, contrast of both colours, and marks in the PDF.
