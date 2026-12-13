import { isJump, JUMPS } from '@/app/pages/edit/jumps';
import { useItemText } from '@/app/pages/edit/useItemText';
import type { ScoreChange } from '@/core/score/describe';
import { isNote } from '@/core/score/items';
import type { ScoreItem } from '@/core/score/types';
import { useT } from '@/i18n/useT';

/** Says what one change did, and in which measure. */
export function useChangeText() {
  const t = useT();
  const text = useItemText();
  const name = (item: ScoreItem) => (isNote(item) ? text.pitch(item.midi, item.alter) : t('edit.rest'));

  const what = (change: ScoreChange) => {
    switch (change.kind) {
      case 'pitch':
        return t('change.pitch', { from: name(change.from), to: name(change.to) });
      case 'length':
      case 'moved':
      case 'added':
      case 'deleted':
        return t(`change.${change.kind}`, { name: name(change.item) });
      case 'symbol':
        return t(change.on ? 'change.added' : 'change.removed', {
          name: t(change.symbol === 'tie' ? 'change.tie' : `symbol.${change.symbol}`),
        });
      case 'ends':
        return t('change.ends', { name: t(`symbol.${change.span}`) });
      case 'sign': {
        const { sign } = change;
        return t(change.on ? 'change.added' : 'change.removed', {
          name: isJump(sign) ? JUMPS[sign] : t(`sign.${sign}`),
        });
      }
      case 'tuplet':
        return t(change.on ? 'change.tupletOn' : 'change.tupletOff', { name: text.tupletName(change.actual) });
      case 'other':
        return t('change.other');
    }
  };
  return (change: ScoreChange) => t('change.place', { what: what(change), measure: text.measure(change.at) });
}
