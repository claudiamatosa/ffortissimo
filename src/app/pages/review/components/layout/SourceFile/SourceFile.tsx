import { useOpenProject } from '@/core/project/projectStore';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { useT } from '@/i18n/useT';
import { formatTime } from '@/shared/format';
import styles from './SourceFile.module.css';

export function SourceFile() {
  const t = useT();
  const { fileName, duration } = useOpenProject().project;
  return (
    <div className={styles.sourceFile}>
      <Icon name="file" />
      <p>
        <strong translate="no">{fileName}</strong>
        <span>{t('review.sourceFile', { time: formatTime(duration) })}</span>
      </p>
    </div>
  );
}
