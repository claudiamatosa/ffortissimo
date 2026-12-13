import { Link } from 'react-router';
import { ScoreExcerpt } from '@/app/components/score/ScoreExcerpt/ScoreExcerpt';
import { useSongText } from '@/app/pages/songs/useSongText';
import { songPath } from '@/app/paths';
import type { SavedSong } from '@/core/project/library';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import styles from './RecentSongs.module.css';

/** As many as there are places for, from the middle out. */
const PLACES = [styles.middle, styles.right, styles.left, styles.farRight, styles.farLeft];

/** The songs that were open last, as sheets in a violin case. The latest is in the middle. */
export function RecentSongs({ songs }: { songs: SavedSong[] }) {
  const t = useT();
  const text = useSongText();
  return (
    <section className={styles.recent} aria-labelledby="recent-songs">
      <h2 id="recent-songs">{t('songs.recent')}</h2>
      <ul>
        {songs.slice(0, PLACES.length).map((song, i) => (
          <li key={song.id} className={cx(styles.sheet, PLACES[i])}>
            <Link to={songPath(song.id, 'practice')}>
              <strong translate="no">{song.title}</strong> <span>{i === 0 ? text.opened(song) : text.place(song)}</span>
              <ScoreExcerpt score={song.score} lines={3} />
              {i === 0 && (
                <span className={styles.play}>
                  <Icon name="play" />
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
