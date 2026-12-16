import { type FormEvent, type KeyboardEvent, useId, useState } from 'react';
import { Link } from 'react-router';
import { useReturnFocus } from '@/app/hooks/useReturnFocus';
import { SongEditButtons } from '@/app/pages/songs/components/list/SongEditButtons/SongEditButtons';
import { SongMenu } from '@/app/pages/songs/components/list/SongMenu/SongMenu';
import { useSongText } from '@/app/pages/songs/useSongText';
import { songPath } from '@/app/paths';
import type { SavedSong } from '@/core/project/library';
import { useProjectStore } from '@/core/project/projectStore';
import { TextField } from '@/design-system/components/forms/TextField/TextField';
import { Icon } from '@/design-system/components/icons/Icon/Icon';
import { useT } from '@/i18n/useT';
import { cx } from '@/shared/cx';
import styles from './SongRow.module.css';

/** The keyboard goes to the name, with all of it selected, ready to replace. */
const startTyping = (input: HTMLInputElement | null) => {
  input?.focus();
  input?.select();
};

/** A song in the list. On phones it is two lines, without the details that don't fit. The play button opens it, as the whole row does. The name and the
 * composer are edited where they are. */
export function SongRow({ song }: { song: SavedSong }) {
  const { editSong } = useProjectStore();
  const [editing, setEditing] = useState(false);
  const menuButton = useReturnFocus(editing);
  const t = useT();
  const text = useSongText();
  const form = useId();
  const { id, title, composer } = song;

  const play = (
    <span className={styles.play}>
      <Icon name="play" />
    </span>
  );
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const typed = new FormData(event.currentTarget);
    const read = (field: string) => String(typed.get(field) ?? '').trim();
    // A song always keeps some name.
    const next = { title: read('title') || title, composer: read('composer') || undefined };
    setEditing(false);
    if (next.title !== title || next.composer !== composer) void editSong(id, next);
  };
  const field = {
    form,
    inline: true,
    maxLength: 200,
    autoComplete: 'off',
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === 'Escape') setEditing(false);
    },
  } as const;

  return (
    <tr className={cx(styles.row, editing && styles.editing)} data-song={id}>
      <th className={styles.title} scope="row" translate="no">
        {editing ? (
          <div>
            {play}
            <TextField
              {...field}
              ref={startTyping}
              className={styles.name}
              name="title"
              label={t('songs.name')}
              defaultValue={title}
            />
          </div>
        ) : (
          <Link to={songPath(id, 'practice')} className={styles.open}>
            {play}
            {/* On one line, cut short where there is no room. All of it shows on hover. */}
            <span className={styles.titleText} title={title}>
              {title}
            </span>
          </Link>
        )}
      </th>
      <td className={styles.composer} translate="no">
        {editing ? (
          <TextField {...field} name="composer" label={t('songs.column.composer')} defaultValue={composer} />
        ) : (
          composer
        )}
      </td>
      <td className={styles.extra}>{text.source(song)}</td>
      <td className={styles.extra}>{text.key(song)}</td>
      <td className={styles.speed}>{text.speed(song)}</td>
      <td className={cx(styles.extra, styles.length)}>{text.length(song)}</td>
      <td className={styles.opened}>{text.opened(song)}</td>
      <td className={styles.menu}>
        {editing ? (
          <form id={form} onSubmit={save}>
            <SongEditButtons form={form} onCancel={() => setEditing(false)} />
          </form>
        ) : (
          <SongMenu song={song} buttonRef={menuButton} onEdit={() => setEditing(true)} />
        )}
      </td>
    </tr>
  );
}
