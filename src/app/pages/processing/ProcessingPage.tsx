import { Navigate, useNavigate } from 'react-router';
import { HomrNotice } from '@/app/components/credits/HomrNotice/HomrNotice';
import { AppShell } from '@/app/components/layout/AppShell/AppShell';
import { MessageBar } from '@/app/components/layout/MessageBar/MessageBar';
import { StepsPanel } from '@/app/components/progress/StepsPanel/StepsPanel';
import { ActivityLog } from '@/app/pages/processing/components/progress/ActivityLog/ActivityLog';
import { BlankScore } from '@/app/pages/processing/components/progress/BlankScore/BlankScore';
import { PATHS } from '@/app/paths';
import { useProjectStore } from '@/core/project/projectStore';
import { Button } from '@/design-system/components/actions/Button/Button';
import { useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import { formatTime } from '@/shared/format';
import { overallProgress } from './overallProgress';
import styles from './ProcessingPage.module.css';

export function ProcessingPage() {
  const t = useT();
  const { job } = useProjectStore();
  const navigate = useNavigate();
  if (!job) return <Navigate to={PATHS.import} replace />;

  const { source, progress, seconds, log, sheet } = job;
  const { step, fraction, pages } = progress;
  const percent = overallProgress(progress);
  const isGettingTools = step === 'tools' || step === 'readingTools';
  const details =
    sheet && pages
      ? t('processing.sheetDetails', { name: source.fileName, pages })
      : seconds
        ? `${source.fileName} · ${formatTime(seconds)}`
        : source.fileName;
  const wait = sheet ? 'processing.readWait' : source.allowSlow ? 'processing.slow' : 'processing.wait';
  return (
    <AppShell
      title={source.title}
      songTitle
      hidesSheetOnPhones
      panel={
        <StepsPanel step={step} fraction={fraction} seconds={seconds} pages={pages} details={details}>
          {isGettingTools && <p>{t(sheet ? 'processing.firstPages' : 'processing.firstVisit')}</p>}
          <ActivityLog entries={log} />
          {sheet && <HomrNotice />}
        </StepsPanel>
      }
      bar={
        <MessageBar
          title={
            <>
              <span className={styles.wide}>
                {t('processing.percent', { percent: percent / 100, now: t(`processing.now.${step}`) })}
              </span>
              <span className={cx(styles.narrow, styles.percent)}>
                {t('processing.percentShort', { percent: percent / 100 })}
              </span>
            </>
          }
          progress={{ label: t('processing.overall'), percent }}
          action={
            <Button appearance="on-bar" size="large" onClick={() => void navigate(PATHS.import, { replace: true })}>
              {t('action.cancel')}
            </Button>
          }
        >
          <span className={styles.wide}>
            {!isGettingTools && <span>{t(wait)}</span>} <span>{t('processing.keepOpen')}</span>
          </span>
          <span className={styles.narrow}>{t('processing.keepOpenShort')}</span>
        </MessageBar>
      }
    >
      <BlankScore title={source.title} percent={percent} />
    </AppShell>
  );
}
