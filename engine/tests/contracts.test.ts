import assert from 'node:assert/strict';
import test from 'node:test';
import { CallConfig, JobSpec } from '../contracts';
import { checkCompat } from '../runtime/compat';
import { resolve, segmentCall } from '../runtime/resolve';
import { registry } from '../../generated/registry';
import { fixtureRegistry } from './fixtures/registry';
import input from './fixtures/portrait.json';
const call = CallConfig.parse(input);
const { template: t, style: s, fonts } = resolve(fixtureRegistry, call);
const check = (style = s.manifest, template = t.manifest, text = '口播') =>
  checkCompat(
    template,
    style,
    fonts.map((f) => f.manifest),
    { text },
    'portrait',
  );
test('fixture isolation and snapshot lookup', () => {
  assert.equal(registry['template:test-slide'], undefined);
  assert.match(s.base, /\/versions\/1\.0\.0$/);
  assert.throws(() =>
    resolve(fixtureRegistry, { ...call, style: 'geometric@9.0.0' }),
  );
});
test('missing optional anchor and capacity warning', () => {
  const m = structuredClone(t.manifest);
  m.styleRequirements.decorationAnchors = ['corner'];
  assert.equal(check(s.manifest, m).level, 'partial');
  const result = check(s.manifest, t.manifest, '超过竖屏八个字符的警告');
  assert.equal(result.ok, true);
  assert.equal(result.issues[0].severity, 'warning');
});
test('missing token, contrast and glyph each reject', () => {
  const a = structuredClone(s.manifest);
  a.provides.slots = [];
  assert.equal(check(a).level, 'incompatible');
  const b = structuredClone(s.manifest);
  b.tokens.palette.text = b.tokens.palette.background;
  assert.equal(check(b).ok, false);
  assert.equal(check(s.manifest, t.manifest, '🛸').ok, false);
});
test('job resolves pinned template code with frame-accurate segment boundaries', () => {
  const segment = {
    start: 0,
    end: 1.5,
    text: '口播',
    template: call.template,
    params: {},
    transition: 'cut',
  };
  const job = JobSpec.parse({
    format: 'portrait',
    style: call.style,
    segments: [segment, { ...segment, start: 1.5, end: 2 }],
  });
  const c = segmentCall(fixtureRegistry, job, job.segments[1]);
  assert.equal(c.durationInFrames, 15);
  assert.equal(resolve(fixtureRegistry, c).template.Template, t.Template);
  assert.throws(() => JobSpec.parse({ ...job, segments: [segment, segment] }));
});

test('Player executes the same template at two frames in both formats', async () => {
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { Player } = await import('@remotion/player');
  const { Scene } = await import('../../remotion/Root');
  const { sizes } = await import('../runtime/layout');
  for (const format of ['landscape', 'portrait'] as const) {
    const { width, height } = sizes[format];
    const view = () =>
      createElement(Scene, { r: fixtureRegistry, c: { ...call, format } });
    const draw = (initialFrame: number) =>
      renderToStaticMarkup(
        createElement(Player, {
          component: view,
          inputProps: {},
          compositionWidth: width,
          compositionHeight: height,
          durationInFrames: 60,
          fps: 30,
          initialFrame,
        }),
      );
    assert.match(
      draw(0),
      new RegExp(
        'translateX\\(-' + (format === 'portrait' ? 760 : 720) + 'px\\)',
      ),
    );
    assert.match(draw(30), /translateX\(0px\)/);
  }
});
