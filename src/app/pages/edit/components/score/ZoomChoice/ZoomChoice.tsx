import { useIntl } from 'react-intl';
import { Choice } from '@/design-system/components/forms/Choice/Choice';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { Opener } from '@/design-system/components/navigation/Opener/Opener';
import { useT } from '@/i18n/useT';
import styles from './ZoomChoice.module.css';

const SIZES = [0.75, 1, 1.25, 1.5, 1.75];

/** How large the notes are while arranging. */
export function ZoomChoice({ zoom, onChange }: { zoom: number; onChange: (zoom: number) => void }) {
  const t = useT();
  const { formatNumber } = useIntl();
  const percent = (size: number) => formatNumber(size, { style: 'percent' });
  return (
    <Opener
      name={t('setting.name', { name: t('edit.zoom'), value: percent(zoom) })}
      buttonClass={styles.button}
      className={styles.zoom}
      button={
        <>
          <span>{percent(zoom)}</span>
          <Icon name="down" />
        </>
      }
    >
      {(close) => (
        <Choice
          label={t('edit.zoom')}
          layout="menu"
          options={SIZES.map((size) => ({ value: String(size), label: percent(size) }))}
          value={String(zoom)}
          onChange={(size) => {
            onChange(Number(size));
            close();
          }}
        />
      )}
    </Opener>
  );
}
