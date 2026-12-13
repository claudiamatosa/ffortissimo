import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { SectionMarks } from '@/app/components/playback/SectionMarks/SectionMarks';
import { SectionPegs } from './SectionPegs';

export default { title: 'App/Playback/SectionPegs', parameters: { width: 480 } } satisfies Meta;

const measures = [0, 1, 2, 3].map((i) => ({
  start: i,
  end: i + 1,
  left: i * 110 + 20,
  right: i * 110 + 130,
  inner: i * 110 + 20,
  top: 60,
  gap: 10,
}));

function Working() {
  const [{ first, last }, change] = useState({ first: 1, last: 2 });
  const section = { from: first, to: last + 1, measures };
  return (
    <div style={{ position: 'relative', height: 140 }}>
      <SectionMarks {...section} />
      <SectionPegs {...section} onChange={change} />
    </div>
  );
}

export const Default: StoryObj = { render: () => <Working /> };
