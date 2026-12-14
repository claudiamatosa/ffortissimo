# Compose

**Goal:** someone with a tune in mind can start from an empty page and end with a violin score to practise, save and print.

**Status:** waiting for approval of part 1. Parts 2 to 4 are outlines, and each gets its own plan before it is built.

This replaces the design for writing a score from scratch of 2026-12-12 (commit `caba5f3`), and keeps its choices about typing notes.

## The parts

| Part                 | What it adds                                              | What it depends on                                       |
| -------------------- | --------------------------------------------------------- | -------------------------------------------------------- |
| 1. The empty page    | New songs, written by hand, and the Compose mode for them | Nothing new                                              |
| 2. Recording         | Sing or play into the microphone, and the notes appear    | Part 1, and a test of how well short recordings are read |
| 3. Endings and ideas | Several versions of a passage, kept side by side          | Part 2                                                   |
| 4. A second violin   | More than one part, with mute and solo                    | Part 1                                                   |

Every part is useful without the ones after it.

# Part 1: the empty page

**Not included:** an on-screen piano, MIDI keyboards, a short first measure (it is written after rests), time signatures that change during a piece, and everything in parts 2 to 4. Figma shows those on F1 and F2, and they are left out of the app until they work.

## Starting

- **New song** is a button beside "Add music" on Your songs, and the key `N`.
- It opens Compose straight away, with no form: four empty measures, C major, 4/4, 84 beats a minute, named "New song".
- The song is kept in the browser from the first note. Leaving before that keeps nothing, so empty songs don't pile up.
- Phones show "Composing needs a bigger screen", as Arrange does.

## The page

- **Above the music:** the key and the time signature, each a menu, then the pencil and the size.
- **Left, "Write":** lengths, the notes C to B, a rest, sharp, flat and natural, back one note, add and remove a measure.
- **Right, "Selected note":** the same panel as in Arrange, with strings and fingers.
- **The bar:** play, speed, repeat and sound, as in the other modes. Speed is the tempo of the song here, so it is also what gets printed.

The Compose tab is shown only for songs started this way. Songs from recordings and sheet music get it with part 2, as their measures have to follow a recording.

## Writing notes

| Key         | What happens                                                     |
| ----------- | ---------------------------------------------------------------- |
| A to G      | Writes that note, and moves on by the chosen length              |
| 0           | Writes a rest, and moves on                                      |
| 1 to 5      | Chooses a length, as in Arrange                                  |
| .           | Adds or removes the dot                                          |
| Up, Down    | Move the note just written by a step, or by an octave with Shift |
| + and −     | Raise or lower it by a half step                                 |
| Backspace   | Takes it away, and moves back                                    |
| Left, Right | Move to another place                                            |
| Escape      | Goes from writing to selecting                                   |

- Every key also has a button, and pressing the staff writes a note there.
- A letter gives the octave nearest to the note before. The first note goes nearest to the middle of the staff.
- A note is heard when it is written or its pitch changes, unless the music is playing. "Hear notes" turns this off.
- A note that is too long for its measure goes on in the next one, tied.
- When the last measure is full, the next note adds another, up to the longest song that can be saved.
- While writing, letters are notes. The keys for strings (G, D, A, E) and for the pencil (P) work while selecting.
- The same keys work for "Note" in Arrange, where they can't add measures.

## Key, time signature and measures

- **Another key** keeps the pitch of every note, and writes it as that key does.
- **Another time signature** keeps every note in its place in time, and moves the bar lines. One that would cut a triplet in two can't be chosen, and the menu says why.
- **Add measure** puts an empty one after the selected measure. **Remove measure** takes the selected one with its notes. A song keeps at least one.
- Notes, tuplets, slurs, signs and pencil marks after that place move with their measures.
- All of these can be undone.

## Approaches

- **An empty sheet music song, opened in a page of its own (chosen).** A written song is kept, played, practised and exported as sheet music songs already are. Compose can grow with the next parts without changing Arrange.
- **Only a button that opens an empty song in Arrange.** Less to build, but Arrange would fill up with recording and endings later.
- **Recording first.** Closer to the main idea of Compose, but notes that are heard wrongly need a place to be corrected, which is this part.

## How it is built

- `src/core/project/newSong.ts` makes a song with an empty `sheet` and `written: true`.
- Versions in the history get optional `measures`, `meters`, `key` and `bpm`, so that undo covers them. All changes go through `edit.ts`.
- The beats and the duration are worked out again when measures or tempo change.
- `src/core/score/write.ts` chooses octaves and the next place. It has no interface.
- `readDetails.ts` checks the new fields, and each version against the number of measures it has. `VERSION` becomes 7, because an older app would refuse notes in added measures. Earlier files still open.
- One note is heard through a small player, so that writing never works out the sound of the whole song again.
- `src/app/pages/compose` uses the score, panels and tools of Arrange. What both use moves to `src/app/components`.

## Figma

F1 changes to this first version: "Write" in place of "Ideas", and "Selected note" in place of "Recording". New screens: a song being written, the menus for the key and the time signature, and the phone. The screens with recording, endings and parts stay, marked as coming later.

## Tests

- Octaves and limits, every key, time signatures with notes across the new bar lines, measures added and removed with everything that moves, undo of each, files from before, and broken files.
- In the browser: eight measures written with only the keyboard and found after a reload, the same with buttons on a tablet, 40 notes typed without pausing, a song that is left empty, practising and printing a written song, and the phone.

# Outlines of the other parts

**2. Recording.** `R` records after one measure of clicks. The app already finds notes in singing, but with about 260 MB of tools, and only once a recording is finished. Finding one voice without other instruments may need only the small model for pitch. To be tested first, with real singing and violin: how well short ideas are read, how soon notes can appear, and in which browsers. Recordings never leave the device.

**3. Endings and ideas.** "Try another ending" keeps what is there and starts again from a chosen measure. One ending is in the score at a time. Other ideas are kept with the song, to play or to put into the score.

**4. A second violin.** The largest change underneath, as a score has one line of notes today. Playback, history, files, exports and the editor all have to know about parts.
