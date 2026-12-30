import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { registry } from '../../generated/registry';
import { asset, resolve } from '../runtime/resolve';
import { defaultCall, inspect } from '../../web/bindings';
import { matches } from '../registry/catalog';
import { OutlinedTitle } from '../runtime/style';
import { openSync } from 'fontkit';

const font = asset(registry, 'font', 'side-hustle-display').manifest;
const style = asset(registry, 'style', 'white-block-shadow').manifest;
test('two sample lines are native glyphs and both formats use the published style', () => {
  const face = openSync(
    'library/fonts/side-hustle-display/versions/1.0.0/files/side-hustle-display.ttf',
  );
  assert.ok('characterSet' in face);
  const samples = style.params.titleSamples as string[];
  assert.deepEqual(
    new Set(face.characterSet),
    new Set([...samples.join('')].map((c) => c.codePointAt(0))),
  );
  for (const m of [font, style]) assert.ok(matches(m, 'AI副业'));
  const call = defaultCall(style)!;
  assert.deepEqual(call, defaultCall(font));
  for (const format of ['landscape', 'portrait'] as const) {
    for (const [idx, line] of ['first', 'second'].entries()) {
      const c = JSON.parse(
        readFileSync(
          'projects/white-block-shadow/' + format + '-' + line + '.json',
          'utf8',
        ),
      );
      assert.deepEqual(c, {
        ...call,
        format,
        params: { ...call.params, text: samples[idx] },
      });
      assert.equal(resolve(registry, c).compat.level, 'full');
    }
  }
  assert.ok(
    inspect({ ...call, params: { ...call.params, text: '自由职业 新手上路' } })
      .ok,
  );
});
test('white shadow remains monochrome across spaces and the pink preset stays unchanged', () => {
  const draw = (id: string) =>
    renderToStaticMarkup(
      createElement(OutlinedTitle, {
        tokens: asset(registry, 'style', id).manifest.tokens,
        text: '0成本 净赚',
      }),
    );
  const html = draw('white-block-shadow@1.0.0');
  assert.match(html, /drop-shadow\(0.033em 0.063em 0 #000000\)/);
  assert.match(html, /#FEFEFE[^>]*>0成本 净赚/);
  const previous = draw('profit-sticker@1.0.0');
  assert.match(previous, /#FD9BB9[^>]*> 净赚/);
  assert.doesNotMatch(previous, /drop-shadow/);
});
