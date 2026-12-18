import type { Meta, StoryObj } from '@storybook/react-vite';
import { MovementHeading } from './MovementHeading';

const meta = { title: 'App/Score/MovementHeading', component: MovementHeading } satisfies Meta<typeof MovementHeading>;
export default meta;

export const Titled: StoryObj<typeof meta> = { args: { title: 'II. Andante' } };
