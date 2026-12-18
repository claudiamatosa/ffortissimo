import { WalkthroughList } from '@/app/components/walkthrough/WalkthroughList/WalkthroughList';
import { useWalkthrough } from '@/app/hooks/useWalkthrough';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { Opener } from '@/design-system/components/navigation/Opener/Opener';
import { useT } from '@/i18n/useT';
import styles from './WalkthroughButton.module.css';

/** The question mark beside the gear, on the bar at the bottom of every page: opens the walkthroughs to choose from. */
export function WalkthroughButton() {
  const t = useT();
  const start = useWalkthrough();
  return (
    <Opener
      name={t('walkthrough.title')}
      button={<Icon name="help" />}
      centred
      className={styles.walkthrough}
      buttonClass={styles.button}
      sheetClass={styles.sheet}
    >
      {(close) => (
        <>
          <h2>{t('walkthrough.title')}</h2>
          <WalkthroughList
            onChoose={(name) => {
              close();
              start(name);
            }}
          />
        </>
      )}
    </Opener>
  );
}
