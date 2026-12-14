import { Setting } from '@/app/components/playback/Setting/Setting';
import { SoundControls } from '@/app/components/playback/SoundControls/SoundControls';
import { hasMetronome } from '@/core/project/accompaniment';
import { useOpenProject } from '@/core/project/projectStore';
import { useT } from '@/i18n/useT';

/** What is heard, on the playback bar. `voice` when something was recorded in Compose, and `recording` where something can be. */
export function SoundPanel({ voice = false, recording = false }: { voice?: boolean; recording?: boolean }) {
  const t = useT();
  const { accompaniment, voice: isHeard = true } = useOpenProject().project.settings;
  const withVoice = hasMetronome(accompaniment) ? 'sound.voiceMetronome' : 'sound.voice';
  return (
    <Setting name={t('sound.title')} value={t(voice && isHeard ? withVoice : `track.${accompaniment}`)}>
      <SoundControls voice={voice} canRecord={recording} />
    </Setting>
  );
}
