import { EditorTool } from '@/design-system/components/editor/EditorTool/EditorTool';
import type { IconName } from '@/design-system/components/icons/Icon/Icon';
import styles from './EditorStepper.module.css';

interface Step {
  icon: IconName;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}

/** A value with a button to either side of it. */
export function EditorStepper({ label, value, less, more }: { label: string; value: string; less: Step; more: Step }) {
  return (
    <div className={styles.editorStepper}>
      <span className={styles.name}>{label}</span>
      <EditorTool outlined {...less} />
      <strong>{value}</strong>
      <EditorTool outlined {...more} />
    </div>
  );
}
