import { useState } from 'react';
import { SongShell } from '@/app/components/layout/SongShell/SongShell';
import { PlaybackBar } from '@/app/components/playback/PlaybackBar/PlaybackBar';
import { RepeatPanel } from '@/app/components/playback/RepeatPanel/RepeatPanel';
import { SoundPanel } from '@/app/components/playback/SoundPanel/SoundPanel';
import { SpeedPanel } from '@/app/components/playback/SpeedPanel/SpeedPanel';
import { DifficultyChoice } from '@/app/components/score/DifficultyChoice/DifficultyChoice';
import { ScorePaper } from '@/app/components/score/ScorePaper/ScorePaper';
import scoreStyles from '@/app/components/score/score.module.css';
import { useScorePlayback } from '@/app/hooks/useScorePlayback';
import { useShortcuts } from '@/app/hooks/useShortcuts';
import { ChangeStatus } from '@/app/pages/edit/components/messages/ChangeStatus/ChangeStatus';
import { EditorMessage } from '@/app/pages/edit/components/messages/EditorMessage/EditorMessage';
import { NotePanel } from '@/app/pages/edit/components/panels/NotePanel/NotePanel';
import { EditableScore } from '@/app/pages/edit/components/score/EditableScore/EditableScore';
import { EditorToolbar } from '@/app/pages/edit/components/toolbar/EditorToolbar/EditorToolbar';
import { ZoomControl } from '@/app/pages/edit/components/toolbar/ZoomControl/ZoomControl';
import { useScoreEditor } from '@/app/pages/edit/useScoreEditor';
import { useOpenProject } from '@/core/project/projectStore';
import shared from '@/design-system/shared.module.css';
import { keyName, useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import styles from './EditorWorkspace.module.css';

export function EditorWorkspace({ title }: { title: string }) {
  const t = useT();
  const { project, score } = useOpenProject();
  const editor = useScoreEditor();
  const [zoom, setZoom] = useState(1);
  const { playback, written, place, repeat, marked, playFrom } = useScorePlayback();

  // The keys for notes are handled by the score. Space there adds a note, so it plays only from elsewhere.
  useShortcuts({ ' ': playback.toggle });

  return (
    <SongShell
      title={title}
      onUndo={editor.undo}
      onRedo={editor.redo}
      shortcuts={[{ keys: t('shortcuts.spaceKey'), does: t('shortcuts.play') }]}
      bar={
        <PlaybackBar playback={playback} place={place}>
          <SpeedPanel />
          <RepeatPanel repeat={repeat} />
          <SoundPanel />
        </PlaybackBar>
      }
    >
      <section className={cx(shared.panel, styles.editor)} aria-label={t('mode.arrange')}>
        <div className={styles.options} data-testid="editor-options">
          <DifficultyChoice className={styles.difficulty} onChange={() => editor.select(undefined)} />
          <ChangeStatus />
          <ZoomControl className={styles.zoom} zoom={zoom} onChange={setZoom} />
        </div>
        <EditorToolbar editor={editor} />
        <div className={cx(scoreStyles.viewport, styles.viewport)} data-score-viewport>
          <ScorePaper
            heading="h2"
            title={project.title}
            part={t('score.soloInKey', { key: keyName(t, score.key) })}
            details={[
              t('score.titleAndPart', { title: project.title }),
              t('score.allMeasures', { last: score.measures }),
            ]}
          >
            <EditableScore
              editor={editor}
              zoom={zoom}
              playing={playback.playing ? written : undefined}
              beatMarker={project.settings.beatMarker}
              marked={marked}
              onSection={repeat.changeSection}
            />
          </ScorePaper>
        </div>
        <EditorMessage editor={editor} />
      </section>
      <div className={styles.side}>
        <NotePanel editor={editor} onPlayFrom={playFrom} />
      </div>
    </SongShell>
  );
}
