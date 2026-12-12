import { useState } from 'react';
import { AppShell } from '@/app/components/layout/AppShell/AppShell';
import { SidePanels } from '@/app/components/layout/SidePanels/SidePanels';
import { AccompanimentPanel } from '@/app/components/playback/AccompanimentPanel/AccompanimentPanel';
import { BeatMarkerSwitch } from '@/app/components/playback/BeatMarkerSwitch/BeatMarkerSwitch';
import { FollowScore } from '@/app/components/playback/FollowScore/FollowScore';
import { RepeatPanel } from '@/app/components/playback/RepeatPanel/RepeatPanel';
import { SoundPanel } from '@/app/components/playback/SoundPanel/SoundPanel';
import { SpeedPanel } from '@/app/components/playback/SpeedPanel/SpeedPanel';
import { Transport } from '@/app/components/playback/Transport/Transport';
import { useReturnFocus } from '@/app/hooks/useReturnFocus';
import { useScorePlayback } from '@/app/hooks/useScorePlayback';
import { useOpenProject } from '@/core/project/projectStore';
import shared from '@/design-system/shared.module.css';
import { useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import { FullScreenScore } from './components/layout/FullScreenScore/FullScreenScore';
import { FollowNotes } from './components/playback/FollowNotes/FollowNotes';
import { ScoreReader } from './components/score/ScoreReader/ScoreReader';
import { useFullScreen } from './useFullScreen';

export function PracticePage() {
  const t = useT();
  const { project } = useOpenProject();
  const { playback, written, place, doing, repeat, marked, goTo } = useScorePlayback();
  const [follow, setFollow] = useState(true);
  const { isFull, open, close } = useFullScreen();
  const fullScreenButton = useReturnFocus(isFull);

  const music = {
    position: written,
    playing: playback.playing,
    follow,
    beatMarker: project.settings.beatMarker,
    marked,
    place,
    onChoose: goTo,
  };
  const transport = <Transport playback={playback} place={place} doing={doing} />;

  // Playback belongs to this component, so it goes on when the score opens on the full screen and closes.
  if (isFull)
    return (
      <FullScreenScore onClose={close} transport={transport}>
        <ScoreReader {...music} full />
      </FullScreenScore>
    );
  return (
    <AppShell
      withSong
      breadcrumb={project.title}
      songCrumb
      eyebrow={t('practice.eyebrow')}
      title={t('practice.title', { title: project.title })}
      intro={t('practice.intro')}
    >
      <div className={cx(shared.columns, shared.practiceColumns)}>
        <ScoreReader {...music} onFullScreen={open} fullScreenButton={fullScreenButton} />
        <SidePanels>
          <AccompanimentPanel />
          <SoundPanel />
          <SpeedPanel />
          <RepeatPanel repeat={repeat} />
          <FollowScore />
          <FollowNotes on={follow} onChange={setFollow} />
          <BeatMarkerSwitch />
        </SidePanels>
      </div>
      {transport}
    </AppShell>
  );
}
