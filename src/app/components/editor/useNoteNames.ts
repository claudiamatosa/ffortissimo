import { useT } from '@/i18n/useT';

/** The seven letters, from C. */
export function useNoteNames() {
  const t = useT();
  return [t('note.0'), t('note.2'), t('note.4'), t('note.5'), t('note.7'), t('note.9'), t('note.11')];
}
