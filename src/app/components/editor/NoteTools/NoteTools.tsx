import { useNoteNames } from '@/app/components/editor/useNoteNames';
import type { ScoreEditor } from '@/app/components/editor/useScoreEditor';
import { EditorTool } from '@/design-system/components/editor/EditorTool/EditorTool';
import { ToolGroup } from '@/design-system/components/editor/ToolGroup/ToolGroup';
import { useT } from '@/i18n/useT';

/** Writes one note after another, as the letters on the keyboard do. */
export function NoteTools({ editor }: { editor: ScoreEditor }) {
  const t = useT();
  const names = useNoteNames();
  return (
    <ToolGroup label={t('notes.title')}>
      {names.map((name, letter) => (
        <EditorTool
          key={name}
          surface="dark"
          text={name}
          label={t('notes.write', { note: name })}
          onClick={() => editor.writeNext(letter)}
        />
      ))}
      <EditorTool surface="dark" icon="rest" label={t('notes.rest')} onClick={() => editor.writeNext()} />
      <EditorTool surface="dark" icon="left" label={t('notes.back')} onClick={editor.back} />
    </ToolGroup>
  );
}
