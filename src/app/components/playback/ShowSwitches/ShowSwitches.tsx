import { useId } from 'react';
import { useOpenProject, useProjectStore } from '@/core/project/projectStore';
import { Switch } from '@/design-system/components/forms/Switch/Switch';
import { useT } from '@/i18n/useT';
import styles from './ShowSwitches.module.css';

interface ShowSwitchesProps {
  follow: boolean;
  onFollow: (on: boolean) => void;
  surface?: 'paper' | 'dark';
}

/** What is shown on the music while it plays. */
export function ShowSwitches({ follow, onFollow, surface }: ShowSwitchesProps) {
  const t = useT();
  const id = useId();
  const { changeSettings } = useProjectStore();
  const { beatMarker = true } = useOpenProject().project.settings;
  const switches = [
    { name: t('beatMarker.title'), on: beatMarker, change: (on: boolean) => changeSettings({ beatMarker: on }) },
    { name: t('practice.follow'), on: follow, change: onFollow },
  ];
  return (
    <ul className={styles.switches}>
      {switches.map(({ name, on, change }, i) => (
        <li key={name}>
          <span id={`${id}-${i}`}>{name}</span>
          <Switch on={on} labelledBy={`${id}-${i}`} surface={surface} onChange={change} />
        </li>
      ))}
    </ul>
  );
}
