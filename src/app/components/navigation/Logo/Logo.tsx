import styles from './Logo.module.css';
import drawn from './logo.svg?raw';

/** The name of the app, with the logo as the first two letters. */
export function Logo() {
  const svg = { __html: drawn };
  return (
    <span className={styles.logo} role="img" aria-label="ffortissimo" translate="no">
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: this is our own file, bundled with the app. */}
      <span className={styles.letters} aria-hidden="true" dangerouslySetInnerHTML={svg} />
      <span className={styles.rest} aria-hidden="true">
        ortissimo
      </span>
    </span>
  );
}
