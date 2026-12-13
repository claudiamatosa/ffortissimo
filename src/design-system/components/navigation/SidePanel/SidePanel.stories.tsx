import type { Meta, StoryObj } from '@storybook/react-vite';
import { SidePanel } from './SidePanel';

export default { title: 'Design system/Navigation/SidePanel', parameters: { width: 300 } } satisfies Meta;

const show = (startsCollapsed: boolean): StoryObj => ({
  render: () => (
    <div style={{ display: 'flex', height: 300 }}>
      <SidePanel
        title="Playing help"
        collapse="Collapse Playing help"
        expand="Open Playing help"
        startsCollapsed={startsCollapsed}
      >
        What helps while playing.
      </SidePanel>
    </div>
  ),
});

export const WithHeading: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', height: 300 }}>
      <SidePanel
        side="left"
        title="Selected note"
        heading={<h2>Quarter note</h2>}
        collapse="Collapse Selected note"
        expand="Open Selected note"
      >
        About the note.
      </SidePanel>
    </div>
  ),
};
export const Expanded = show(false);
export const Collapsed = show(true);
