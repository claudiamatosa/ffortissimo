import { expect, test } from 'vitest';
import { shownHelp } from './shownHelp';

test('numbers every note unless asked otherwise, and never writes strings or note names', () => {
  expect(shownHelp()).toEqual({ fingers: true, strings: false });
  expect(shownHelp({ fingers: 'unusual' })).toEqual({ fingers: 'unusual', strings: false });
  expect(shownHelp({ fingers: false })).toEqual({ fingers: false, strings: false });
});
