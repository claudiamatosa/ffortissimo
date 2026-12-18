/** The size of the picture. */
export const WIDTH = 360;
export const LINE = 92;
/** Between two lines of the staff. */
export const GAP = 8;
const BOTTOM = 66;

/** How far down a line or space is, counted from the bottom line. */
export const yOf = (step: number) => BOTTOM - (step * GAP) / 2;

/** Between two signs of the key. */
export const SIGN_WIDTH = 7.5;
/** The room a time signature takes, after the key. */
export const TIME_WIDTH = 16;

/** Where the notes start, after the clef, the key and the time signature, when the line has one. */
export const startOf = (fifths: number, hasTime = false) =>
  30 + Math.abs(fifths) * SIGN_WIDTH + (hasTime ? TIME_WIDTH : 0);
