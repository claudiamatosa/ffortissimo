import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ZoomChoice } from './ZoomChoice';

export default { title: 'App/Editor/ZoomChoice', parameters: { width: 240 } } satisfies Meta;

function Demo() {
  const [zoom, setZoom] = useState(1);
  return <ZoomChoice zoom={zoom} onChange={setZoom} />;
}

export const Default: StoryObj = { render: () => <Demo /> };
