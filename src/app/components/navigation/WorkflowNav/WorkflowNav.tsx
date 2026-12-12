import { useLocation } from 'react-router';
import { WorkflowStep } from '@/app/components/navigation/WorkflowStep/WorkflowStep';
import { PATHS, songPath } from '@/app/paths';
import { useProjectStore } from '@/core/project/projectStore';
import shared from '@/design-system/shared.module.css';
import { useT } from '@/i18n/useT';
import styles from './WorkflowNav.module.css';

const STEPS = [
  { page: 'import', label: 'workflow.import', shortLabel: 'workflow.importShort' },
  { page: 'review', label: 'workflow.review', shortLabel: 'workflow.reviewShort' },
  { page: 'edit', label: 'workflow.edit', shortLabel: 'workflow.edit' },
  { page: 'practice', label: 'workflow.practice', shortLabel: 'workflow.practice' },
] as const;

/** Steps for the open song. They are always all there, so people see what comes next, but most need a song first. */
export function WorkflowNav() {
  const t = useT();
  const { pathname } = useLocation();
  const { open, job } = useProjectStore();
  const id = job ? undefined : open?.project.id;
  const current = pathname === PATHS.processing ? PATHS.import : pathname;
  return (
    <nav aria-label={t('workflow.heading')}>
      <ol className={styles.workflow}>
        {STEPS.map(({ page, label, shortLabel }, i) => {
          const path = page === 'import' ? PATHS.import : id === undefined ? undefined : songPath(id, page);
          const isCurrent = path === current;
          const done = page === 'import' && id && !isCurrent;
          return (
            <li key={page}>
              <WorkflowStep to={path} current={isCurrent && 'step'} marker={done ? '✓' : `0${i + 1}`}>
                <span className={styles.label} aria-hidden="true">
                  {t(label)}
                </span>
                <span className={styles.short} aria-hidden="true">
                  {t(shortLabel)}
                </span>
                <span className={shared.visuallyHidden}>{t(label)}</span>
              </WorkflowStep>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
