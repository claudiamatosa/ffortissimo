import logo from '@/app/components/navigation/Logo/logo.svg?raw';
import { PATHS } from '@/app/paths';
import { ACCEPTED_FILES } from '@/core/project/practiceFile';
import { useProjectStore } from '@/core/project/projectStore';
import { Button } from '@/design-system/components/actions/Button/Button';
import { ButtonLink } from '@/design-system/components/actions/ButtonLink/ButtonLink';
import { FileButton } from '@/design-system/components/actions/FileButton/FileButton';
import shared from '@/design-system/shared.module.css';
import { useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import styles from './Welcome.module.css';

/** The first visit, and whenever there are no songs. `onCompose` is left out where there isn't room to write music. */
export function Welcome({ onCompose }: { onCompose?: () => void }) {
  const t = useT();
  const { openFile } = useProjectStore();
  const drawn = { __html: logo };
  return (
    <div className={styles.welcome}>
      <div className={styles.main}>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: this is our own file, bundled with the app. */}
        <span className={styles.logo} aria-hidden="true" dangerouslySetInnerHTML={drawn} />
        <div className={styles.words}>
          <h1 tabIndex={-1}>{t('welcome.title')}</h1>
          <p>{t('welcome.text')}</p>
          <div className={cx(shared.actions, styles.actions)}>
            <ButtonLink appearance="on-dark" className={styles.action} to={PATHS.import}>
              {t('songs.add')}
            </ButtonLink>
            {onCompose && (
              <Button appearance="quiet" className={styles.action} onClick={onCompose}>
                {t('welcome.compose')}
              </Button>
            )}
          </div>
          <FileButton
            appearance="quiet"
            className={styles.openFile}
            accept={ACCEPTED_FILES}
            onFile={(file) => void openFile(file)}
          >
            {t('file.open')}
          </FileButton>
        </div>
      </div>
      <p className={styles.edge}>{t('songs.noneHint')}</p>
    </div>
  );
}
