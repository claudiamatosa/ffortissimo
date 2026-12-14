import { useEffect, useState } from 'react';
import { SongShell } from '@/app/components/layout/SongShell/SongShell';
import { PlaybackBar } from '@/app/components/playback/PlaybackBar/PlaybackBar';
import { RepeatPanel } from '@/app/components/playback/RepeatPanel/RepeatPanel';
import { SoundPanel } from '@/app/components/playback/SoundPanel/SoundPanel';
import { SpeedPanel } from '@/app/components/playback/SpeedPanel/SpeedPanel';
import { LevelChoice } from '@/app/components/score/LevelChoice/LevelChoice';
import { PencilTools } from '@/app/components/score/PencilTools/PencilTools';
import { ScoreSheet } from '@/app/components/score/ScoreSheet/ScoreSheet';
import { usePencil } from '@/app/hooks/usePencil';
import { useScorePlayback } from '@/app/hooks/useScorePlayback';
import { useShortcuts } from '@/app/hooks/useShortcuts';
import { ChangesPanel } from '@/app/pages/edit/components/messages/ChangesPanel/ChangesPanel';
import { EditorMessage } from '@/app/pages/edit/components/messages/EditorMessage/EditorMessage';
import { AddPanel } from '@/app/pages/edit/components/panels/AddPanel/AddPanel';
import { SelectedPanel } from '@/app/pages/edit/components/panels/SelectedPanel/SelectedPanel';
import { EditableScore } from '@/app/pages/edit/components/score/EditableScore/EditableScore';
import { ZoomChoice } from '@/app/pages/edit/components/score/ZoomChoice/ZoomChoice';
import { usePanels } from '@/app/pages/edit/usePanels';
import { useScoreEditor } from '@/app/pages/edit/useScoreEditor';
import { useOpenProject } from '@/core/project/projectStore';
import { useT } from '@/i18n/useT';

/** How far playback can be from the selected note and still be at it, in ticks. */
const AT_NOTE = 10;

/** The score between what can be added to it and what is selected in it. */
export function EditorWorkspace({ title }: { title: string }) {
  const t = useT();
  const { project } = useOpenProject();
  const editor = useScoreEditor();
  const panels = usePanels();
  const pencil = usePencil();
  const [zoom, setZoom] = useState(1);
  const { playback, written, place, repeat, marked, goTo } = useScorePlayback();
  const { playing } = playback;
  const start = editor.item?.start;

  // Play starts from what is selected. Choosing something while the music plays doesn't interrupt it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when something is chosen or goes to another place.
  useEffect(() => {
    if (start !== undefined && !playing) goTo(start);
  }, [start, editor.choices]);
  const isAtSelected = !playing && start !== undefined && Math.abs(written - start) < AT_NOTE;

  // The keys for notes are handled by the score. Space there adds a note while adding, and plays otherwise.
  useShortcuts({ ' ': playback.toggle, p: pencil.toggle });

  return (
    <SongShell
      title={title}
      onUndo={editor.undo}
      onRedo={editor.redo}
      shortcuts={[
        { keys: t('shortcuts.spaceKey'), does: t('shortcuts.play') },
        { keys: t('shortcuts.upDownKeys'), does: t('shortcuts.pitch') },
        { keys: t('shortcuts.stringKeys'), does: t('shortcuts.string') },
        { keys: t('shortcuts.deleteKey'), does: t('shortcuts.delete') },
        { keys: 'P', does: t('shortcuts.pencil') },
      ]}
      bar={
        <PlaybackBar
          playback={playback}
          place={place}
          from={isAtSelected ? t(editor.note ? 'edit.fromNote' : 'edit.fromRest') : undefined}
        >
          <SpeedPanel />
          <RepeatPanel repeat={repeat} />
          <SoundPanel />
        </PlaybackBar>
      }
    >
      <AddPanel editor={editor} panel={panels.add} />
      <ScoreSheet
        label={t('mode.arrange')}
        title={project.title}
        start={
          <>
            <LevelChoice onChange={() => editor.select(undefined)} />
            <ChangesPanel onShow={editor.select} />
          </>
        }
        end={
          <>
            <PencilTools pencil={pencil} />
            {!pencil.on && <ZoomChoice zoom={zoom} onChange={setZoom} />}
          </>
        }
        writing={pencil.on}
        footer={<EditorMessage editor={editor} />}
      >
        <EditableScore
          editor={editor}
          zoom={zoom}
          playing={playing ? written : undefined}
          beatMarker={project.settings.beatMarker}
          marked={marked}
          onSection={repeat.changeSection}
          pencil={pencil}
        />
      </ScoreSheet>
      <SelectedPanel editor={editor} panel={panels.selected} />
    </SongShell>
  );
}
