/** A part of the window, in pixels from the top left. */
export interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface Size {
  width: number;
  height: number;
}

/** Kept clear around the card, and between it and what it is about. */
const EDGE = 16;
/** How far the ring stands off from what it is around. */
const RING = 6;

const within = (value: number, least: number, most: number) => Math.max(least, Math.min(value, Math.max(least, most)));

/** The ring around a part of the page, a little outside it and never outside the window. */
export function ringAround(target: Box, window: Size): Box {
  const top = Math.max(2, target.top - RING);
  const left = Math.max(2, target.left - RING);
  const bottom = Math.min(window.height - 2, target.top + target.height + RING);
  const right = Math.min(window.width - 2, target.left + target.width + RING);
  return { top, left, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
}

/**
 * Where the card goes: beside what it is about, on the first side with room for all of it, which is tried below, above,
 * to the right and to the left. With no room on any side it covers a corner, and with nothing to point at it is in the
 * middle.
 */
export function placeCard(target: Box | undefined, card: Size, window: Size): { top: number; left: number } {
  const mostTop = window.height - card.height - EDGE;
  const mostLeft = window.width - card.width - EDGE;
  if (!target) return { top: Math.max(EDGE, mostTop + EDGE) / 2, left: Math.max(EDGE, mostLeft + EDGE) / 2 };
  const bottom = target.top + target.height;
  const right = target.left + target.width;
  const across = within(target.left + (target.width - card.width) / 2, EDGE, mostLeft);
  const along = within(target.top + (target.height - card.height) / 2, EDGE, mostTop);
  if (bottom + EDGE <= mostTop) return { top: bottom + EDGE, left: across };
  if (target.top - EDGE - card.height >= EDGE) return { top: target.top - EDGE - card.height, left: across };
  if (right + EDGE <= mostLeft) return { top: along, left: right + EDGE };
  if (target.left - EDGE - card.width >= EDGE) return { top: along, left: target.left - EDGE - card.width };
  return { top: within(target.top + 2 * EDGE, EDGE, mostTop), left: Math.max(EDGE, mostLeft) };
}
