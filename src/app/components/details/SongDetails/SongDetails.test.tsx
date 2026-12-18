import { screen } from '@testing-library/react';
import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import type { SongDetails as Details } from '@/core/project/types';
import { renderInApp } from '@/test/renderInApp';
import { SongDetails } from './SongDetails';

function Typed({ onChange }: { onChange: (details: Details) => void }) {
  const [details, setDetails] = useState<Details>({ title: 'hunter' });
  return (
    <SongDetails
      details={details}
      onChange={(next) => {
        setDetails(next);
        onChange(next);
      }}
    />
  );
}

test('starts with the name of the file, and keeps every change', async () => {
  const onChange = vi.fn();
  const { user } = renderInApp(<Typed onChange={onChange} />);
  const title = screen.getByLabelText('Song name');
  expect(title).toHaveValue('hunter');
  await user.clear(title);
  await user.type(title, 'Northbound');
  await user.type(screen.getByLabelText('By'), 'Noor Haddad');
  await user.type(screen.getByLabelText('Link to the original'), 'https://example.org/northbound');
  expect(onChange).toHaveBeenLastCalledWith({
    title: 'Northbound',
    composer: 'Noor Haddad',
    link: 'https://example.org/northbound',
  });
});

test('says when the link isn’t a web address, once typing has finished, and leaves it out', async () => {
  const onChange = vi.fn();
  const { user } = renderInApp(<Typed onChange={onChange} />);
  const link = screen.getByLabelText('Link to the original');
  await user.type(link, 'not a link');
  expect(screen.queryByText('This doesn’t look like a web address.')).not.toBeInTheDocument();
  await user.tab();
  expect(link).toHaveAccessibleDescription('This doesn’t look like a web address.');
  expect(link).toHaveAttribute('aria-invalid', 'true');
  expect(onChange).toHaveBeenLastCalledWith({ title: 'hunter' });
  await user.clear(link);
  expect(screen.queryByText('This doesn’t look like a web address.')).not.toBeInTheDocument();
});
