import { type KeyboardEvent, type Ref, useState } from 'react';
import { ScorePaper } from '@/app/components/score/ScorePaper/ScorePaper';
import { ScoreView } from '@/app/components/score/ScoreView/ScoreView';
import scoreStyles from '@/app/components/score/score.module.css';
import { useOpenProject } from '@/core/project/projectStore';
import { beatAt } from '@/core/score/bars';
import { Button } from '@/design-system/components/actions/Button/Button';
import { EditorTool } from '@/design-system/components/editor/EditorTool/EditorTool';
import { Badge } from '@/design-system/components/feedback/Badge/Badge';
import shared from '@/design-system/shared.module.css';
import { keyName, useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import { formatTime } from '@/shared/format';
import { SMALL_SCREEN, useMediaQuery } from '@/shared/useMediaQuery';
import styles from './ScoreReader.module.css';

interface ScoreReaderProps {
  /** The written place playback is at, in ticks. */
  position: number;
  playing?: boolean;
  /** Highlight what is played, and keep it in view. */
  follow?: boolean;
  /** Mark the beat while playing. */
  beatMarker?: boolean;
  /** The part that repeats, in ticks. */
  marked?: { from: number; to: number };
  /** The place in words, read out when a note is chosen. */
  place?: string;
  /** Moves playback to a note. */
  onChoose?: (start: number) => void;
  /** Only the music, in larger notes where there is room, to fill the screen. */
  full?: boolean;
  onFullScreen?: () => void;
  fullScreenButton?: Ref<HTMLButtonElement>;
}

/** How far playback can be from a chosen note and still be at it, in ticks. */
const AT_NOTE = 10;

/** Computers, and tablets on their side. */
const LARGE_SCREEN = '(min-width: 1101px)';

/** The whole score in its own scrolling area, where notes can be chosen to start from. */
export function ScoreReader({
  position,
  playing,
  follow = true,
  beatMarker = true,
  marked,
  place,
  onChoose,
  full,
  onFullScreen,
  fullScreenButton,
}: ScoreReaderProps) {
  const t = useT();
  const { project, score, musicXml, performance, fromSheet } = useOpenProject();
  const { title, settings } = project;
  const [chosen, setChosen] = useState<number>();
  const isAtChosen = !playing && chosen !== undefined && Math.abs(position - chosen) < AT_NOTE;
  const choose = (start: number) => {
    setChosen(start);
    onChoose?.(start);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const { notes } = score;
    const next =
      event.key === 'ArrowRight'
        ? notes.find((n) => n.start > position)
        : event.key === 'ArrowLeft'
          ? notes.findLast((n) => n.start < position - AT_NOTE)
          : undefined;
    if (!next) return;
    event.preventDefault();
    choose(next.start);
  };
  const isSmall = useMediaQuery(SMALL_SCREEN);
  const isLarge = useMediaQuery(LARGE_SCREEN);
  // A music stand is further away than a hand.
  const zoom = !full || isSmall ? 1 : isLarge ? 1.5 : 1.3;
  const music = (
    <ScoreView
      musicXml={musicXml}
      label={t('practice.scoreLabel', { title })}
      zoom={zoom}
      position={follow || isAtChosen ? position : undefined}
      openAt={position}
      beat={playing && follow && beatMarker ? beatAt(score, position) : undefined}
      marked={marked}
      onChoose={choose}
    />
  );
  return (
    <section
      className={full ? styles.full : cx(shared.panel, styles.reader)}
      aria-labelledby={full ? undefined : 'reader-title'}
    >
      {!full && (
        <header>
          <h2 id="reader-title">{t('score.full')}</h2>
          {!fromSheet && (
            <Badge className={styles.badge} testId="difficulty">
              {t(`difficulty.${settings.difficulty}`)}
            </Badge>
          )}
          <span className={styles.length}>
            {t('score.length', { measures: score.measures, time: formatTime(performance.duration) })}
          </span>
          {onFullScreen &&
            (isSmall ? (
              <EditorTool
                outlined
                ref={fullScreenButton}
                icon="full-screen"
                label={t('practice.fullScreen')}
                onClick={onFullScreen}
              />
            ) : (
              <Button ref={fullScreenButton} onClick={onFullScreen}>
                {t('practice.fullScreen')}
              </Button>
            ))}
        </header>
      )}
      {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: the arrow keys choose notes, as pressing them does. */}
      <section
        className={cx(scoreStyles.viewport, styles.viewport)}
        data-score-viewport
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the keyboard needs to reach an area that scrolls.
        tabIndex={0}
        aria-label={t('practice.scroll')}
        onKeyDown={onKeyDown}
      >
        {full ? (
          <div className={styles.paper}>{music}</div>
        ) : (
          <ScorePaper
            title={title}
            part={t('score.soloInKey', { key: keyName(t, score.key) })}
            details={[t('score.titleAndPart', { title }), t('score.allMeasures', { last: score.measures })]}
          >
            {music}
          </ScorePaper>
        )}
      </section>
      <p className={shared.visuallyHidden} aria-live="polite">
        {isAtChosen && place}
      </p>
    </section>
  );
}
