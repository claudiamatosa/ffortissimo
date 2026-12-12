import type { SaveStatus as Status } from '@/core/project/projectStore';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import styles from './SaveStatus.module.css';

/** Not announced, because it changes after every edit. A problem also shows SaveProblem, which is. */
export function SaveStatus({ status }: { status: Status }) {
  const t = useT();
  const state = status === 'saved' || status === 'saving' ? status : 'problem';
  return (
    <span
      className={cx(styles.saveStatus, state === 'saved' && styles.saved, state === 'problem' && styles.problem)}
      data-testid="save-status"
    >
      <Icon name={state === 'problem' ? 'unsaved' : state} />
      {t(`save.${state}`)}
    </span>
  );
}
