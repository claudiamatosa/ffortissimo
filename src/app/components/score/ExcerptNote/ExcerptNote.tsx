import { ExcerptSign } from '@/app/components/score/ExcerptSign/ExcerptSign';
import type { DrawnNote } from '@/app/components/score/ScoreExcerpt/layOut';
import { GAP, yOf } from '@/app/components/score/ScoreExcerpt/staff';

/** One note in a small picture of a score. */
export function ExcerptNote({ note, x }: { note: DrawnNote; x: number }) {
  const { step, sign, hollow, stem, flag, dotted } = note;
  const y = yOf(step);
  const up = step < 4;
  const side = x + (up ? 4.5 : -4.5);
  const end = up ? y - 27 : y + 27;
  // Short lines for notes above and below the staff.
  const extra: number[] = [];
  for (let line = 10; line <= step; line += 2) extra.push(line);
  for (let line = -2; line >= step; line -= 2) extra.push(line);
  const lines = [
    ...extra.map((line) => `M${x - 8} ${yOf(line)}h16`),
    ...(stem ? [`M${side} ${y}V${end}`] : []),
    ...(flag ? [`M${side} ${end}q1 6 6 ${up ? 11 : -11}`] : []),
  ].join('');
  return (
    <g>
      {sign && <ExcerptSign kind={sign} x={x - 15} step={step} />}
      <ellipse
        cx={x}
        cy={y}
        rx={5}
        ry={3.5}
        transform={`rotate(-22 ${x} ${y})`}
        {...(hollow && { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6 })}
      />
      {lines && <path d={lines} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" />}
      {dotted && <circle cx={x + 9} cy={step % 2 ? y : y - GAP / 2} r={1.5} />}
    </g>
  );
}
