import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, test } from 'vitest';
import { WorkflowStep } from './WorkflowStep';

const show = (props: { to?: string; current?: 'step' | 'page' | false }) =>
  render(
    <MemoryRouter>
      <WorkflowStep marker="02" {...props}>
        Review
      </WorkflowStep>
    </MemoryRouter>,
  );
const step = () => screen.getByRole('link', { name: 'Review' });

test('goes to a page, and is marked when that page is open', () => {
  show({ to: '/songs', current: 'page' });
  expect(step()).toHaveAttribute('href', '/songs');
  expect(step()).toHaveAttribute('aria-current', 'page');
});

test('has no mark when its page is not open', () => {
  show({ to: '/songs', current: false });
  expect(step()).not.toHaveAttribute('aria-current');
});

test('goes nowhere before there is a song', () => {
  show({});
  expect(step()).toHaveAttribute('aria-disabled', 'true');
  expect(step()).not.toHaveAttribute('href');
});
