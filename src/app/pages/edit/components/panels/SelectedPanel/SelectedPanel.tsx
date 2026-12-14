import { useMemo } from 'react';
import { NoteDetails } from '@/app/pages/edit/components/panels/NoteDetails/NoteDetails';
import { SpanDetails } from '@/app/pages/edit/components/panels/SpanDetails/SpanDetails';
import { StringChoice } from '@/app/pages/edit/components/panels/StringChoice/StringChoice';
import { SymbolChips } from '@/app/pages/edit/components/panels/SymbolChips/SymbolChips';
import { useItemText } from '@/app/pages/edit/useItemText';
import type { PanelState } from '@/app/pages/edit/usePanels';
import type { ScoreEditor } from '@/app/pages/edit/useScoreEditor';
import { useOpenProject } from '@/core/project/projectStore';
import { fingerings } from '@/core/score/strings';
import { SidePanel } from '@/design-system/components/navigation/SidePanel/SidePanel';
import { useT } from '@/i18n/useT';
import styles from './SelectedPanel.module.css';

/** What is selected, and everything dragging can do, as buttons. */
export function SelectedPanel({ editor, panel }: { editor: ScoreEditor; panel?: PanelState }) {
  const t = useT();
  const text = useItemText();
  const { item, note, span } = editor;
  const { score } = useOpenProject();
  const places = useMemo(() => fingerings(score), [score]);
  const played = note && places.get(note.start);

  const heading = () => {
    if (!item) return <h2>{t('panel.none')}</h2>;
    if (note && span)
      return (
        <div className={styles.heading}>
          <h2>{t(`symbol.${span}`)}</h2>
          <p>{text.measures(note.start, note.spans![span]!)}</p>
        </div>
      );
    const graces = note?.graces?.length ?? 0;
    return (
      <div className={styles.item}>
        {note && (
          <strong className={styles.letter} translate="no">
            {text.letter(note.midi, note.alter)}
          </strong>
        )}
        <div className={styles.heading}>
          <h2 className={styles.length}>{text.length(item)}</h2>
          <p>{text.place(item.start)}</p>
          {graces > 0 && <p>{t('panel.graces', { count: graces })}</p>}
        </div>
      </div>
    );
  };

  return (
    <SidePanel
      title={t('panel.selected')}
      heading={heading()}
      collapse={t('panel.collapse')}
      expand={t('panel.expand')}
      {...panel}
    >
      {!item && <p className={styles.hint}>{t('panel.noneHint')}</p>}
      {note && span && <SpanDetails editor={editor} note={note} span={span} />}
      {item && !span && (
        <>
          {note && played && <StringChoice editor={editor} note={note} played={played} />}
          <NoteDetails editor={editor} item={item} played={played} />
          <SymbolChips editor={editor} item={item} />
        </>
      )}
    </SidePanel>
  );
}
