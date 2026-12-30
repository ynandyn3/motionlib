import { findEffects, type Effect } from '../engine/registry/effects';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { randomUUID } from 'node:crypto';
import { CallConfig, id, ref, type Kind, manifests } from '../engine/contracts';
import {
  entries,
  files,
  kinds,
  plural,
  publish,
  read,
  rebuild,
} from '../engine/registry/build';
import { asset, resolve } from '../engine/runtime/resolve';
import { local, render } from './render';
import {
  describe,
  matches,
  pin as reference,
} from '../engine/registry/catalog';
import { deletionBlocker, validateAsset } from './validate';
const bool = ['json', 'all', 'yes', 'fixture', 'publish'];
const strings = [
  'type',
  'name',
  'tags',
  'category',
  'group',
  'tag',
  'template',
  'style',
  'background',
  'variant',
  'format',
  'fps',
  'duration',
  'params',
  'output',
  'frame',
  'id',
  'license',
  'source',
  'scripts',
  'weight',
  'config',
  'expected',
];
const {
  values: raw,
  positionals: [cmd, ...args],
} = parseArgs({
  options: Object.fromEntries([
    ...bool.map((k) => [k, { type: 'boolean' as const }]),
    ...strings.map((k) => [k, { type: 'string' as const }]),
  ]),
  allowPositionals: true,
});
const opts = raw as Record<string, string | boolean | undefined>;
const str = (k: string) => opts[k] as string | undefined;
const json = (file: string) => JSON.parse(fs.readFileSync(local(file), 'utf8'));
function kind(s?: string) {
  if (!kinds.includes(s as Kind))
    throw Error('Expected type: ' + kinds.join('|'));
  return s as Kind;
}
function directory(k: Kind, key: string) {
  return 'library/' + plural(k) + '/' + id.parse(key);
}
async function main() {
  if (cmd === 'effects') {
    const effects = json('library/effects/catalog.json') as Effect[];
    if (args[0] === 'show') {
      const entry = effects.find((e) => e.id === args[1]);
      if (!entry) throw Error('未知的动效图鉴 ID');
      const source =
        'pack' in entry.preview
          ? 'library/effects/motion-prompt/' + entry.preview.pack + '/pack.js'
          : 'video' in entry.preview
            ? 'library/effects/' + entry.preview.video
            : 'principles' in entry.preview
              ? 'web/effects/principles.ts'
              : 'web/effects/atlas.ts';
      return { ...entry, sourceFile: source, renderableTemplate: false };
    }
    return findEffects(
      effects,
      args.join(' '),
      str('source'),
      str('group'),
      str('category'),
    ).map(({ id, name, title, source, group, category }) => ({
      id,
      name,
      title,
      source,
      group,
      category,
    }));
  }
  if (cmd === 'registry') return { entries: rebuild() };
  if (cmd === 'help' || !cmd)
    return {
      commands:
        'list search show effects validate registry import delete publish config compat render still preview',
      usage: '参见 docs/ARCHITECTURE.md',
    };
  if (
    ![
      'list',
      'search',
      'show',
      'validate',
      'import',
      'delete',
      'publish',
      'config',
      'compat',
      'render',
      'still',
      'preview',
    ].includes(cmd)
  )
    throw Error('Unknown command ' + cmd);
  rebuild();
  const r = opts.fixture
    ? (await import('../engine/tests/fixtures/registry')).fixtureRegistry
    : (await import('../generated/registry')).registry;
  const all = Object.entries(r)
    .filter(([k]) => !k.includes('@'))
    .map(([, a]) => a.manifest);
  if (cmd === 'list' || cmd === 'search') {
    const q = args.join(' ');
    return all
      .filter(
        (m) =>
          (!str('type') || m.type === str('type')) &&
          matches(m, q, str('category'), str('tag')),
      )
      .map(describe);
  }
  if (cmd === 'show') {
    const input = str('config') ? json(str('config')!) : null;
    return input
      ? asset(r, kind(input.type), ref.parse(input.ref)).manifest
      : asset(r, kind(args[0]), args[1]).manifest;
  }
  if (cmd === 'validate') {
    const checked = [];
    for (const [key, a] of Object.entries(r)) {
      if (!opts.all && key !== args[0] + ':' + args[1]) continue;
      checked.push(
        validateAsset(
          r,
          a,
          a.base ? 'library/' + a.base : 'engine/tests/fixtures/test-slide',
        ),
      );
    }
    if (!checked.length)
      throw Error('Use validate --all or validate <type> <id>');
    return { checked };
  }
  if (cmd === 'publish' || cmd === 'delete') {
    const k = kind(args[0]),
      dir = directory(k, args[1]),
      a = asset(r, k, args[1]);
    if (cmd === 'publish') {
      validateAsset(r, a, dir);
      const contentHash = publish(dir, k);
      rebuild();
      return { contentHash };
    }
    if (!opts.yes) throw Error('Deletion requires --yes');
    if (str('expected') && str('expected') !== reference(a.manifest))
      throw Error('版本已改变，请刷新');
    const reason = deletionBlocker(r, a.manifest);
    if (reason) throw Error(reason);
    const trash = local(
      'recycle/' + randomUUID() + '/' + k + '/' + a.manifest.id,
    );
    fs.mkdirSync(path.dirname(trash), { recursive: true });
    fs.renameSync(dir, trash);
    try {
      rebuild();
    } catch (error) {
      fs.renameSync(trash, dir);
      rebuild();
      throw error;
    }
    return { deleted: args[1], recovery: path.relative('.', trash) };
  }
  if (cmd === 'import') {
    const k = kind(args[0]),
      source = local(args[1]);
    if (fs.lstatSync(source).isSymbolicLink()) throw Error('Symlink input');
    const folder = fs.statSync(source).isDirectory();
    const key = id.parse(
      str('id') ?? (folder ? read(source, k).id : path.parse(source).name),
    );
    const dest = directory(k, key);
    if (fs.existsSync(dest)) throw Error('Asset already exists');
    const tmp = path.dirname(dest) + '/.import-' + randomUUID();
    fs.mkdirSync(tmp);
    let moved = false;
    try {
      if (folder) {
        files(source);
        if (read(source, k).id !== key) throw Error('Manifest id mismatch');
        fs.cpSync(source, tmp, { recursive: true });
      } else {
        if (!['font', 'background'].includes(k))
          throw Error('Source directory required');
        const ext = path.extname(source).toLowerCase();
        if (
          !(
            k === 'font'
              ? ['.ttf', '.otf', '.woff', '.woff2']
              : ['.jpg', '.jpeg', '.png', '.webp', '.mp4', '.mov', '.webm']
          ).includes(ext)
        )
          throw Error('Unsupported file format');
        const name = key + ext;
        const common = {
          id: key,
          type: k,
          version: '1.0.0',
          dependencies: { npm: {}, assets: [] },
          params: {},
          name: str('name') || key,
          category: str('category') || undefined,
          tags: (str('tags') ?? '')
            .split(/[,，]/)
            .map((t) => t.trim())
            .filter(Boolean),
          usage: '导入自 ' + path.basename(source),
          changelog: ['Initial import'],
        };
        const extra =
          k === 'font'
            ? {
                faces: [{ file: name, weight: Number(str('weight') ?? 400) }],
                source: str('source'),
                license: 'See LICENSE',
                scripts: (str('scripts') ?? 'latin').split(','),
              }
            : { media: name };
        const manifest = manifests[k].parse({ ...common, ...extra });
        if (k === 'font')
          fs.copyFileSync(local(str('license') ?? ''), tmp + '/LICENSE');
        const sub = k === 'font' ? 'files' : 'media';
        fs.mkdirSync(tmp + '/' + sub);
        fs.copyFileSync(source, tmp + '/' + sub + '/' + name);
        fs.writeFileSync(
          tmp + '/' + k + '.json',
          JSON.stringify(manifest, null, 2),
        );
        fs.writeFileSync(tmp + '/README.md', manifest.usage + '\n');
      }
      fs.renameSync(tmp, dest);
      moved = true;
      rebuild();
      const fresh = await import(
        '../generated/registry.ts?import=' + randomUUID()
      );
      validateAsset(fresh.registry, asset(fresh.registry, k, key), dest);
      if (opts.publish) {
        publish(dest, k);
        rebuild();
      }
      return { imported: key, published: !!opts.publish };
    } catch (e) {
      if (moved) {
        fs.rmSync(dest, { recursive: true });
        rebuild();
      }
      throw e;
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
  const pin = (k: Kind, key: string) => {
    const m = asset(r, k, key).manifest;
    const ref = m.id + '@' + m.version;
    asset(r, k, ref);
    return ref;
  };
  const generate = () => {
    const template = pin('template', str('template') ?? args[0]),
      t = asset(r, 'template', template).manifest,
      chosenStyle =
        str('style') ??
        (str('variant') === 'geometric'
          ? 'geometric'
          : (t.previewStyle ?? 'geometric')),
      variant =
        str('variant') ??
        (chosenStyle.split('@')[0] !== 'geometric' ? 'styled' : 'geometric');
    const style = pin('style', chosenStyle);
    const s = asset(r, 'style', style).manifest;
    return CallConfig.parse({
      template,
      variant,
      style,
      background: pin('background', str('background') ?? s.tokens.background),
      format: str('format') ?? 'landscape',
      fps: Number(str('fps') ?? 30),
      durationInFrames: str('duration') ? Number(str('duration')) : null,
      params: { ...t.params, ...JSON.parse(str('params') ?? '{}') },
    });
  };
  if (cmd === 'config' || cmd === 'compat') {
    const c = str('config')
      ? CallConfig.parse(json(str('config')!))
      : generate();
    const result = resolve(r, c).compat;
    if (cmd === 'compat') return result;
    if (!result.ok) throw Error(JSON.stringify(result));
    return c;
  }
  if (cmd === 'preview') {
    const k = kind(args[0]),
      key = args[1],
      a = asset(r, k, key);
    const c = str('config')
      ? CallConfig.parse(json(str('config')!))
      : generatePreview();
    function generatePreview() {
      if (k !== 'template')
        throw Error('Provide --config with a published template for preview');
      const m = asset(r, 'template', key).manifest;
      return CallConfig.parse({
        template: pin(k, key),
        variant: m.previewStyle ? 'styled' : 'geometric',
        style: pin('style', m.previewStyle ?? 'geometric'),
        background: asset(r, 'style', m.previewStyle ?? 'geometric').manifest
          .tokens.background,
        format: str('format') ?? m.formats[0],
        fps: 30,
        durationInFrames: null,
        params: m.params,
      });
    }
    if (k === 'template') c.template = pin(k, key);
    if (k === 'style') {
      c.style = pin(k, key);
      c.variant = a.manifest.id === 'geometric' ? 'geometric' : 'styled';
      c.background = asset(r, 'style', c.style).manifest.tokens.background;
    }
    if (k === 'background') c.background = pin(k, key);
    if (
      k === 'font' &&
      !resolve(r, c).fonts.some((f) => f.manifest.id === a.manifest.id)
    )
      throw Error('Choose a config bound to this font');
    const dir =
      (a.base
        ? directory(k, a.manifest.id)
        : 'engine/tests/fixtures/test-slide') +
      '/previews/' +
      c.format +
      '-' +
      c.variant;
    return [
      await render(r, c, !!opts.fixture, dir + '.mp4'),
      await render(
        r,
        c,
        !!opts.fixture,
        dir + '.png',
        Number(str('frame') ?? 0),
      ),
    ];
  }
  const source = args[0],
    data = json(source),
    still = cmd === 'still',
    dir = data.segments ? path.join(path.dirname(source), 'out') : 'out';
  return render(
    r,
    data,
    !!opts.fixture,
    str('output') ??
      path.join(
        dir,
        path.basename(source, '.json') + (still ? '.png' : '.mp4'),
      ),
    still ? Number(str('frame') ?? 0) : undefined,
    source,
  );
}
try {
  const result = await main();
  console.log(JSON.stringify(result, null, opts.json ? 0 : 2));
} catch (e) {
  console.error(
    JSON.stringify({ error: e instanceof Error ? e.message : String(e) }),
  );
  process.exitCode = 1;
}
