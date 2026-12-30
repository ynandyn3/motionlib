import fs from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import path from 'node:path';
import { z } from 'zod';

const root = 'library/local';
const key = z.string().regex(/^[a-f0-9]{24}$/);
const types = ['png', 'jpg', 'jpeg', 'webp', 'mp4', 'mov', 'webm'] as const;
const record = z.strictObject({
  id: key,
  name: z.string().trim().min(1).max(160),
  tags: z.array(z.string().trim().min(1).max(32)).max(20),
  ext: z.enum(types),
  bytes: z.number().int().positive(),
  added: z.string(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
});
export type LocalItem = z.infer<typeof record>;
function directory() {
  fs.mkdirSync(root, { recursive: true, mode: 0o700 });
  if (!fs.lstatSync(root).isDirectory()) throw Error('本地素材目录异常');
}
function read(id: string) {
  const dir = path.join(root, key.parse(id));
  if (!fs.lstatSync(dir).isDirectory()) throw Error('无效素材目录');
  const meta = path.join(dir, 'item.json');
  if (!fs.lstatSync(meta).isFile()) throw Error('无效素材记录');
  const m = record.parse(JSON.parse(fs.readFileSync(meta, 'utf8')));
  if (
    m.id !== id ||
    !fs.lstatSync(path.join(dir, 'original.' + m.ext)).isFile()
  )
    throw Error('素材文件不匹配');
  return m;
}
export function listMedia() {
  if (!fs.existsSync(root)) return [];
  directory();
  return fs
    .readdirSync(root)
    .filter((s) => key.safeParse(s).success)
    .map(read)
    .sort((a, b) => b.added.localeCompare(a.added));
}
export function saveMedia(
  data: Buffer,
  file: string,
  name: string,
  tags: string[],
) {
  const ext = path.extname(file).slice(1).toLowerCase();
  const sig = data.subarray(0, 12).toString('hex');
  const matches: Record<string, boolean> = {
    png: sig.startsWith('89504e470d0a1a0a'),
    jpg: sig.startsWith('ffd8ff'),
    jpeg: sig.startsWith('ffd8ff'),
    webp: sig.startsWith('52494646') && sig.endsWith('57454250'),
    mp4: sig.slice(8, 16) === '66747970',
    mov: ['66747970', '6d6f6f76', '6d646174', '77696465'].includes(
      sig.slice(8, 16),
    ),
    webm: sig.startsWith('1a45dfa3'),
  };
  if (matches[ext] !== true)
    throw Error('请选择有效的 PNG、JPEG、WebP、MP4、MOV 或 WebM 文件');
  const sha256 = createHash('sha256').update(data).digest('hex');
  const id = sha256.slice(0, 24);
  const m = record.parse({
    id,
    sha256,
    ext,
    bytes: data.length,
    name: name.trim() || path.parse(file).name,
    tags: [...new Set(tags)],
    added: new Date().toISOString(),
  });
  directory();
  const dest = path.join(root, id);
  if (fs.existsSync(dest)) throw Error('该文件已入库 · ' + read(id).name);
  const temp = fs.mkdtempSync(root + '/.import-');
  try {
    fs.writeFileSync(path.join(temp, 'original.' + ext), data, { mode: 0o600 });
    fs.writeFileSync(
      path.join(temp, 'item.json'),
      JSON.stringify(m, null, 2) + '\n',
      { mode: 0o600 },
    );
    fs.renameSync(temp, dest);
  } finally {
    if (fs.existsSync(temp)) fs.rmSync(temp, { recursive: true, force: true });
  }
  return m;
}
export async function localAction(action: string, form: FormData) {
  if (action === '/local/list') return listMedia();
  if (action === '/local/import') {
    const file = form.get('file');
    if (!file || typeof file === 'string') throw Error('请选择图片或视频');
    return saveMedia(
      Buffer.from(await file.arrayBuffer()),
      file.name,
      String(form.get('name') || ''),
      String(form.get('tags') || '')
        .split(/[,，、\s]+/)
        .filter(Boolean),
    );
  }
  if (action === '/local/delete') {
    directory();
    const item = read(key.parse(form.get('id')));
    const relative = 'local/' + item.id + '/original.' + item.ext;
    for (const file of fs.readdirSync('projects', {
      recursive: true,
      encoding: 'utf8',
    })) {
      if (
        file.endsWith('.json') &&
        fs.readFileSync(path.join('projects', file), 'utf8').includes(relative)
      )
        throw Error('项目仍在使用该素材 · ' + file);
    }
    const recovery = 'recycle/local/' + item.id + '-' + randomUUID();
    fs.mkdirSync('recycle/local', { recursive: true });
    fs.renameSync(path.join(root, item.id), recovery);
    return { recovery };
  }
  throw Error('未知素材操作');
}
