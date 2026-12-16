import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderInApp } from '@/test/renderInApp';
import { SortHeading } from './SortHeading';

const show = (by: 'title' | 'opened', down = false) =>
  renderInApp(
    <table>
      <thead>
        <tr>
          <SortHeading column="title" sort={{ by, down }} onSort={() => {}} />
        </tr>
      </thead>
    </table>,
  );
/** The arrows drawn beside the name: two for a column that can sort, one for the way it sorts. */
const arrows = () => screen.getByRole('button').querySelectorAll('svg path').length;

test('shows two arrows on a column that can sort the list', () => {
  show('opened');
  expect(arrows()).toBe(2);
});

test('shows one arrow, the way it goes, on the column that sorts the list', () => {
  show('title', true);
  expect(arrows()).toBe(1);
  expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'descending');
});
