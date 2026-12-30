import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { listMedia, localAction } from '../../web/local-store';
import { mediaPath } from '../runtime/fields';

test('local media preserves bytes, avoids duplicates, guards job references and recycles', async () => {
  const root = process.cwd();
  const sample = fs.readFileSync(
    'library/templates/pointer-label/previews/portrait-white.png',
  );
  const dir = fs.mkdtempSync(path.resolve('.cache/tmp/local-test-'));
  try {
    process.chdir(dir);
    fs.mkdirSync('projects');
    const input = new FormData();
    input.set('file', new File([new Uint8Array(sample)], 'sample.png'));
    input.set('tags', '电商, 竖屏，电商');
    await localAction('/local/import', input);
    const [item] = listMedia();
    assert.deepEqual(item.tags, ['电商', '竖屏']);
    const relative = mediaPath.parse('local/' + item.id + '/original.png');
    assert.deepEqual(fs.readFileSync('library/' + relative), sample);
    await assert.rejects(localAction('/local/import', input), /已入库/);
    const remove = new FormData();
    remove.set('id', item.id);
    fs.writeFileSync('projects/job.json', JSON.stringify({ source: relative }));
    await assert.rejects(localAction('/local/delete', remove), /项目仍在使用/);
    fs.writeFileSync('projects/job.json', '{}');
    const result = await localAction('/local/delete', remove);
    assert.ok('recovery' in result);
    assert.deepEqual(
      fs.readFileSync(path.join(result.recovery, 'original.png')),
      sample,
    );
    assert.equal(listMedia().length, 0);
    input.set('file', new File(['wrong'], 'example.mp4'));
    await assert.rejects(localAction('/local/import', input), /有效/);
  } finally {
    process.chdir(root);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
