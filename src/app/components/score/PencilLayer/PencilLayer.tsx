import { useMemo } from 'react';
import { PencilMarks } from '@/app/components/score/PencilMarks/PencilMarks';
import { PencilSurface } from '@/app/components/score/PencilSurface/PencilSurface';
import { rowsOf } from '@/app/components/score/ScoreView/geometry';
import type { DrawnAnchor } from '@/app/components/score/ScoreView/useAnchors';
import type { DrawnMeasure } from '@/app/components/score/ScoreView/useDrawnScore';
import type { Pencil } from '@/app/hooks/usePencil';
import { useOpenProject } from '@/core/project/projectStore';
import { drawMark } from '@/core/score/marks';
import shared from '@/design-system/shared.module.css';
import { useT } from '@/i18n/useT';

interface PencilLayerProps {
  /** Of the first violin. */
  measures: DrawnMeasure[];
  anchors: DrawnAnchor[];
  /** The staff of the second one, where there is one. */
  second?: { measures: DrawnMeasure[]; anchors: DrawnAnchor[] };
  /** Without it, marks can only be read. */
  pencil?: Pencil;
}

/** What is written on the music, and the pencil to write more. Goes over the score, at the same size. */
export function PencilLayer({ measures, anchors, second, pencil }: PencilLayerProps) {
  const t = useT();
  const { project, marks } = useOpenProject();
  const [lower, lowerAnchors] = [second?.measures, second?.anchors];
  const rows = useMemo(
    () => [...rowsOf(measures, anchors), ...(lower && lowerAnchors ? rowsOf(lower, lowerAnchors, 2) : [])],
    [measures, anchors, lower, lowerAnchors],
  );
  const drawn = useMemo(() => {
    const edge = Math.max(0, ...rows.map((row) => row.right));
    return marks.flatMap((mark) => {
      const drawn = drawMark(mark, rows, edge);
      return drawn ? [{ mark, drawn }] : [];
    });
  }, [marks, rows]);
  if (project.settings.pencil === false && !pencil?.on) return null;
  const words = drawn.flatMap(({ mark }) => (mark.kind === 'words' ? [mark] : []));
  return (
    <>
      <PencilMarks marks={drawn} />
      {words.length > 0 && (
        <ul className={shared.visuallyHidden} aria-label={t('help.pencil')}>
          {words.map(({ id, text }) => (
            <li key={id}>{text}</li>
          ))}
        </ul>
      )}
      {pencil?.on && <PencilSurface pencil={pencil} rows={rows} drawn={drawn} />}
    </>
  );
}
