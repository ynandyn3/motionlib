import { localAction } from './local-store';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import type { Plugin } from 'vite';
import { id, ref } from '../engine/contracts/index.ts';

const run = promisify(execFile);
const kind = z.enum(['template', 'style', 'font', 'background']);
const limit = 128 * 1024 * 1024;

async function command(args: string[]) {
  try {
    const { stdout } = await run('./bin/motionlib', [...args, '--json'], {
      timeout: 90000,
    });
    return JSON.parse(stdout);
  } catch (e) {
    const err = e as { stderr?: string; message: string };
    const raw = err.stderr?.trim() || err.message;
    let message = raw;
    try {
      message = JSON.parse(raw).error || raw;
    } catch {}
    throw Error(message.slice(0, 800));
  }
}
async function upload(form: FormData) {
  const k = kind.parse(form.get('type'));
  const tmp = fs.mkdtempSync('.cache/tmp/asset-');
  function store(file: FormDataEntryValue | null, relative: string) {
    if (!file || typeof file === 'string') throw Error('请选择文件');
    if (
      relative
        .split('/')
        .some((p) => !p || p.startsWith('.') || /[\\:\x00-\x1f]/.test(p))
    )
      throw Error('不支持的文件路径');
    const target = path.join(tmp, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    return file.arrayBuffer().then((data) => {
      fs.writeFileSync(target, new Uint8Array(data), { flag: 'wx' });
      return target;
    });
  }
  try {
    if (form.get('mode') === 'folder') {
      if (form.get('reviewed') !== 'yes') throw Error('请先审阅本地源码');
      const paths = form.getAll('path'),
        files = form.getAll('file');
      if (!files.length || files.length !== paths.length || files.length > 3000)
        throw Error('请上传完整资产目录，最多 3000 个文件');
      for (const [i, f] of files.entries()) {
        const relative = String(paths[i]);
        if (
          !/^(src\/|files\/|media\/|reference\/|previews\/|versions\/|LICENSE$|CHANGELOG\.md$|README\.md$|(?:template|style|font|background)\.json$)/.test(
            relative,
          )
        )
          throw Error('资产目录含未知文件 ' + relative);
        await store(f, 'asset/' + relative);
      }
      return await command(['import', k, tmp + '/asset', '--publish']);
    }
    if (k !== 'font' && k !== 'background') throw Error('请选择源码目录');
    const file = form.get('file');
    if (!file || typeof file === 'string') throw Error('请选择文件');
    const key = id.parse(form.get('id'));
    const source = await store(file, 'asset/' + file.name);
    const args = ['import', k, source, '--publish', '--id', key];
    for (const field of [
      'name',
      'category',
      'tags',
      'source',
      'scripts',
      'weight',
    ]) {
      const value = form.get(field);
      if (typeof value === 'string' && value.trim())
        args.push('--' + field + '=' + value.trim());
    }
    if (k === 'font')
      args.push('--license', await store(form.get('license'), 'LICENSE'));
    return await command(args);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
export function management(): Plugin {
  let busy = false;
  return {
    name: 'motionlib-management',
    configureServer(server) {
      server.middlewares.use('/api/assets', async (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        const host = req.headers.host;
        if (
          req.method !== 'POST' ||
          !/^((127\.0\.0\.1|localhost)(:\d+)?)$/.test(host ?? '') ||
          req.headers.origin !== 'http://' + host ||
          req.headers['x-motionlib'] !== 'local'
        ) {
          res.statusCode = 403;
          res.end(JSON.stringify({ error: '仅允许本机素材库操作' }));
          return;
        }
        const write = req.url !== '/local/list';
        if (write && busy) {
          res.statusCode = 409;
          res.end(JSON.stringify({ error: '资产正在更新' }));
          return;
        }
        if (write) busy = true;
        try {
          const parts: Buffer[] = [];
          let size = 0;
          for await (const part of req) {
            size += part.length;
            if (size > limit) throw Error('单次导入上限 128 MB');
            parts.push(part);
          }
          const form = await new Response(Buffer.concat(parts), {
            headers: { 'content-type': req.headers['content-type'] ?? '' },
          }).formData();
          if (req.url?.startsWith('/local/')) {
            res.setHeader('Cache-Control', 'no-store');
            res.end(JSON.stringify(await localAction(req.url, form)));
          } else if (req.url === '/delete') {
            const key = ref.parse(form.get('ref'));
            res.end(
              JSON.stringify(
                await command([
                  'delete',
                  kind.parse(form.get('type')),
                  key.split('@')[0],
                  '--yes',
                  '--expected',
                  key,
                ]),
              ),
            );
          } else if (req.url === '/import')
            res.end(JSON.stringify(await upload(form)));
          else throw Error('未知请求');
        } catch (e) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: (e as Error).message }));
        } finally {
          if (write) busy = false;
        }
      });
    },
  };
}
