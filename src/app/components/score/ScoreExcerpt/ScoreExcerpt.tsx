import { useMemo } from 'react';
import { ExcerptLine } from '@/app/components/score/ExcerptLine/ExcerptLine';
import type { Score } from '@/core/score/types';
import { layOut } from './layOut';
import styles from './ScoreExcerpt.module.css';
import { LINE, WIDTH } from './staff';

/** A small picture of the first lines of a score. Much quicker than drawing the whole score. */
export function ScoreExcerpt({ score, lines }: { score: () => Score; lines: number }) {
  const { drawn, fifths } = useMemo(() => {
    const whole = score();
    return { drawn: layOut(whole, lines), fifths: whole.key.fifths };
  }, [score, lines]);
  return (
    <svg className={styles.excerpt} viewBox={`0 0 ${WIDTH} ${lines * LINE}`} aria-hidden="true">
      {drawn.map((line, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: lines never change places.
        <ExcerptLine key={i} line={line} fifths={fifths} top={i * LINE} />
      ))}
    </svg>
  );
}
