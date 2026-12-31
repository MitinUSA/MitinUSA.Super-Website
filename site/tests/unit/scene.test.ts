import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = (file: string) => readFileSync(new URL(`../../src/${file}`, import.meta.url), 'utf8');

test("the exhibit's script and style sheet ask the same question before the scene runs", () => {
  // The style sheet's rule is the one that makes the room taller than the window.
  const [, styles] = source('styles/home.css').match(/@media ([^{]+)\{\s*\.home:not\(\.bare, \[data-stills\]\) \{\s*height:/) ?? [];
  const [, written] = source('scripts/exhibit-scene.ts').match(/const SCENE = ([^;]+);/) ?? [];
  assert.ok(styles && written);
  const script = [...written.matchAll(/'([^']*)'/g)].map(([, part]) => part).join('');
  assert.equal(script, styles.replace(/\s+/g, ' ').trim());
});
