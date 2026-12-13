import type { Meta, StoryObj } from '@storybook/react-vite';
import { DownloadRow } from './DownloadRow';

export default { title: 'Design system/Actions/DownloadRow', parameters: { width: 320 } } satisfies Meta;

export const Default: StoryObj = { render: () => <DownloadRow label="To print" format="PDF" onClick={() => {}} /> };
export const BeingMade: StoryObj = {
  render: () => <DownloadRow label="To print" format="PDF" disabled onClick={() => {}} />,
};
