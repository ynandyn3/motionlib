import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registry } from '../../generated/registry';
import { asset, resolve } from '../runtime/resolve';
import { defaultCall, inspect } from '../../web/bindings';
import { matches } from '../registry/catalog';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { OutlinedTitle } from '../runtime/style';

const font = asset(registry, 'font', 'profit-display').manifest;
const style = asset(registry, 'style', 'profit-sticker').manifest;
const call = defaultCall(style)!;
test('both searches return the two assets and reuse the pinned title animation', () => {
  for (const m of [style, font]) {
    assert.ok(matches(m, '0成本 净赚'));
    assert.deepEqual(defaultCall(m), call);
  }
  for (const format of ['landscape', 'portrait'] as const) {
    const stored = JSON.parse(
      readFileSync('projects/profit-sticker/' + format + '.json', 'utf8'),
    );
    assert.deepEqual(stored, { ...call, format });
    const r = resolve(registry, stored);
    assert.equal(r.compat.level, 'full');
    assert.equal(
      r.template.Template,
      registry['template:title-punch@0.1.0-review.1'].Template,
    );
  }
});
test('display subset supports new copy via fallback while missing characters are rejected', () => {
  const edit = (text: string) =>
    inspect({ ...call, params: { ...call.params, text } });
  assert.ok(edit('省时间 多赚钱').ok);
  assert.equal(edit('🛸').ok, false);
  const html = renderToStaticMarkup(
    createElement(OutlinedTitle, { tokens: style.tokens, text: '0成本  净赚' }),
  );
  assert.match(html, /#FEFEFE[^>]*>0成本/);
  assert.match(html, /#FD9BB9[^>]*> 净赚/);
  assert.match(html, /0.16em #000000/);
});
