import type { OpenSheetMusicDisplay } from 'opensheetmusicdisplay';
import { VERSES } from '@/core/score/musicxml';

/**
 * Leaves the letter of a string only where the string changes and at the beginning of every line of music, as no one
 * should have to look at the line before. Which note begins a line is only known once the music is drawn.
 */
export function thinStrings({ GraphicSheet: sheet }: OpenSheetMusicDisplay) {
  for (const { MusicSystems: systems } of sheet?.MusicPages ?? [])
    for (const { StaffLines: lines } of systems)
      for (const { Measures: measures } of lines) {
        let shown: string | undefined;
        for (const entry of measures.flatMap((measure) => measure.staffEntries)) {
          for (const { GraphicalLabel: label, LyricsEntry: lyric } of entry.LyricsEntries) {
            const node = label.SVGNode as SVGElement | undefined;
            if (!node) continue;
            if (lyric.VerseNumber !== VERSES.string) {
              node.setAttribute('data-name', '');
              continue;
            }
            if (lyric.Text === shown) node.remove();
            shown = lyric.Text;
          }
        }
      }
}
