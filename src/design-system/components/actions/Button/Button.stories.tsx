import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';

export default { title: 'Design system/Actions/Button' } satisfies Meta;

export const Primary: StoryObj = { render: () => <Button appearance="primary">Action</Button> };
export const Secondary: StoryObj = { render: () => <Button>Action</Button> };
export const WithIcon: StoryObj = {
  render: () => (
    <Button appearance="primary" icon="download">
      Action
    </Button>
  ),
};
export const OnDark: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, padding: 16, background: 'var(--background-app)' }}>
      <Button appearance="on-dark">Action</Button>
      <Button appearance="quiet">Action</Button>
      <Button appearance="outlined-on-dark">Action</Button>
    </div>
  ),
};
export const Danger: StoryObj = { render: () => <Button appearance="danger">Action</Button> };
export const Disabled: StoryObj = { render: () => <Button disabled>Action</Button> };
