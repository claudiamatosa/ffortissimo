# Strings and fingers

**Goal:** a learner can see which string and finger each note is played with, and someone who arranges can change it.

**Status:** approved on 2026-12-14 and built, with a menu for printing added.

**Not included:** double stops, harmonics, and choosing easier positions by level. The order in which strings are tried is in one place, so a rule for each level can be added later.

## How a string is chosen

For each note, the first of these that applies:

1. **Changed by hand** in Arrange.
2. **Written in the sheet music:** a string, an open string sign, or a finger that fits only one string in first position. A4 with finger 4 is on the D string.
3. **The open string,** when the note is G3, D4, A4 or E5.
4. **First position,** on the highest string that is below the note.
5. **The E string in a higher position,** above B5. The hand stays where it is for as long as the notes fit, so that it moves as little as possible.

With rules 3 and 4, the fourth finger is used only where there is no open string instead: for B5, and for notes just below an open string that are written as flats, such as E flat on the A string.

The finger follows from the string and the spelling of the note: one line or space above the open string is the first finger, two is the second. F and F♯ on the D string are both the second finger, low and high.

## Approaches

- **Work strings out when the score is shown, and keep only what someone chose (chosen).** Existing songs get strings at once, files stay small, and a better rule later improves every song.
- **Keep a string with every note.** Simple to read, but old songs would need converting, and changing a pitch would leave a string that no longer fits.

## What people see

- **Playing help** (Practice) shows the fingerboard with the current note, its string and its finger, and two new switches: "Strings" and "Finger numbers". Both are on at first.
- **On the music,** finger numbers are above the notes. The string is below as one gray letter, only where it changes, so that it doesn't get in the way of reading.
- **Selected note** (Arrange) shows the fingerboard and every string the note can be played on, with the finger for each. "The next A too" applies the choice to every later A that nobody has changed, and to those that were played like this one. It is off at first, and for each note that is selected.
- `G`, `D`, `A` and `E` choose a string while the score has the keyboard.
- **Printing** asks what to include, with a switch each for strings and finger numbers. Both are on whenever it opens, and change only the PDF. Pencil marks join them in step 8.
- **MusicXML** always has both, as other apps can hide them.

## How it is built

- `src/core/score/strings.ts` works out the string, finger and position of every note. Nothing else decides them.
- A written note gets an optional `string`. `readDetails.ts` checks and copies it, and `edit.ts` changes it. Changing the pitch removes the finger, and a string that the new note can't be played on.
- `readMusicXml.ts` also reads strings and open string signs. `musicxml.ts` writes them: as signs in files, and as words where the score is drawn. The words are written like the words of a song, so that the drawing library keeps them apart on one line.
- A finger that is already saved with a song counts as chosen by hand.

## Figma

C1 to C6, E1, E2 and E8 show strings. C11 is the menu for printing. Fingerboard, Switch list, Print dialog and String choice have cards.

## Tests

Every rule, the edges of each string, sharps and flats, notes that stay in a high position, sheet music with and without strings, songs saved before this, and the switches, keys and fingerboard in the browser on every device.
