import { LengthTools } from '@/app/pages/edit/components/tools/LengthTools/LengthTools';
import { SignTools } from '@/app/pages/edit/components/tools/SignTools/SignTools';
import { SymbolTools } from '@/app/pages/edit/components/tools/SymbolTools/SymbolTools';
import type { PanelState } from '@/app/pages/edit/usePanels';
import type { ScoreEditor } from '@/app/pages/edit/useScoreEditor';
import { Choice } from '@/design-system/components/forms/Choice/Choice';
import { SidePanel } from '@/design-system/components/navigation/SidePanel/SidePanel';
import shared from '@/design-system/shared.module.css';
import { useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import styles from './AddPanel.module.css';

/** Everything that can be written: what pressing the score does, then lengths and symbols for what is selected. */
export function AddPanel({ editor, panel }: { editor: ScoreEditor; panel?: PanelState }) {
  const t = useT();
  return (
    <SidePanel side="left" title={t('add.title')} collapse={t('add.collapse')} expand={t('add.expand')} {...panel}>
      <Choice
        className={styles.mode}
        surface="dark"
        label={t('edit.mode')}
        options={[
          { value: 'select', label: t('edit.select') },
          { value: 'note', label: t('edit.note') },
          { value: 'rest', label: t('edit.rest') },
        ]}
        value={editor.draft?.kind ?? 'select'}
        onChange={(mode) => (mode === 'select' ? editor.stopAdding() : editor.startAdding(mode))}
      />
      <div className={cx(shared.toolGroups, styles.tools)}>
        <LengthTools editor={editor} />
        <SymbolTools editor={editor} />
        <SignTools editor={editor} />
      </div>
    </SidePanel>
  );
}
