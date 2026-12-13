import { yOf } from '@/app/components/score/ScoreExcerpt/staff';

const SHARP =
  'M1.8 18V12.4L0 12.9V9L1.8 8.5V.9H3V8.2L5.6 7.6V0H6.8V7.3L8.8 6.8V10.7L6.8 11.2V16.8L8.8 16.3V20.3L6.8 20.8V28.1H5.6V21.1L3 21.8V29.4H1.8V22.1L0 22.6V18.6L1.8 18ZM5.6 17.1V11.5L3 12.1V17.7L5.6 17.1Z';
const FLAT =
  'M0 0H1.1V14C2 13.1 3 12.6 4.1 12.6 4.9 12.6 5.6 12.9 6.2 13.4 6.8 13.9 7.1 14.7 7.1 15.7 7.1 16.4 6.9 17.1 6.4 17.8 6 18.4 5.4 19.1 4.6 19.7L2.1 21.8C1.7 22.2 1.3 22.6.9 22.9.6 23.3.3 23.7 0 24V0ZM1.1 21.6C1.7 20.9 2.3 20.3 2.7 19.8 3.1 19.2 3.5 18.7 3.7 18.3 4 17.8 4.1 17.4 4.3 17 4.4 16.6 4.5 16.3 4.5 15.9 4.5 15.3 4.3 14.8 4 14.5 3.7 14.2 3.4 14 3 14 2.6 14 2.2 14.2 1.9 14.5 1.5 14.7 1.3 15.1 1.1 15.6V21.6Z';

/** A sharp, flat or natural in a small picture of a score. */
export function ExcerptSign({ kind, x, step }: { kind: 'sharp' | 'flat' | 'natural'; x: number; step: number }) {
  const y = yOf(step);
  if (kind === 'natural')
    return (
      <path
        d={`M${x + 1} ${y - 11}v16l4-1.5M${x + 5} ${y + 11}v-16l-4 1.5`}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.4}
      />
    );
  return kind === 'sharp' ? (
    <path d={SHARP} transform={`translate(${x} ${y - 10.5}) scale(.72)`} />
  ) : (
    <path d={FLAT} transform={`translate(${x} ${y - 14}) scale(.82)`} />
  );
}
