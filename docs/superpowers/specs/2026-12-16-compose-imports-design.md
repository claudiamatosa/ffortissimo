# Compose for imported songs

**Goal:** songs from a recording or from sheet music open in Compose too, as people want to add a second violin, record ideas or change the key of a song they imported.

**Chosen:** all of Compose, except what changes the timing. The backing of an imported song, from the recording or from the piano part of the sheet music, is tied to its beats, so the backing would drift if the measures changed.

## What an imported song can and can't do in Compose

| Can                                                     | Can't                                               |
| ------------------------------------------------------- | --------------------------------------------------- |
| Change the key (notes keep how they sound)              | Change the time signature: the menu isn't shown     |
| Write and change notes, as in Arrange                   | Change the tempo: Speed stays the speed of practice |
| Record from the microphone, up to the last measure      | Add or remove measures                              |
| Keep, play and put in ideas, if they fit before the end | Try other endings: the button and `T` aren't there  |
| Add and remove a second violin                          |                                                     |

- Recording stops at the end of the last measure, as it does when a written song is as long as it can be.
- An idea that would go past the last measure is refused: "This idea is longer than the measures left after this one."
- Any change that would alter the measures, time signature or tempo of an imported song is refused, as a safety net.

## Kept

- Changes to an imported song are kept with `recordPage`, without `measures`, `meters` and `bpm`, which come from the recording or the file. The key, second violin, recordings (`pieces`) and ideas are kept as for written songs.
- `readDetails` reads the key, second violin, pieces, ideas and takes of imported songs, and never endings, measures, time signatures or tempos.
- An imported song with any of these is saved as file version 7. Version 6 and 7 aren't published, so no file anyone has is affected.

## Approaches

- **All of Compose, minus timing (chosen).** The backing stays in step.
- **Only songs from sheet music.** Simpler, but songs from a recording, where a second violin is most wanted, would be left out, and sheet music with a piano part has a backing too.
- **Everything, and the backing drifts.** The backing would no longer match the notes while practising.

## Tests

Unit tests for keeping and reading the new parts, and in the browser: an imported song in Compose without the time signature and endings, with a new key, a second violin and a recording that stops at the end, and the quality checks.
