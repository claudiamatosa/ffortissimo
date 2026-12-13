import { InfoNote, type InfoNoteItem } from '@/design-system/components/feedback/InfoNote/InfoNote';
import type { Translate } from '@/i18n/useT';
import { useT } from '@/i18n/useT';

export type CreditSource = 'audio' | 'sheet-music';

/** homr's licence asks for its notice, with homr first and the port after it. */
const CREDITS: Record<CreditSource, (t: Translate) => InfoNoteItem[]> = {
  audio: (t) => [
    { text: t('credits.demucs'), href: 'https://github.com/facebookresearch/demucs' },
    { text: t('credits.basicPitch'), href: 'https://github.com/spotify/basic-pitch-ts' },
    { text: t('credits.beatThis'), href: 'https://github.com/CPJKU/beat_this' },
  ],
  'sheet-music': (t) => [
    { text: t('credits.homr'), href: 'https://github.com/liebharc/homr' },
    { text: t('credits.homrWeb'), href: 'https://github.com/claudiamatosa/homr-web' },
    { text: t('credits.homrWeights') },
  ],
};

/** Says that music stays on the device, and credits the open-source tools that make the score. */
/** Without a source, it credits every tool. */
export function ToolCredits({ source }: { source?: CreditSource }) {
  const t = useT();
  const items = source ? CREDITS[source](t) : Object.values(CREDITS).flatMap((credits) => credits(t));
  return (
    <InfoNote title={t('credits.title')} heading="h3" items={items} newTab={t('credits.newTab')}>
      {t('credits.text')}
    </InfoNote>
  );
}
