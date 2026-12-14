# Endings and ideas in Compose

**Goal:** hear and see what was sung together with the notes, try several endings without losing any, and keep tunes that have no place in the song yet.

**Status:** approved on 2026-12-14. Steps 1 to 3 are built, and step 4, ideas on a phone, was left out on the same day. This is part 3 of Compose (`2026-12-14-compose-design.md`).

**Not included:** a second violin, mute and solo, and "Into" and "Hear while you sing" (part 4), the voice in Practice, Arrange and audio exports, and songs that came from a recording or a file.

It is built in four steps, and each one is useful without the ones after it.

## 1. Hear and see the recording

- **Your voice** is a new sound on the bar, with a volume of its own. It plays in time with the violin and the clicks, so both can be compared or either one turned off.
- It is heard from the start in Compose, at a lower volume than the violin.
- **The voice is a pale raspberry line over the staff**, as on F2. Its height is the exact pitch, so slides and flat notes can be seen next to the notes that were written. A switch, "Your voice", hides it. Both switches and the volume are in the Sound panel.
- At another speed, the voice is stretched and keeps its pitch, as recordings are now. The same happens when the tempo is changed after recording.
- The voice stays where it was sung. Moving a note doesn't move it, but adding or removing a measure before it does.
- The voice follows repeats and jumps in the score.
- Deleting the sound takes the line away too.

## 2. Other endings

- **Try another ending** (key `T`) is in a new panel on the left, "Ideas", and starts at the selected measure. What was there, up to the end of the song, is kept as Ending 1, and the page is empty from that measure, for Ending 2.
- The new ending can be recorded or typed.
- The panel lists the endings, with the length and the shape of the tune. Choosing one puts it in the score. **One is in the score at a time**, and that one is played, practised, printed and exported.
- The measures before the endings are shared, so a correction there counts for all of them. Changes after that belong to the ending in the score.
- **All endings start at the same measure.** To try endings somewhere else, "Keep this ending" finishes first: the chosen one becomes the normal music, and the others become ideas.
- The ending in the score can be renamed, deleted, kept, or made an idea.
- The time signature can't be changed while there are several endings, as the bar lines of the others would move too. The menu says so.
- When an ending is recorded, the measure before it is played with the clicks of the count, so that the new one can follow on from it.

## 3. Other ideas

- An idea is a short tune that is kept with the song and is not in the score.
- **Record an idea** in the panel records one without touching the page. Measures of the page can also be kept as an idea: from the selected note to the last one, or the part that is marked with Repeat.
- Each idea can be played, renamed and deleted. **Put in at measure 3** writes it at the selected measure, or after the last note, in place of what is there. It follows the time signature, key and tempo of the song, and an empty page gets the key of the idea. The idea is kept, so it can be used again.
- Ideas keep their own sound, in the same way as recordings on the page.

## 4. Ideas on a phone

- Phones show "Composing needs a bigger screen" today. Instead, a song that was started in Compose opens a small page there: a large Record button, the notes as they are heard, and the list of ideas.
- The notes can be played, but not corrected. The page says to finish on a tablet or computer.
- Songs are only in the browser they were made in, so an idea from a phone gets to a computer as a saved file. The page offers "Save a copy" for that. **This makes it less useful than it looks in the design,** so it comes last.

## The panels

There are two panels today, "Add" on the left and "Selected note" on the right. "Ideas" shares the left side with "Add", as two tabs at the top of one panel, so that the music keeps its width.

## Undo

Everything here is one step each, also for ideas, which the plan had apart from undo at first. Otherwise, undoing "Keep" would bring the endings back and leave copies of them in the ideas.

## Approaches

- **One place with several endings (chosen).** Easy to understand, and always clear which music is shared.
- **Different versions of any passage, anywhere.** More freedom, but versions could overlap, and it would be hard to see which of them belong together. "Keep this ending" and ideas cover most of that.
- **A copy of the whole song for each ending.** Simple to build, but a correction at the beginning would have to be made in every copy.

## How it is built

- The voice becomes another track of the player. It is placed by `performance.ts`, like the recordings of songs, and stretched by `stretch.ts`.
- The line is worked out from the sound when a song is opened, with `pitch.ts`, so nothing more is saved. It is drawn over the score, as pencil marks are.
- The delay that is taken off the notes of a recording is also taken off the sound, or the voice would be heard late.
- Each version in the history has `pieces`: which stretch of which recording is where in the score (`pieces.ts`). Adding, removing and recording over measures only cut and move them, so undo works by itself.
- An ending keeps the notes, rests, signs, tuplets, pencil marks and recordings from its first measure on. Each version in the history has the list of endings, which they share in memory, so the same ending is not copied. In files it is, which compresses well.
- Cutting the score and joining it goes through `edit.ts` (`scoreFrom`, `withScoreFrom`). Slurs across that place end there, and a note held over it begins again.
- `readDetails.ts` checks every ending and idea with the same limits as the score. Their sounds count towards the limit for saved files.
- The file version stays 7, because no app with version 7 has been published yet.

## Figma

F1 to F4 show an earlier idea of these panels. The voice over the notes is on F10, and the Sound panel with the voice on F11. Trying another ending is F12, and two endings F13, with the ideas in the same panel. Recording an idea is F14. The phone screen is updated. F1 to F4 stay marked as later, for part 4. Figma is done before the code of each step.

## Tests

- The voice at each speed, after a change of tempo, with repeats, and after measures are added and removed before it.
- Endings: switching back and forth loses nothing, a correction at the beginning counts for all, undo of each step, a slur or triplet across the place, pencil marks, and endings of different lengths.
- Ideas in another time signature than the song, and at the end of the longest song.
- Files: everything comes back, broken endings are refused, and files from before still open.
- In the browser: each step with a made-up microphone, on computers and tablets, with the keyboard only, and the memory that is used after switching many times.
