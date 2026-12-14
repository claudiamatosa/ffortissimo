# A second violin in Compose

**Goal:** write a second violin under the first one, hear both together, and practise or print either of them.

**Status:** approved on 2026-12-14. Steps 1 and 2 are built. Recording with the other violin (step 3) is next. This is part 4 of Compose (`2026-12-14-compose-design.md`), and the last one.

**Not included:** more than two violins, other instruments, a second violin that is made up automatically, songs that came from a recording or a file (sheet music with two violins still opens with the first one only), and ideas with two violins.

It is built in three steps, and each one is useful without the ones after it.

## 1. Write it and hear it

- **Add a second violin** is a button under the music. It adds an empty staff under the first on every line, joined by a bracket, with the names "Violin 1" and "Violin 2" at the side.
- **One violin is open at a time.** Pressing a note or an empty place in the other one opens it, and so does pressing its name, or the key `V`. The name of the open one is marked. The other one stays just as easy to read.
- Everything in the panels works on the open violin: notes, rests, signs on notes, strings, fingers, recordings and ideas. Pencil marks belong to the violin they are drawn on.
- **The violins share** the measures, the time signature, the key, the tempo, and the repeats and jumps. Changing one of those changes both.
- **Mute** is a button beside each name, and silences that violin with its recordings. Each has a volume of its own in the Sound panel. The tone is shared.
- A pause over a note in either violin holds both, or they would drift apart.
- **Endings have both violins.** "Try another ending" empties both from that measure, and choosing an ending brings both back.
- **An idea is one tune.** It is kept from the open violin, and put into the open one. That is also how to copy a passage to the other violin.
- **Remove the second violin** is a button under the music, in the place of the one that adds it. It can be undone, as can everything here. Undo opens the violin that it changes.

## 2. Practise, print and export it

- Practice gets a choice in Playing help: Violin 1, Violin 2 or both. At first it is both. Fingers, strings and the fingerboard follow the open violin.
- Muting works in Practice too, to play one violin along with the other: beside the names, and with a switch for each violin in Sound, which also works when only one is shown.
- Phones show only the open violin, as two staves leave too little music on the screen. The same choice is there.
- The menu for printing asks what to print: both together, Violin 1 or Violin 2. MusicXML files always have both, as two parts.
- Your songs shows "Composed duet" as where the song is from.

## 3. Record it with the first one

- Recording goes into the open violin, as it does now.
- **Hear the other violin** is a switch for recording, and is off at first. It needs headphones, and says so: without them, the microphone hears the other violin too, and its notes get written.
- With it on, the other violin plays from the measure that is counted to the end, together with the clicks.
- The voice is drawn over the staff that it was sung for.

## Changed from the design

F1 to F4 show an earlier idea, with some differences:

- **No Solo.** With two violins, "solo" on one is the same as "mute" on the other.
- **No "Into" in the panel for recording.** Recording into the open violin is easier to see, as the notes appear there.
- **No "Add a part"** after the second violin.

## Approaches

- **One violin open at a time, and the other one beside it (chosen).** The editor, recording, strings and Practice keep working on one line of notes, as they do now. What is new is the drawing, the sound, and what is kept.
- **A score with any number of parts.** Closer to other programs, and needed for a quartet. But every function that reads notes would have to say which part it means, in about 60 files, for something nobody has asked for.
- **The second violin as a song of its own, linked to the first.** Simple to keep, but measures added to one would have to be added to the other, and undo would be in two places.

## How it is built

- Each version in the history gets an optional `second`: the notes, rests and tuplets of the second violin. Both are in one history, so undo stays in order. Recordings and pencil marks get an optional `violin`.
- `score` in the open song is the open violin, with the shared measures, key, tempo and signs, so that what uses it doesn't change. The other one is beside it. Which one is open is kept in the settings.
- Changes to measures, the time signature and the key go through `edit.ts` for both violins at once, as do endings, so that they always have the same measures. A time signature that would cut a triplet in either one is refused.
- `performance.ts` works out one order and one set of pauses from both, and then the notes of each.
- The player gets a second violin as another track. It is made when it is first heard, so songs with one violin take no more memory than now.
- `musicxml.ts` writes two parts. The drawing is read for every staff, where today only the first one is.
- `readDetails.ts` checks the second violin with the same limits as the first, and that its notes fit the same measures. The file version stays 7, because no app with version 7 has been published.

## Risks

- **Drawing.** Tested first, before anything else was built: notes at the same time are at most 2.4 px apart, and two staves take about 40% longer to draw than one. With 64 measures that is 45 ms instead of 35 in Chrome, 73 instead of 55 in Safari, and 80 instead of 59 in Firefox, so typing stays as quick as it is now.
- **Pressing between the staves.** Low notes of the first violin and high notes of the second are in the same space. The nearest staff wins, and the arrow keys reach every note.

## Figma

Done before the code of each step. New screens after F14: adding the second violin, writing in it, printing two violins, and recording with the other one. Practice gets a screen with two violins. F15 and F16 are drawn (step 1), and C14 to C17 and C14 on the phone (step 2). F1 to F4 move to "Earlier ideas" with the last step, as nothing in them is still to come. "Catching an idea" on the phone is marked as not planned.

## Tests

- Both violins after every kind of change: measures added and removed, another time signature and key, endings, ideas, and undo of each, including undo that opens the other violin.
- A pause in only one violin, repeats and jumps, and a second violin that is empty or ends early.
- Files: everything comes back, broken second violins are refused, and songs without one open as before.
- In the browser: a duet written with only the keyboard, the same with buttons on a tablet, muting, printing each choice, recording with a made-up microphone, a phone, and the memory and drawing time of a long song.
