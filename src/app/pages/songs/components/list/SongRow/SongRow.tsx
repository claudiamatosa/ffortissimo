import { useState } from 'react';
import { Link } from 'react-router';
import { SongNameForm } from '@/app/components/songs/SongNameForm/SongNameForm';
import { useReturnFocus } from '@/app/hooks/useReturnFocus';
import { SongMenu } from '@/app/pages/songs/components/list/SongMenu/SongMenu';
import { useSongText } from '@/app/pages/songs/useSongText';
import { songPath } from '@/app/paths';
import type { SavedSong } from '@/core/project/library';
import { useProjectStore } from '@/core/project/projectStore';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { cx } from '@/shared/cx';
import styles from './SongRow.module.css';

/** A song in the list. On phones it is two lines, without the details that don't fit. The play button opens it, as the whole row does. */
export function SongRow({ song }: { song: SavedSong }) {
  const { renameSong } = useProjectStore();
  const [renaming, setRenaming] = useState(false);
  const menuButton = useReturnFocus(renaming);
  const text = useSongText();
  const { id, title, composer } = song;

  if (renaming)
    return (
      <tr className={styles.row} data-song={id}>
        <td className={styles.naming} colSpan={8}>
          <SongNameForm
            title={title}
            onCancel={() => setRenaming(false)}
            onSave={(name) => {
              setRenaming(false);
              if (name !== title) void renameSong(id, name);
            }}
          />
        </td>
      </tr>
    );
  return (
    <tr className={styles.row} data-song={id}>
      <th className={styles.title} scope="row" translate="no">
        <Link to={songPath(id, 'practice')}>
          <span className={styles.play}>
            <Icon name="play" />
          </span>
          {title}
        </Link>
      </th>
      <td className={styles.composer} translate="no">
        {composer}
      </td>
      <td className={styles.extra}>{text.source(song)}</td>
      <td className={styles.extra}>{text.key(song)}</td>
      <td className={styles.speed}>{text.speed(song)}</td>
      <td className={cx(styles.extra, styles.length)}>{text.length(song)}</td>
      <td className={styles.opened}>{text.opened(song)}</td>
      <td className={styles.menu}>
        <SongMenu song={song} buttonRef={menuButton} onRename={() => setRenaming(true)} />
      </td>
    </tr>
  );
}
