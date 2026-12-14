import { Dialog } from '@/design-system/components/feedback/Dialog/Dialog';
import { useT } from '@/i18n/useT';

/** Before the first recording, and before the browser asks: what happens, and where the sound stays. */
export function MicrophoneDialog({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  const t = useT();
  return (
    <Dialog
      title={t('record.first.title')}
      confirm={t('record.first.confirm')}
      cancel={t('record.first.cancel')}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      {t('record.first.text')}
    </Dialog>
  );
}
