// Turns the tokens exported from Figma into CSS variables. Edit tokens in Figma, not here.
import { readFileSync, writeFileSync } from 'node:fs';

const { primitives, semantic, semanticLight, layout, text } = JSON.parse(
  readFileSync('src/design-system/tokens/figma-tokens.json', 'utf8'),
);
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const WEIGHTS = { Regular: 400, SemiBold: 600, Bold: 700 };
const FONTS = { Besley: "'Besley Variable', serif", Cabin: "'Cabin Variable', sans-serif", Kalam: 'Kalam, cursive' };

const lines = [
  ...Object.entries(primitives).map(([name, value]) => `--palette-${name}: ${value};`),
  ...Object.entries(semantic).map(([name, alias]) => `--${slug(name)}: var(--palette-${alias});`),
  ...Object.entries(layout).map(([name, value]) => `--${slug(name)}: ${value}px;`),
  ...text.map(
    ({ name, font, weight, size, line }) =>
      `--type-${slug(name)}: ${WEIGHTS[weight]} ${size / 16}rem/${+(line / size).toFixed(3)} ${FONTS[font]};`,
  ),
];
const light = Object.entries(semanticLight).map(([name, alias]) => `--${slug(name)}: var(--palette-${alias});`);
const block = (selector, rules, indent = '') =>
  `${indent}${selector} {\n${rules.map((l) => `${indent}  ${l}`).join('\n')}\n${indent}}\n`;
writeFileSync(
  'src/design-system/tokens/tokens.css',
  [
    '/* Generated from figma-tokens.json by npm run tokens. */\n',
    // Dark around the music, unless the device is in light mode or someone chose Light.
    block(':root', lines),
    block(":root[data-theme='light']", light),
    `@media (prefers-color-scheme: light) {\n${block(":root:not([data-theme='dark'])", light, '  ')}}\n`,
  ].join('\n'),
);
