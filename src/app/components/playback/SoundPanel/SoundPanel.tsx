import { Setting } from '@/app/components/playback/Setting/Setting';
import { SoundControls } from '@/app/components/playback/SoundControls/SoundControls';
import { useOpenProject } from '@/core/project/projectStore';
import { useT } from '@/i18n/useT';

/** What is heard, on the playback bar. */
export function SoundPanel() {
  const t = useT();
  const { accompaniment } = useOpenProject().project.settings;
  return (
    <Setting name={t('sound.title')} value={t(`track.${accompaniment}`)}>
      <SoundControls />
    </Setting>
  );
}
