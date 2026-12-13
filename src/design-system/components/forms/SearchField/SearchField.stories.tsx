import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { SearchField } from './SearchField';

export default { title: 'Design system/Forms/SearchField', parameters: { width: 560 } } satisfies Meta;

function Working() {
  const [value, setValue] = useState('');
  return (
    <div style={{ padding: 16, background: 'var(--surface-bar)' }}>
      <SearchField label="Find a song" value={value} onChange={setValue} />
    </div>
  );
}

export const Default: StoryObj = { render: () => <Working /> };
