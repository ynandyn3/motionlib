import { coverage } from './glyphs';
import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { manifests, type Kind, type Manifest } from '../contracts';
export const kinds = Object.keys(manifests) as Kind[];
export const plural = (k: Kind) => k + 's';
export function read(dir: string, k: Kind): Manifest {
  return manifests[k].parse(
    JSON.parse(fs.readFileSync(path.join(dir, k + '.json'), 'utf8')),
  );
}
export function files(dir: string): string[] {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .flatMap((e) => {
      if (e.isSymbolicLink()) throw Error('Symlink forbidden: ' + e.name);
      return e.isDirectory()
        ? files(path.join(dir, e.name)).map((x) => e.name + '/' + x)
        : [e.name];
    });
}
function payload(dir: string, k: Kind) {
  return [
    k + '.json',
    'src',
    'media',
    'files',
    'LICENSE',
    'README.md',
    'CHANGELOG.md',
  ]
    .filter((n) => fs.existsSync(path.join(dir, n)))
    .flatMap((n) =>
      fs.statSync(path.join(dir, n)).isDirectory()
        ? files(path.join(dir, n)).map((f) => n + '/' + f)
        : [n],
    );
}
function digest(dir: string, k: Kind) {
  const hash = createHash('sha256');
  for (const f of payload(dir, k)) {
    hash.update(
      JSON.stringify([
        f,
        createHash('sha256')
          .update(fs.readFileSync(path.join(dir, f)))
          .digest('hex'),
      ]),
    );
  }
  return hash.digest('hex');
}
export function publish(dir: string, k: Kind) {
  const m = read(dir, k),
    dest = path.join(dir, 'versions', m.version),
    hash = digest(dir, k);
  if (fs.existsSync(dest)) {
    if (verify(dest, k) !== hash)
      throw Error('Version exists with different content. Bump version.');
    return hash;
  }
  const tmp = dest + '.tmp-' + randomUUID();
  try {
    fs.mkdirSync(tmp, { recursive: true });
    for (const f of payload(dir, k)) {
      fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true });
      fs.copyFileSync(path.join(dir, f), path.join(tmp, f));
    }
    if (digest(tmp, k) !== hash) throw Error('Source changed during publish');
    fs.writeFileSync(path.join(tmp, 'contentHash'), hash + '\n');
    fs.renameSync(tmp, dest);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  return hash;
}
function verify(dir: string, k: Kind) {
  const hash = digest(dir, k);
  if (fs.readFileSync(path.join(dir, 'contentHash'), 'utf8').trim() !== hash)
    throw Error('Snapshot corrupt: ' + dir);
  return hash;
}
export function entries() {
  return kinds.flatMap((k) =>
    fs
      .readdirSync('library/' + plural(k), { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
      .map((e) => {
        const dir = 'library/' + plural(k) + '/' + e.name,
          m = read(dir, k);
        if (m.id !== e.name) throw Error('Directory/id mismatch ' + dir);
        return { dir, k, m };
      }),
  );
}
function buildModule(fixture: boolean) {
  const imports: string[] = [],
    rows: string[] = [],
    index: object[] = [];
  const manifestVars = new Map<string, string>();
  const declarations: string[] = [];
  function append(
    dir: string,
    k: Kind,
    m: Manifest,
    key: string,
    hash: string,
  ) {
    const imp = (file: string, name = 'default') => {
      const local = 'a' + imports.length;
      imports.push(
        'import ' +
          (name === 'default' ? local : '{' + name + ' as ' + local + '}') +
          ' from ' +
          JSON.stringify('../' + dir + '/' + file) +
          ';',
      );
      return local;
    };
    if (m.type === 'font') m = { ...m, coverage: coverage(dir, m, hash) };
    let binding = manifestVars.get(hash);
    if (!binding) {
      binding = 'manifest' + manifestVars.size;
      manifestVars.set(hash, binding);
      declarations.push(
        'const ' +
          binding +
          '=' +
          JSON.stringify(m) +
          ' as import("../engine/contracts").Manifest;',
      );
    }
    const props = [
      'manifest:' + binding,
      'base:' + JSON.stringify(fixture ? '' : dir.replace(/^library\//, '')),
      'hash:' + JSON.stringify(hash),
    ];
    if (k === 'template')
      props.push(
        'motion:' + imp('src/motion', 'motion'),
        'layout:' + imp('src/layout', 'layout'),
        'capacity:' + imp('src/schema', 'capacity'),
        'Template:' + imp('src/Template'),
        'schema:' + imp('src/schema', 'schema'),
        'timeline:' + imp('src/motion', 'timeline'),
        'transition:' + imp('src/motion', 'motion') + '.transition',
      );
    if (k === 'background' && !(m.type === 'background' && m.media))
      props.push('Background:' + imp('src/Background'));
    if (k === 'style' && fs.existsSync(dir + '/src/decorations.tsx'))
      props.push('decorations:' + imp('src/decorations', 'decorations'));
    rows.push(JSON.stringify(k + ':' + key) + ':{' + props.join(',') + '}');
    index.push({
      key: k + ':' + key,
      path: dir,
      contentHash: hash,
      manifest: m,
    });
  }
  const fixtureDir = 'engine/tests/fixtures/test-slide';
  const assets = fixture
    ? [
        {
          dir: fixtureDir,
          k: 'template' as const,
          m: read(fixtureDir, 'template'),
        },
      ]
    : entries();
  for (const { dir, k, m } of assets) {
    append(dir, k, m, m.id, digest(dir, k));
    if (fixture) {
      append(dir, k, m, m.id + '@' + m.version, digest(dir, k));
      continue;
    }
    const versions = dir + '/versions';
    if (!fs.existsSync(versions)) continue;
    for (const v of fs
      .readdirSync(versions)
      .filter((v) => !v.startsWith('.') && !v.includes('.tmp-'))
      .sort()) {
      const d = versions + '/' + v,
        s = read(d, k);
      if (v !== s.version || s.id !== m.id)
        throw Error('Snapshot identity mismatch ' + d);
      append(d, k, s, m.id + '@' + v, verify(d, k));
    }
  }
  fs.mkdirSync('generated', { recursive: true });
  const output = (p: string, data: string) => {
    if (fs.existsSync(p) && fs.readFileSync(p, 'utf8') === data) return;
    const tmp = p + '.' + randomUUID();
    fs.writeFileSync(tmp, data);
    fs.renameSync(tmp, p);
  };
  output(
    fixture ? 'generated/fixture-registry.ts' : 'generated/registry.ts',
    '// Generated by motionlib registry\nimport type {Registry} from "../engine/registry/types";\n' +
      imports.concat(declarations).join('\n') +
      (fixture
        ? '\nimport {registry} from "./registry";\nexport const fixtureRegistry:Registry={...registry,\n'
        : '\nexport const registry:Registry={\n') +
      rows.join(',\n') +
      '\n};\n',
  );
  if (!fixture) output('registry.json', JSON.stringify(index, null, 2) + '\n');
  return index.length;
}

export function rebuild() {
  const count = buildModule(false);
  buildModule(true);
  return count;
}
