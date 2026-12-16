import type { PracticeSettings } from '@/core/project/types';
import type { Help } from '@/core/score/musicxml';

type Shown = Pick<PracticeSettings, 'fingers'>;

/** What is written around the notes on the page, from the switches under Show: finger numbers at most, on every note or
 * only where the string isn't the usual one. Strings and note names aren't on the page. */
export const shownHelp = ({ fingers = true }: Shown = {}): Help => ({ fingers, strings: false });
