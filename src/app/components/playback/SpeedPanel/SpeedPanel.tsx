import { Setting } from '@/app/components/playback/Setting/Setting';
import { useSpeed } from '@/app/hooks/useSpeed';
import { EditorTool } from '@/design-system/components/editor/EditorTool/EditorTool';
import { Choice } from '@/design-system/components/forms/Choice/Choice';
import { useT } from '@/i18n/useT';
import styles from './SpeedPanel.module.css';

/** How fast the song plays: by tempo name, or one beat a minute at a time. The pitch stays the same. */
export function SpeedPanel() {
  const t = useT();
  const { bpm, name, least, most, options, chosen, change, choose } = useSpeed();
  return (
    <Setting name={t('speed.title')} value={t('songs.speed', { name, bpm })}>
      <div className={styles.speed}>
        <EditorTool
          outlined
          icon="minus"
          label={t('speed.slower')}
          disabled={bpm <= least}
          onClick={() => change(bpm - 1)}
        />
        <output>
          <strong>{bpm}</strong> {t('speed.unit')}
        </output>
        <EditorTool
          outlined
          icon="plus"
          label={t('speed.faster')}
          disabled={bpm >= most}
          onClick={() => change(bpm + 1)}
        />
      </div>
      <Choice label={t('speed.presets')} layout="menu" options={options} value={chosen} onChange={choose} />
    </Setting>
  );
}
