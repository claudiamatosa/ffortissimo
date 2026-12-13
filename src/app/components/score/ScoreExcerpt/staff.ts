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
/** Where the notes start, after the clef and the key. */
export const startOf = (fifths: number) => 30 + Math.abs(fifths) * SIGN_WIDTH;
