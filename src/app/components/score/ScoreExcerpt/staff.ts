/** The size of the picture. */
export const WIDTH = 270;
export const LINE = 92;
/** Between two lines of the staff. */
export const GAP = 8;
const BOTTOM = 66;

/** How far down a line or space is, counted from the bottom line. */
export const yOf = (step: number) => BOTTOM - (step * GAP) / 2;
