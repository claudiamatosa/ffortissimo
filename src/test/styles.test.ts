import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { expect, test } from 'vitest';

/** Read from disk, because Vitest gives class names for a module, not its text. */
const sheets = Object.fromEntries(
  Object.keys(import.meta.glob('/src/**/*.css')).map((path) => [path, readFileSync(join(process.cwd(), path), 'utf8')]),
);
const code = import.meta.glob<string>(['/src/**/*.{ts,tsx}', '!/src/**/*.test.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** The rest applies to plain elements, everywhere. */
const GLOBAL = ['/src/design-system/base.css', '/src/design-system/tokens/tokens.css'];
const modules = Object.entries(sheets).filter(([path]) => !GLOBAL.includes(path));

const classesIn = (css: string) => {
  const selectors = css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{};]+(?=\{)/g) ?? [];
  return new Set(selectors.flatMap((s) => [...s.matchAll(/\.([A-Za-z][\w-]*)/g)].map(([, name]) => name)));
};

/** Without comments, which can mention classes too. */
const bare = (text: string) => text.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');

/** The classes each file uses of each module. */
const uses = Object.entries(code).flatMap(([file, text]) =>
  [...text.matchAll(/^import (\w+) from '([^']+\.module\.css)';/gm)].map(([, name, from]) => ({
    file,
    sheet: from.startsWith('@/') ? from.replace('@/', '/src/') : join(dirname(file), from),
    names: [...bare(text).matchAll(new RegExp(`\\b${name}\\.(?!module)(\\w+)`, 'g'))].map((m) => m[1]),
    // Such as `styles[state]`, which no test can follow.
    isLookedUp: new RegExp(`\\b${name}\\[`).test(bare(text)),
  })),
);

test('gives every component a module, so its classes are its own', () => {
  expect(modules.map(([path]) => path).filter((path) => !path.endsWith('.module.css'))).toEqual([]);
  expect(GLOBAL.flatMap((path) => [...classesIn(sheets[path])])).toEqual([]);
});

test('uses only classes that exist', () => {
  const missing = uses.flatMap(({ file, sheet, names }) =>
    names.filter((name) => !classesIn(sheets[sheet]).has(name)).map((name) => `${file}: ${name}`),
  );
  expect(missing).toEqual([]);
});

test('has no classes that nothing uses', () => {
  const unused = modules.flatMap(([path, css]) => {
    const here = uses.filter(({ sheet }) => sheet === path);
    const isUsed = (name: string) => here.some(({ names }) => names.includes(name));
    return [...classesIn(css)].filter((name) => !isUsed(name)).map((name) => `${path}: ${name}`);
  });
  expect(unused).toEqual([]);
});

test('names every class in full, so that the tests above see it', () => {
  expect(uses.filter(({ isLookedUp }) => isLookedUp).map(({ file }) => file)).toEqual([]);
});

test('writes no class names as plain text', () => {
  const PLAIN = [
    /className=["`]/,
    /className=\{[^}({]*(?:\? |: |&& |`)['"`][\w-]/,
    /\bcx\([^)]*(?:\(|, |\? |: |&& )['"`][\w-]/,
    /classList\.\w+\(/,
    // Classes of the notation library start with vf-.
    /(?:querySelector(?:All)?|closest|matches)(?:<\w+>)?\(\s*['"`][^'"`]*\.(?!vf-)[a-z]/,
  ];
  const plain = Object.entries(code).flatMap(([file, text]) =>
    PLAIN.flatMap((pattern) => bare(text).match(pattern)?.[0] ?? []).map((found) => `${file}: ${found}`),
  );
  expect(plain).toEqual([]);
});

test('lets no component use the module of another one', () => {
  const borrowed = uses.filter(
    ({ file, sheet }) =>
      !file.endsWith('.stories.tsx') && /\/[A-Z]\w+\.module\.css$/.test(sheet) && dirname(sheet) !== dirname(file),
  );
  expect(borrowed.map(({ file, sheet }) => `${file}: ${sheet}`)).toEqual([]);
});
