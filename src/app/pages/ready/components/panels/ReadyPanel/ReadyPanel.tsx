import { songPath } from '@/app/paths';
import { useOpenProject } from '@/core/project/projectStore';
import { tempoName } from '@/core/score/tempo';
import { ButtonLink } from '@/design-system/components/actions/ButtonLink/ButtonLink';
import { Choice } from '@/design-system/components/forms/Choice/Choice';
import { keyName, useT } from '@/i18n/useT';
import { formatTime } from '@/shared/format';
import styles from './ReadyPanel.module.css';

export type Listening = 'both' | 'violin' | 'backing' | 'original';

interface ReadyPanelProps {
  listening: Listening;
  onListen: (listening: Listening) => void;
}

/** What to do next, then what the new score is like and what to listen to. */
export function ReadyPanel({ listening, onListen }: ReadyPanelProps) {
  const t = useT();
  const { project, score, fromSheet } = useOpenProject();
  const { id, fileName, duration, original, backing } = project;
  const [meter] = score.meters;
  const facts = [
    { name: t('ready.file'), value: fileName, isName: true },
    {
      name: t('songs.column.length'),
      value: t('ready.length', { measures: score.measures, time: formatTime(duration) }),
    },
    {
      name: t('songs.column.key'),
      value: t('ready.key', { key: keyName(t, score.key), beats: meter.beats, beatType: meter.beatType }),
    },
    {
      name: t('speed.title'),
      value: t('songs.speed', { name: t(`tempo.${tempoName(score.bpm)}`), bpm: Math.round(score.bpm) }),
    },
  ];
  const choices: Listening[] = [
    ...(backing ? (['both', 'backing'] as const) : (['violin'] as const)),
    ...(original ? (['original'] as const) : []),
  ];
  return (
    <aside className={styles.ready} aria-labelledby="ready-title">
      <h2 id="ready-title">{t('ready.title')}</h2>
      <div className={styles.next}>
        <ButtonLink appearance="on-dark" to={songPath(id, 'practice')}>
          {t('mode.practice')}
        </ButtonLink>
        <ButtonLink appearance="quiet" className={styles.arrange} to={songPath(id, 'edit')}>
          {t('mode.arrange')}
        </ButtonLink>
      </div>
      <dl>
        {facts.map(({ name, value, isName }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd translate={isName ? 'no' : undefined}>{value}</dd>
          </div>
        ))}
      </dl>
      {choices.length > 1 && (
        <>
          <h3>{t('ready.listenTo')}</h3>
          <Choice
            label={t('ready.listenTo')}
            layout="menu"
            surface="dark"
            options={choices.map((value) => ({ value, label: t(`ready.${value}`) }))}
            value={listening}
            onChange={onListen}
          />
        </>
      )}
      <p>{t(!backing ? 'ready.noPiano' : fromSheet ? 'ready.check' : 'ready.overlap')}</p>
    </aside>
  );
}
