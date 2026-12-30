import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { execFileSync } from 'node:child_process';
import { management } from '../../web/server';
import { describe, matches } from '../registry/catalog';
import { registry } from '../../generated/registry';
import { deletionBlocker } from '../../cli/validate';
import { defaultCall, config, inspect, library } from '../../web/bindings';

test('catalog search and web bindings agree with available snapshots', () => {
  for (const m of library) {
    const meta = describe(m);
    assert.ok(matches(m, meta.name, meta.category, meta.tags[0]));
    const c = defaultCall(m);
    if (c) assert.ok(inspect(c).ok);
    else
      assert.equal((config(m) as { ref: string }).ref, m.id + '@' + m.version);
  }
});
test('pinned assets cannot be deleted', () => {
  const m = registry['font:noto-sans-sc-regular'].manifest;
  assert.ok(deletionBlocker(registry, m));
});
test('isolated local upload, publish, lookup, dependency guard and recoverable removal', async () => {
  const root = process.cwd();
  const temp = fs.mkdtempSync(path.resolve('.cache/tmp/api-'));
  try {
    for (const item of [
      'library',
      'engine',
      'scripts',
      'bin',
      'cli',
      'remotion',
      'package.json',
      'tsconfig.json',
    ]) {
      fs.cpSync(item, path.join(temp, item), { recursive: true });
    }
    fs.symlinkSync(
      path.resolve('node_modules'),
      path.join(temp, 'node_modules'),
      'dir',
    );
    process.chdir(temp);
    fs.mkdirSync('.cache/tmp', { recursive: true });
    const plugin = management();
    type Handler = (req: Readable, res: unknown) => Promise<void>;
    let submit!: Handler;
    if (typeof plugin.configureServer !== 'function')
      throw Error('missing plugin');
    const attach = plugin.configureServer as unknown as (
      server: unknown,
    ) => void;
    attach({
      middlewares: { use: (_: string, handler: Handler) => (submit = handler) },
    });
    const post = async (
      url: string,
      data: FormData,
      origin = 'http://127.0.0.1:5176',
    ) => {
      const body = new Response(data);
      const req = Object.assign(
        Readable.from([Buffer.from(await body.arrayBuffer())]),
        {
          url,
          method: 'POST',
          headers: {
            'content-type': body.headers.get('content-type'),
            host: '127.0.0.1:5176',
            origin,
            'x-motionlib': 'local',
          },
        },
      );
      let result;
      await submit(req, {
        setHeader() {},
        end(raw: string) {
          result = JSON.parse(raw);
        },
      });
      return result as unknown as Record<string, string>;
    };
    const data = new FormData();
    data.set('type', 'background');
    data.set('mode', 'file');
    data.set('id', 'local-check');
    data.set('name', '样例');
    data.set('tags', '测试,回归');
    data.set('category', 'light');
    data.set(
      'file',
      new File(
        [
          Buffer.from(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lN8AAAAASUVORK5CYII=',
            'base64',
          ),
        ],
        '背景.png',
      ),
    );
    assert.ok((await post('/import', data, 'http://example.org')).error);
    assert.deepEqual(await post('/import', data), {
      imported: 'local-check',
      published: true,
    });
    assert.ok((await post('/import', data)).error);
    const cmd = (...args: string[]) =>
      JSON.parse(
        execFileSync('./bin/motionlib', [...args, '--json'], {
          encoding: 'utf8',
        }),
      );
    assert.equal(
      cmd('search', '样例', '--category', 'light', '--tag', '测试')[0].id,
      'local-check',
    );
    fs.mkdirSync('projects/test', { recursive: true });
    fs.writeFileSync(
      'projects/test/ref.json',
      JSON.stringify({ type: 'background', ref: 'local-check@1.0.0' }),
    );
    assert.equal(
      cmd('show', '--config', 'projects/test/ref.json').media,
      'local-check.png',
    );
    const remove = new FormData();
    remove.set('type', 'background');
    remove.set('ref', 'local-check@1.0.0');
    assert.match((await post('/delete', remove)).error, /项目/);
    fs.renameSync('projects/test/ref.json', 'ref.json');
    const result = await post('/delete', remove);
    assert.equal(result.deleted, 'local-check');
    assert.ok(fs.existsSync(result.recovery + '/versions/1.0.0/contentHash'));
    assert.equal(cmd('search', 'local-check').length, 0);
    const folder = new FormData();
    folder.set('type', 'background');
    folder.set('mode', 'folder');
    folder.append('path', 'background.json');
    folder.append(
      'file',
      new File(
        [fs.readFileSync(result.recovery + '/background.json')],
        'background.json',
      ),
    );
    folder.append('path', 'media/local-check.png');
    folder.append(
      'file',
      new File(
        [fs.readFileSync(result.recovery + '/media/local-check.png')],
        'local-check.png',
      ),
    );
    assert.ok((await post('/import', folder)).error);
    folder.set('reviewed', 'yes');
    assert.deepEqual(await post('/import', folder), {
      imported: 'local-check',
      published: true,
    });
  } finally {
    process.chdir(root);
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
