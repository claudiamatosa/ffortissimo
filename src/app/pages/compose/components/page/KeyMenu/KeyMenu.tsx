import { useNoteNames } from '@/app/components/editor/useNoteNames';
import { PageMenu } from '@/app/pages/compose/components/page/PageMenu/PageMenu';
import { useOpenProject, useProjectStore } from '@/core/project/projectStore';
import { setKey } from '@/core/score/edit';
import { keyWith, MOST_SIGNS, tonicOf } from '@/core/score/keys';
import { Choice } from '@/design-system/components/forms/Choice/Choice';
import { useT } from '@/i18n/useT';

const SIGNS = { '-1': '♭', 0: '', 1: '♯' };
/** From no signs to the most, with the sharps and flats of each number together. */
const FIFTHS = Array.from({ length: 2 * MOST_SIGNS + 1 }, (_, i) => (i % 2 ? (i + 1) / 2 : -i / 2));

/** The key of the song. Notes keep how they sound. */
export function KeyMenu() {
  const t = useT();
  const names = useNoteNames();
  const { changeScore } = useProjectStore();
  const { score } = useOpenProject();
  const { fifths, minor } = score.key;
  const nameOf = (signs: number, isMinor: boolean) => {
    const { letter, sign } = tonicOf({ fifths: signs, minor: isMinor });
    return t(isMinor ? 'key.minor' : 'key.major', { tonic: `${names[letter]}${SIGNS[sign]}` });
  };
  const change = (signs: number, isMinor: boolean) => changeScore(setKey(score, keyWith(signs, isMinor)));
  const name = nameOf(fifths, minor);
  return (
    <PageMenu name={t('key.title')} value={name}>
      {(close) => (
        <>
          <Choice
            label={t('key.mode')}
            options={[
              { value: 'major', label: t('key.major.name') },
              { value: 'minor', label: t('key.minor.name') },
            ]}
            value={minor ? 'minor' : 'major'}
            onChange={(mode) => change(fifths, mode === 'minor')}
          />
          <Choice
            label={t('key.title')}
            layout="menu"
            options={FIFTHS.map((signs) => ({
              value: String(signs),
              label: nameOf(signs, minor),
              detail: signs < 0 ? t('key.flats', { count: -signs }) : t('key.sharps', { count: signs }),
            }))}
            value={String(fifths)}
            onChange={(signs) => {
              change(Number(signs), minor);
              close();
            }}
          />
        </>
      )}
    </PageMenu>
  );
}
