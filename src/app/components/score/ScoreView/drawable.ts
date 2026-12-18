const WITH_BREAK = /<note>(?:(?!<\/note>).)*<caesura\/>(?:(?!<\/note>).)*<\/note>/g;
const SIGN =
  '<direction placement="above"><direction-type><words font-weight="bold">//</words></direction-type></direction>';

/** The words of a movement title, which the page covers with a heading of its own. */
const MOVEMENT_WORDS = /<direction[^>]*id="movement-\d+"[^>]*>.*?<\/direction>/g;
/** Words under a title, as wide as it, hidden once drawn, which leave a row of space between the heading and the music. */
export const SPACER = 'ffortissimo-space';
const spacer = (title: string) => {
  const words = title.match(/<words[^>]*>([^<]*)<\/words>/)?.[1] ?? '';
  const filler = SPACER.padEnd(Math.max(SPACER.length, words.length), '-');
  return `<direction placement="above"><direction-type><words>${filler}</words></direction-type></direction>`;
};

/**
 * The drawing library leaves out breaks, so they are added as words. Exports keep the real symbol. Under the words
 * of each movement title goes a row of empty words, so that there is space between the heading and the music.
 */
export const drawable = (musicXml: string) =>
  musicXml.replace(WITH_BREAK, (note) => note + SIGN).replace(MOVEMENT_WORDS, (title) => spacer(title) + title);
