import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Badge } from './Badge';
import styles from './Badge.module.css';

test('keeps names out of translation, but not ordinary words', () => {
  render(
    <>
      <Badge name tone="positive">
        CC BY
      </Badge>
      <Badge>Ready</Badge>
    </>,
  );
  expect(screen.getByText('CC BY')).toHaveAttribute('translate', 'no');
  expect(screen.getByText('CC BY')).toHaveClass(styles.positive);
  expect(screen.getByText('Ready')).not.toHaveAttribute('translate');
});
