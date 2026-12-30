import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registry } from '../../generated/registry';
import { CallConfig, JobSpec } from '../contracts';
import { resolve, segmentCall } from '../runtime/resolve';
import {
  pose as lens,
  displacement,
} from '../../library/templates/fisheye-message/versions/0.1.0-review.1/src/motion';
import { schema as lensSchema } from '../../library/templates/fisheye-message/versions/0.1.0-review.1/src/schema';
import { pose as pip } from '../../library/templates/pip-spiral/versions/0.1.0-review.1/src/motion';
import { layout } from '../../library/templates/pip-spiral/versions/0.1.0-review.1/src/layout';
import { schema as pipSchema } from '../../library/templates/pip-spiral/versions/0.1.0-review.1/src/schema';
const load = (name: string) =>
  JSON.parse(
    readFileSync('projects/motionface-white/' + name + '.json', 'utf8'),
  );
test('fish-eye field, timed wipe and input bounds', () => {
  const p = lensSchema.parse({});
  assert.ok(displacement(0.1, 0)[0] < 0 && displacement(1, 0)[0] > 0);
  assert.equal(lens(15, p).reveal, 0);
  assert.ok(Math.abs(lens(36, p).reveal - 0.5) < 0.001);
  assert.equal(lens(51, p).reveal, 1);
  assert.notEqual(lens(0, p).roll, lens(35, p).roll);
  assert.throws(() => lensSchema.parse({ source: '../bad.png' }));
  assert.throws(() => lensSchema.parse({ region: [0.9, 0, 0.5, 0.2] }));
  assert.throws(() => pipSchema.parse({ start: 1, settle: 1.2 }));
});
for (const format of ['landscape', 'portrait'] as const) {
  test(
    format + ' · foreground mask, arc, rotation and camera independence',
    () => {
      const b = layout[format],
        p = pipSchema.parse({});
      const at = (f: number) => pip(f, p, b);
      assert.equal(at(12).width, b.w);
      assert.equal(at(12).height, b.h);
      assert.ok(at(21).y < b.h / 2 && at(30).y > b.h / 2);
      assert.ok(at(27).angle > 22.8 && at(27).angle <= 23);
      assert.equal(at(46).angle, 0);
      assert.ok(at(46).zoom < at(76).zoom);
      assert.equal(at(46).x, at(91).x);
      assert.equal(at(46).y, at(91).y);
      assert.ok(Math.abs(at(46).x + at(46).width / 2 - b.w) < 0.01);
      assert.ok(Math.abs(at(46).y + at(46).height / 2 - b.h) < 0.01);
    },
  );
  test(
    format + ' · both published templates use identical motion after rebinding',
    () => {
      const job = JobSpec.parse(
        load(format === 'landscape' ? 'job' : 'portrait.job'),
      );
      assert.deepEqual(
        job.segments.map((s) => s.template.split('@')[0]),
        ['fisheye-message', 'pip-spiral'],
      );
      for (const s of job.segments) {
        const prefix = s.template.split('@')[0] + '-' + format;
        const saved = CallConfig.parse(load(prefix)),
          rose = CallConfig.parse(load(prefix + '-rose'));
        const base = resolve(registry, saved),
          other = resolve(registry, rose);
        assert.equal(saved.style, 'white-model@1.0.0');
        assert.equal(rose.style, 'annotation-rose@0.1.1');
        assert.equal(base.compat.level, 'full');
        assert.equal(other.compat.level, 'full');
        assert.equal(base.template.Template, other.template.Template);
        assert.deepEqual(base.params, other.params);
        assert.deepEqual(segmentCall(registry, job, s), {
          ...saved,
          durationInFrames: base.template.manifest.durationInFrames,
        });
        assert.ok(base.template.manifest.prompt);
      }
    },
  );
}
