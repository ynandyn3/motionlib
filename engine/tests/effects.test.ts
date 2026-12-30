import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { type Effect, findEffects } from '../registry/effects';
import { registry } from '../../generated/registry';

const base = 'library/effects/';
const effects: Effect[] = JSON.parse(
  fs.readFileSync(base + 'catalog.json', 'utf8'),
);
const manifest = JSON.parse(fs.readFileSync(base + 'manifest.json', 'utf8'));
test('reference snapshots match the pinned catalog and files', () => {
  for (const [name, hash] of Object.entries(manifest.sha256))
    assert.equal(
      createHash('sha256')
        .update(fs.readFileSync(base + name))
        .digest('hex'),
      hash,
      name,
    );
  assert.equal(effects.length, 787);
  assert.equal(new Set(effects.map((e) => e.id)).size, 787);
  assert.equal(findEffects(effects, '', 'motion').length, 264);
  assert.equal(findEffects(effects, '', 'atlas').length, 504);
  assert.equal(
    new Set(findEffects(effects, '', 'atlas').map((e) => e.prompt)).size,
    504,
  );
});
test('each source reference resolves to its own prompt and local preview', () => {
  const packs = new Set<string>();
  const recipes = JSON.parse(
    fs.readFileSync('scripts/effects/atlas-zh.json', 'utf8'),
  );
  for (const e of effects) {
    assert.ok(e.prompt.trim() && e.title && e.name && e.preview.cycle > 0);
    assert.equal(registry['template:' + e.id], undefined);
    if ('pack' in e.preview) {
      assert.equal(
        e.url,
        'https://showheyohtaki.github.io/motion-prompt/#' + e.id.slice(3),
      );
      assert.ok(e.english?.trim() && e.spec?.length);
      assert.ok(
        fs.existsSync(base + 'motion-prompt/' + e.preview.pack + '/pack.js'),
      );
      packs.add(e.preview.pack + '/' + e.preview.index);
    } else if ('video' in e.preview) {
      assert.ok(fs.existsSync(base + e.preview.video));
      assert.ok(e.preview.original.endsWith('.gif'));
      assert.match(e.preview.originalSha256, /^[a-f0-9]{64}$/);
      assert.equal(e.preview.video, 'vibe-motion/' + e.id.slice(3) + '.mp4');
    } else if ('principles' in e.preview) {
      assert.equal(e.id, 'vm-disney-animation-rule-skill');
    } else {
      const slug = e.id.slice(6);
      assert.equal(e.url, 'https://atlas.letz.ai/effect/' + slug);
      assert.deepEqual([e.name, e.preview.recipe], recipes[slug]);
    }
  }
  assert.equal(packs.size, 264);
});
test('Chinese, English, pack, category and number lookup', () => {
  assert.equal(findEffects(effects, '#002')[0].title, 'Stagger');
  assert.equal(
    findEffects(effects, '交错', 'motion', '动态图形', '入场与文字')[0].id,
    'mp-002',
  );
  assert.equal(
    findEffects(effects, 'datamoshing', 'atlas')[0].name,
    '数据错帧拖影',
  );
  assert.equal(
    findEffects(effects, '镜头', 'atlas', '数字技术', '入场与文字').length,
    0,
  );
});

test('Vibe Motion links its 18 demos and local principle study to distinct prompts', () => {
  const vm = findEffects(effects, 'MotionFace', 'vibe');
  assert.equal(vm.length, 19);
  assert.equal(vm.length, manifest.sizes.vibe);
  assert.equal(new Set(vm.map((e) => e.prompt)).size, vm.length);
  assert.equal(
    new Set(
      vm.flatMap((e) =>
        'video' in e.preview ? [e.preview.originalSha256] : [],
      ),
    ).size,
    18,
  );
  for (const e of vm) {
    assert.equal(e.promptOrigin, '本地编写');
    assert.ok(e.prompt.includes(e.url) && e.prompt.includes(e.name));
    assert.ok(
      e.url.includes(manifest.vibeCommit) ||
        e.url === 'https://github.com/vibe-motion/threejs-boids',
    );
  }
  assert.equal(findEffects(effects, '鱼眼', 'vibe')[0].id, 'vm-fisheye-motion');
});
