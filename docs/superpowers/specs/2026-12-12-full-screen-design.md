# Full screen

**Goal:** play along with the score filling the whole screen, on a phone, tablet or computer. A bar at the top shows the name of the piece and a close button, and the playback bar stays at the bottom.

**Not included:** the edit page, and changing the accompaniment, sound, speed or repeat without closing full screen.

## Approaches

- **The practice page expands (chosen).** Playback belongs to the page, so opening and closing never stops the music.
- **A separate page.** Simpler, but playback would stop.
- **Only the browser's own full screen.** Doesn't work on iPhones, where Safari allows it only for video.

## What people see

- A "Full screen" button above the score on the practice page. On phones it is an icon.
- The score without its title, in larger notes on tablets and computers. It follows the music, and pressing a note or using the arrow keys starts from there, as on the page.
- The close button, Escape, and the Back button or gesture all close it. Playback goes on, and the button that opened it has focus.
- The browser's own bars are hidden where it allows that. Elsewhere, the score fills the page between them.
- The screen stays on while it is open, where the browser allows that.

## How it is built

- The address gets `?view=full`, so Back closes it. `useFullScreen` in `pages/practice` opens and closes it, and asks the browser for its own full screen, which can be refused without a message. If the browser leaves full screen by itself, the score closes too.
- `useWakeLock` in `src/shared` keeps the screen on. Browsers stop that when the tab is hidden, so it asks again when the tab is back.
- `PracticePage` keeps the playback, and shows either the page or `FullScreenScore`, which has `FullScreenBar`, `ScoreReader` with `full`, and `Transport`.
- `ScoreView` gets the `zoom` that `useDrawnScore` already has: 1 up to 700 px wide, 1.3 up to 1100 px, then 1.5, as a music stand is further away than a hand.

## Steps

1. **Figma:** icons `full-screen` and `close`, `Full-screen bar` with a card, the button in the reader header, and J6 on each device, with arrows and prototype links from J1 and back.
2. **Logic, tests first:** `useWakeLock` (asks, asks again when visible, lets go, and copes without support) and `useFullScreen` (opens, closes by button, Back and the browser, and copes with a refusal).
3. **Interface, tests first:** `FullScreenBar`, `FullScreenScore`, the button, and `full` in `ScoreReader`. Playback goes on when opening and closing.
4. **End to end:** open and close in each way while the music plays, choose a note, no scrolling of the page, reload while open, and both states in the accessibility checks on every device.
5. All the checks, a review, and the question before merging.
