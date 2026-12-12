import type { Meta, StoryObj } from '@storybook/react-vite';
import shell from '@/app/components/layout/AppShell/AppShell.module.css';
import { WorkflowStep } from './WorkflowStep';

export default {
  title: 'App/Navigation/WorkflowStep',
  decorators: [
    (Story) => (
      <div className={shell.sidebar}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta;

export const Open: StoryObj = {
  render: () => (
    <WorkflowStep to="/" marker="02">
      Review
    </WorkflowStep>
  ),
};

export const Current: StoryObj = {
  render: () => (
    <WorkflowStep to="/" current="step" marker="02">
      Review
    </WorkflowStep>
  ),
};

export const NotOpenYet: StoryObj = { render: () => <WorkflowStep marker="02">Review</WorkflowStep> };
