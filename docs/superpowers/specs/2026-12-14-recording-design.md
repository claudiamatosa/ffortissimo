# Recording in Compose

**Goal:** sing, hum or play a tune, and see it written on the page, ready to correct.

**Status:** built on 2026-12-14, with the sound kept from the start. This is part 2 of Compose (`2026-12-14-compose-design.md`).

**Not included:** keeping several versions side by side, recording on phones, and hearing or seeing the recording with the music (all part 3), chords, and recording into songs that came from a recording or a file.

## What the test showed

Three real recordings on 2026-12-14: a violin and two sung tunes, and made-up sounds before that.

- A simple method without a model found all 34 notes of the violin recording, in order. The pitch model in the app added a wrong note, and often joins repeated notes. The simple one is also faster, and needs no download.
- Two things were added after hearing that recording, and have to be tested on others: joining very short pieces, and letting the key decide when a note is between two pitches.
- Rhythm is the weak part. Without clicks to follow, the player was three beats behind after 33. So the clicks go on all the way through, and the app knows where each beat is.

## Recording

- **Record** is a red button on the playback bar in Compose, also with the key `R`. `R` or the same button stops.
- The first time, the browser asks to use the microphone. Before that, a note says that the sound stays on this device, and that headphones work best.
- One measure of clicks comes first, with the number of beats left. The clicks go on while recording.
- **It starts at the selected measure**, or after the last note. What was in the measures that are recorded is replaced, and measures are added as they are needed.
- The notes appear on the page a moment after they are sung. When the recording stops, all of it is looked at again, so some notes can still change.
- The whole recording is one step for undo.
- It stops by itself at the longest song that can be kept.

## Afterwards

A message below the music has two choices and what was written:

- **Easy to read** (chosen at first) rounds to simple rhythms. **As sung** stays closer. Switching writes the same recording again, as long as nothing else was changed since.
- Everything can be corrected as usual.

## Keeping the sound

- The sound is kept with the song in this browser, and in the files that are saved, so that part 3 can play it with the violin and draw the voice over the staff.
- "Delete the sound", in the message after recording, keeps only the notes.
- It goes with the notes: undo takes both away and redo brings both back. Once a recording can't come back, its sound is deleted.
- It is compressed like the recordings of songs, to about 200 KB for 10 seconds. Safari can't do that well, so there it stays about 1 MB.

## How notes are chosen

- The song's key decides for notes that fall between two pitches. On an empty page, the key is found from the first recording, and can be changed as usual.
- The tuning of the whole recording is taken into account, so singing a little flat all the way through is no problem.
- What fits the violin stays in the octave it was sung or played in. Otherwise the whole tune is moved by octaves, so that it keeps its shape.

## When it doesn't work

| What happened                            | What the app says                                                            |
| ---------------------------------------- | ---------------------------------------------------------------------------- |
| The microphone was refused               | How to allow it in the browser, and that notes can be typed                  |
| There is no microphone                   | That one is needed                                                           |
| Nothing was heard                        | To go closer, or check which microphone is used. Nothing on the page changes |
| The sound was cut off, such as by a call | What was recorded until then is written                                      |

## Approaches

- **A simple method on this device (chosen).** Small, fast enough to show notes at once, and the best in the test. It hears one note at a time, which is all a tune needs.
- **The pitch model.** Already in the app, and works for chords, but worse at repeated notes and slower to start.
- **The same steps as for songs.** They separate a voice from other instruments, which isn't needed here, and take a 260 MB download.

## How it is built

- `src/core/audio/recorder.ts` gives sound from the microphone in small pieces, with the corrections that browsers make for calls turned off, as they distort music.
- `src/core/recording/pitch.ts` finds the pitch every hundredth of a second, and `notes.ts` turns that into notes. Both are fast enough for the page itself, at about 2 hundredths of a second for each second of sound, so there is no worker.
- The delay between a click and the microphone is taken off, from what the browser reports. What is left is evened out by `rhythm.ts`, as for songs.
- `rhythm.ts` and `score.ts` already write sung notes as music. Easy to read is the rhythm of the Beginner level, and As sung that of Expert.
- Each recording is a `Take` in the song: where it starts, the tempo, and the notes that were heard. Versions in the history list the takes they have, as they do for pencil marks. The sounds are beside the other recordings in the library, each with a key of its own, and are read only when they are needed.
- The security policy stays as it is, as nothing leaves the page.

## Figma

F2 shows the button and the red line where the recording is. The first version is F7 (before the first recording), F8 (counting in), F9 (recording) and F10 (the two choices afterwards). Tablets have the same layout, so they are not drawn again. "Your voice", "Into" and "Hear while you sing" stay marked as later.

## Tests

- The made-up sounds become tests: singing, humming and violin, out of tune and off the beat, repeated notes, low voices, 3/4 and 6/8, and clicks that reach the microphone. Each has a least share of right notes that it must reach.
- The real recordings are private, so they are not added to the code. They stay in `.tmp`, to check against by hand.
- In the browser, with a made-up microphone: recording on an empty page, over other notes and past the end, undo, the two choices, each error, leaving while recording, that nothing is sent anywhere, and that the sound comes back from a saved file.
