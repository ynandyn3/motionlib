import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registry } from '../../generated/registry';
import { JobSpec, CallConfig } from '../contracts';
import { resolve, segmentCall } from '../runtime/resolve';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Player } from '@remotion/player';
import { Scene } from '../../remotion/Root';
import { sizes } from '../runtime/layout';
import { pose as orbit } from '../../library/templates/speaker-orbit/versions/0.1.0-review.1/src/motion';
import { layout } from '../../library/templates/speaker-orbit/versions/0.1.0-review.1/src/layout';
import { schema } from '../../library/templates/speaker-orbit/versions/0.1.0-review.1/src/schema';
import { pose as cards } from '../../library/templates/compare-cards/versions/0.1.0-review.1/src/motion';
import { schema as cardSchema } from '../../library/templates/compare-cards/versions/0.1.0-review.1/src/schema';
const load = (file: string) =>
  JSON.parse(
    readFileSync('projects/antigravity-white/' + file + '.json', 'utf8'),
  );
test('speaker focus detaches at the named cue, then rejoins the live orbit', () => {
  const p = schema.parse({});
  const b = layout.landscape;
  assert.ok(orbit(60, 240, 0, p, b).focus > 0.99);
  assert.ok(orbit(60, 240, 0, p, b).size > 480);
  assert.notEqual(orbit(60, 240, 5, p, b).x, orbit(68, 240, 5, p, b).x);
  assert.deepEqual(
    orbit(114, 240, 0, p, b),
    orbit(114, 240, 0, { ...p, cues: [] }, b),
  );
  assert.equal(orbit(160, 240, 6, p, b).label, '应用场景');
  assert.throws(() =>
    schema.parse({
      cues: [
        { item: 1, at: 1, hold: 2 },
        { item: 2, at: 2, hold: 1 },
      ],
    }),
  );
  assert.throws(() => schema.parse({ subject: '../out.png' }));
});
test('card activation follows the narration order, with cumulative emphasis', () => {
  const p = cardSchema.parse({});
  const active = (f: number) =>
    p.order.filter((i) => cards(f, 300, i - 1, p).active > 0.95);
  assert.deepEqual(active(40), [1]);
  assert.deepEqual(active(110), [1, 3]);
  assert.deepEqual(active(150), [1, 3, 4]);
  assert.deepEqual(active(250), [1, 3, 4, 2]);
  assert.throws(() => cardSchema.parse({ order: [1, 3, 3, 4] }));
});
for (const format of ['landscape', 'portrait'] as const)
  test(
    format +
      ' · stored calls run with all three styles and retain the same template',
    () => {
      const job = JobSpec.parse(
        load(format === 'portrait' ? 'portrait.job' : 'job'),
      );
      assert.equal(job.segments.length, 4);
      const { width, height } = sizes[format];
      for (const s of job.segments) {
        const call = segmentCall(registry, job, s);
        const saved = CallConfig.parse(
          load(s.template.split('@')[0] + '-' + format),
        );
        const base = resolve(registry, saved);
        assert.equal(
          base.template.Template,
          resolve(registry, call).template.Template,
        );
        for (const style of [
          'white-model@1.0.0',
          'annotation-rose@0.1.0',
          'chapter-amber@0.1.1',
        ]) {
          const c = {
            ...saved,
            style,
            background:
              style === saved.style ? saved.background : 'studio-falloff@0.1.0',
          };
          const r = resolve(registry, c);
          assert.ok(r.compat.ok);
          assert.equal(r.template.Template, base.template.Template);
          const component = () => createElement(Scene, { r: registry, c });
          const draw = (initialFrame: number) =>
            renderToStaticMarkup(
              createElement(Player, {
                component,
                inputProps: {},
                fps: 30,
                compositionWidth: width,
                compositionHeight: height,
                durationInFrames: call.durationInFrames!,
                initialFrame,
              }),
            );
          const frame = draw(24);
          assert.doesNotMatch(frame, /NaN|Infinity/);
          assert.notEqual(frame, draw(1));
        }
      }
    },
  );
