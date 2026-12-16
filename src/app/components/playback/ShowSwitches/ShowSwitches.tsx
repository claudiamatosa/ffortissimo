import { useOpenProject, useProjectStore } from '@/core/project/projectStore';
import { SwitchList } from '@/design-system/components/forms/SwitchList/SwitchList';
import { useT } from '@/i18n/useT';

interface ShowSwitchesProps {
  /** Whether the music scrolls along with playback. Practice only, so the editor leaves it out. */
  follow?: boolean;
  onFollow?: (on: boolean) => void;
  surface?: 'paper' | 'dark';
}

/** What is shown on the music. */
export function ShowSwitches({ follow, onFollow, surface }: ShowSwitchesProps) {
  const t = useT();
  const { changeSettings } = useProjectStore();
  const {
    beatMarker = true,
    strings = true,
    fingers = true,
    noteNames = false,
    pencil = true,
  } = useOpenProject().project.settings;
  return (
    <SwitchList
      surface={surface}
      switches={[
        { name: t('help.strings'), on: strings, onChange: (on) => changeSettings({ strings: on }) },
        { name: t('help.fingers'), on: fingers, onChange: (on) => changeSettings({ fingers: on }) },
        { name: t('help.noteNames'), on: noteNames, onChange: (on) => changeSettings({ noteNames: on }) },
        { name: t('help.pencil'), on: pencil, onChange: (on) => changeSettings({ pencil: on }) },
        { name: t('beatMarker.title'), on: beatMarker, onChange: (on) => changeSettings({ beatMarker: on }) },
        ...(onFollow ? [{ name: t('practice.follow'), on: Boolean(follow), onChange: onFollow }] : []),
      ]}
    />
  );
}
