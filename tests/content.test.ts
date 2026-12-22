import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { clients, frenchSpacing, getDictionary } from '../src/content/site.ts';

function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
  }
  return typeof value;
}

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(collectStrings);
  return [];
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx|css)$/.test(name) ? [path] : [];
  });
}

test('every client has a logo file', () => {
  for (const client of clients) {
    assert.ok(statSync(join('public/logos', client.file)).isFile(), client.name);
  }
});

test('French and English have the same structure', () => {
  assert.deepEqual(shape(getDictionary('fr')), shape(getDictionary('en')));
});

test('no em or en dash anywhere in the source', () => {
  for (const file of sourceFiles('src')) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /[–—]/, file);
  }
});

test('French copy uses non-breaking spaces and typographic apostrophes', () => {
  for (const text of collectStrings(getDictionary('fr'))) {
    assert.doesNotMatch(text, / [:?!;%€]/, text);
    assert.doesNotMatch(text, /'/, text);
  }
});

test('frenchSpacing handles amounts and punctuation', () => {
  assert.equal(frenchSpacing('+15 000 €'), '+15 000 €');
  assert.equal(frenchSpacing('On en parle :)'), 'On en parle :)');
});

test('every navigation link points to a section of the page', () => {
  const page = sourceFiles('src/components')
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n');
  for (const { href } of getDictionary('fr').nav.items) {
    assert.ok(page.includes(`id="${href.slice(1)}"`), href);
  }
});

test('case studies have the same structure in French and English, and their images exist', async () => {
  const { getCases, caseSlugs, homeCardHref } = await import('../src/content/projects.ts');
  const fr = getCases('fr');
  const en = getCases('en');
  assert.deepEqual(shape(fr), shape(en));
  assert.equal(new Set(caseSlugs).size, caseSlugs.length);
  for (const study of fr) {
    for (const shot of study.shots) {
      assert.ok(statSync(join('public', shot.src)).isFile(), `missing ${shot.src}`);
    }
    for (const diagram of study.diagrams) {
      const ids = new Set(diagram.nodes.map((node) => node.id));
      for (const edge of diagram.edges) {
        assert.ok(ids.has(edge.from) && ids.has(edge.to), `${study.slug}: broken edge ${edge.from} → ${edge.to}`);
      }
    }
  }
  for (const text of collectStrings(fr)) {
    assert.ok(!text.includes("'"), `straight apostrophe in: ${text}`);
  }
  for (const project of getDictionary('fr').projects.items) {
    const slug = homeCardHref('fr', project.id).split('#')[0].split('/').pop() ?? '';
    assert.ok(caseSlugs.includes(slug), `home card ${project.id} has no case page`);
  }
});
