import { type MouseEvent, useEffect, useEffectEvent, useRef } from 'react';
import { BeatMarker } from '@/app/components/playback/BeatMarker/BeatMarker';
import { SectionMarks } from '@/app/components/playback/SectionMarks/SectionMarks';
import { SectionPegs } from '@/app/components/playback/SectionPegs/SectionPegs';
import { PencilLayer } from '@/app/components/score/PencilLayer/PencilLayer';
import scoreStyles from '@/app/components/score/score.module.css';
import type { Pencil } from '@/app/hooks/usePencil';
import type { Section } from '@/core/score/section';
import { cx } from '@/shared/cx';
import { anchorAt, measureAt, measureOf } from './geometry';
import { highlight, keepInView } from './highlight';
import styles from './ScoreView.module.css';
import { useAnchors } from './useAnchors';
import { useDrawnScore } from './useDrawnScore';

interface ScoreViewProps {
  musicXml: string;
  label: string;
  /** Show only these bars, counted from 1. */
  firstBar?: number;
  lastBar?: number;
  /** 1 is the usual size. */
  zoom?: number;
  /** Centre the music when one line does not fill the width. */
  centred?: boolean;
  /** About how tall the score will be at a width, to keep room for it. */
  expectHeight?: (width: number) => number;
  /** Written position in sixteenths; the note sounding there is highlighted and kept in view. */
  position?: number;
  /** Where to scroll to whenever the score is drawn, such as when it opens. */
  openAt?: number;
  /** Also mark the beat at that position: how long a beat is there, in ticks. */
  beat?: number;
  /** A part that is played on repeat, as written positions in ticks. */
  marked?: { from: number; to: number };
  /** Lets that part be changed, with a peg at each end. */
  onSection?: (section: Section) => void;
  /** Pressing a note chooses it: where it starts, in ticks. The keyboard needs another way. */
  onChoose?: (start: number) => void;
  /** What is written with the pencil: to read, or to write more where the pencil is given. */
  pencil?: Pencil | 'read';
}

export function ScoreView({
  musicXml,
  label,
  firstBar,
  lastBar,
  zoom,
  centred,
  expectHeight,
  position,
  openAt,
  beat,
  marked,
  onSection,
  onChoose,
  pencil,
}: ScoreViewProps) {
  const { host, drawn } = useDrawnScore(musicXml, { firstBar, lastBar, zoom, centred, expectHeight });
  const canvas = useRef<HTMLDivElement>(null);
  const anchors = useAnchors(drawn, canvas);
  const sounding =
    position === undefined ? undefined : drawn.items.find((n) => !n.isRest && n.start <= position && position < n.end);
  useEffect(() => {
    if (!sounding) return;
    const clear = highlight(sounding.element, 'current');
    const line = measureOf(drawn, sounding.start);
    if (line) keepInView(sounding.element, canvas.current!, line);
    return clear;
  }, [sounding, drawn]);

  // Also without following, as a new size puts every line somewhere else.
  const showPlace = useEffectEvent(() => {
    if (openAt === undefined) return;
    const item = drawn.items.find((n) => n.start <= openAt && openAt < n.end);
    const line = item && measureOf(drawn, item.start);
    if (line) keepInView(item.element, canvas.current!, line);
  });
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when it is drawn, not whenever the place changes.
  useEffect(() => showPlace(), [drawn]);

  const choose = (event: MouseEvent) => {
    const origin = canvas.current!.getBoundingClientRect();
    const point = { x: event.clientX - origin.left, y: event.clientY - origin.top };
    const measure = measureAt(drawn, point);
    const notes = anchors.filter((a) => !a.isRest);
    const note = measure && anchorAt(measure, notes, point.x);
    if (note) onChoose?.(note.start);
  };

  const music = (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the area around it, which has focus, handles the arrow keys.
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: as above.
    <div
      ref={canvas}
      className={cx(styles.scoreCanvas, onChoose && styles.choosing)}
      role="img"
      aria-label={label}
      onClick={onChoose && choose}
    >
      <div ref={host} className={scoreStyles.view} data-testid="score-view" />
      {beat !== undefined && position !== undefined && (
        <BeatMarker position={position} measures={drawn.measures} anchors={anchors} beat={beat} />
      )}
      {marked && <SectionMarks {...marked} measures={drawn.measures} />}
      {marked && onSection && <SectionPegs {...marked} measures={drawn.measures} onChange={onSection} />}
    </div>
  );
  if (!pencil) return music;
  return (
    <div className={styles.paper}>
      {music}
      <PencilLayer measures={drawn.measures} anchors={anchors} pencil={pencil === 'read' ? undefined : pencil} />
    </div>
  );
}
