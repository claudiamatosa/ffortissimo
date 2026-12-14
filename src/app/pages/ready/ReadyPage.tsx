import { useMemo, useState } from 'react';
import { SongShell } from '@/app/components/layout/SongShell/SongShell';
import { PlaybackBar } from '@/app/components/playback/PlaybackBar/PlaybackBar';
import { LevelChoice } from '@/app/components/score/LevelChoice/LevelChoice';
import { expectedHeight } from '@/app/components/score/ScoreView/expectedHeight';
import { ScoreView } from '@/app/components/score/ScoreView/ScoreView';
import { useShortcuts } from '@/app/hooks/useShortcuts';
import { lazyTrack } from '@/core/audio/player';
import { renderViolin } from '@/core/audio/render';
import { SAMPLE_RATE } from '@/core/audio/types';
import { usePlayback } from '@/core/audio/usePlayback';
import { useOpenProject } from '@/core/project/projectStore';
import { barStart } from '@/core/score/bars';
import { previewBars } from '@/core/score/score';
import { useT } from '@/i18n/useT';
import { SMALL_SCREEN, useMediaQuery } from '@/shared/useMediaQuery';
import { type Listening, ReadyPanel } from './components/panels/ReadyPanel/ReadyPanel';
import styles from './ReadyPage.module.css';

const PREVIEW_MEASURES = 12;

/** Once a score is made: the first lines to look at and listen to, and where to go from here. */
export function ReadyPage() {
  const t = useT();
  const { project, score, musicXml, performance, tracks } = useOpenProject();
  const { first, last } = previewBars(score, PREVIEW_MEASURES);
  // Which recordings there are comes from the song: reading a track makes its copy, which waits until it is heard.
  const hasOriginal = Boolean(project.original);
  const hasBacking = Boolean(project.backing);
  const [listening, setListening] = useState<Listening>(hasBacking ? 'both' : 'violin');
  const { notes, duration } = performance;
  const sounds = useMemo(
    () => ({
      violin: lazyTrack(SAMPLE_RATE, () => [renderViolin(notes, duration, SAMPLE_RATE)]),
      ...(hasBacking && { backing: lazyTrack(SAMPLE_RATE, () => [tracks.backing!.left, tracks.backing!.right]) }),
      ...(hasOriginal && { original: lazyTrack(SAMPLE_RATE, () => [tracks.original!.left, tracks.original!.right]) }),
    }),
    [notes, duration, tracks, hasBacking, hasOriginal],
  );
  const excerpt = {
    from: performance.timeOf(barStart(score, first - 1)),
    to: Math.min(duration, performance.timeOf(barStart(score, last) - 1)),
  };
  const playback = usePlayback(
    sounds,
    {
      violin: listening === 'both' || listening === 'violin' ? 1 : 0,
      backing: listening === 'both' ? 0.7 : listening === 'backing' ? 1 : 0,
      original: listening === 'original' ? 1 : 0,
    },
    duration,
    { startAt: excerpt.from, loop: excerpt },
  );
  useShortcuts({ ' ': playback.toggle });
  // Nothing is marked before the first play. A pause keeps the place.
  const hasStarted = playback.playing || playback.position !== excerpt.from;
  // On phones the whole page scrolls, so that is what follows the notes.
  const isSmall = useMediaQuery(SMALL_SCREEN);
  return (
    <SongShell
      isNew
      title={t('ready.page', { title: project.title })}
      shortcuts={[{ keys: t('shortcuts.spaceKey'), does: t('shortcuts.play') }]}
      bar={<PlaybackBar playback={playback} place={t('ready.listen')} />}
    >
      <div className={styles.page} data-score-viewport={isSmall || undefined}>
        <section className={styles.sheet} aria-label={t('ready.excerpt', { first, last })}>
          <header>
            <LevelChoice />
            <h2 translate="no">{project.title}</h2>
            <p>{t('ready.excerpt', { first, last })}</p>
          </header>
          <section
            className={styles.music}
            data-score-viewport={!isSmall || undefined}
            // biome-ignore lint/a11y/noNoninteractiveTabindex: the keyboard needs to reach an area that scrolls.
            tabIndex={0}
            aria-label={t('practice.scroll')}
          >
            <ScoreView
              musicXml={musicXml}
              firstBar={first}
              lastBar={last}
              position={hasStarted ? Math.max(0, performance.writtenAt(playback.position)) : undefined}
              expectHeight={(width) => expectedHeight(score, first, last, width)}
              label={t('ready.excerptLabel', { first, last })}
            />
          </section>
        </section>
        <ReadyPanel listening={listening} onListen={setListening} />
      </div>
    </SongShell>
  );
}
