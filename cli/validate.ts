import { MotionSpec } from '../engine/contracts/motion';
import { isDeepStrictEqual } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { files } from '../engine/registry/build';
import { asset } from '../engine/runtime/resolve';
import { checkCompat } from '../engine/runtime/compat';
import type { Registry, Asset } from '../engine/registry/types';
import type { Manifest } from '../engine/contracts';
const installed = JSON.parse(
  fs.readFileSync('package.json', 'utf8'),
).dependencies;
const appearance = new Set([
  'color',
  'backgroundColor',
  'backgroundImage',
  'fontFamily',
  'boxShadow',
  'textShadow',
  'borderColor',
  'borderRadius',
  'fill',
  'stroke',
  'background',
]);
function inspect(file: string, type: string) {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const fail = (node: ts.Node, msg: string) => {
    throw Error(
      file +
        ':' +
        (source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1) +
        ' ' +
        msg,
    );
  };
  function visit(node: ts.Node) {
    if (type === 'template') {
      if (
        file.endsWith('/motion.ts') &&
        ts.isIdentifier(node) &&
        ['useStyle', 'format', 'landscape', 'portrait'].includes(node.text)
      )
        fail(node, 'Motion must be independent of style and format');
      if (
        ts.isJsxAttribute(node) &&
        appearance.has(node.name.getText(source)) &&
        node.initializer &&
        ts.isStringLiteral(node.initializer)
      )
        fail(node, 'hardcoded appearance attribute');
      if (
        ts.isStringLiteralLike(node) &&
        /(#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\(|\b(?:linear|radial)-gradient\()/i.test(
          node.text,
        )
      )
        fail(node, 'hardcoded appearance');
      if (
        ts.isPropertyAssignment(node) &&
        appearance.has(node.name.getText(source).replace(/['"]/g, '')) &&
        (ts.isLiteralExpression(node.initializer) ||
          ts.isTemplateExpression(node.initializer))
      )
        fail(node, 'hardcoded appearance property');
      if (
        file.endsWith('/Template.tsx') &&
        (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
        [
          'p',
          'span',
          'img',
          'svg',
          'h1',
          'h2',
          'canvas',
          'Img',
          'Text',
        ].includes(node.tagName.getText(source))
      )
        fail(node, 'Use Element for content');
    } else if (type === 'style') {
      if (
        ts.isIdentifier(node) &&
        [
          'useCurrentFrame',
          'spring',
          'interpolate',
          'requestAnimationFrame',
          'setInterval',
          'useVideoConfig',
          'Sequence',
          'animation',
          'transition',
          'transform',
          'left',
          'top',
        ].includes(node.text)
      )
        fail(node, 'Style cannot control motion or position');
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
export function validateAsset(r: Registry, a: Asset, dir: string) {
  const m = a.manifest;
  const required = (name: string) => {
    if (!fs.existsSync(path.join(dir, name)))
      throw Error(dir + ' missing ' + name);
  };
  for (const [pkg, v] of Object.entries(m.dependencies.npm))
    if (installed[pkg] !== v)
      throw Error('Missing pinned npm dependency ' + pkg + '@' + v);
  for (const key of m.dependencies.assets)
    if (!Object.keys(r).some((k) => k.endsWith(':' + key)))
      throw Error('Missing dependency ' + key);
  if (m.type === 'font') {
    required('LICENSE');
    for (const f of m.faces) required('files/' + f.file);
  }
  if (m.type === 'background')
    required(m.media ? 'media/' + m.media : 'src/Background.tsx');
  if (m.type === 'style') {
    const fonts = Object.values(m.tokens.typography).flatMap((f) =>
      f.fallbackFontId ? [f.fontId, f.fallbackFontId] : [f.fontId],
    );
    const refs = [m.tokens.background, ...fonts];
    for (const dep of refs)
      if (!m.dependencies.assets.includes(dep))
        throw Error('Undeclared dependency ' + dep);
    asset(r, 'background', m.tokens.background);
    for (const f of fonts) asset(r, 'font', f);
    for (const key of m.provides.decorationAnchors)
      if (!a.decorations?.[m.tokens.decorations[key]])
        throw Error('Missing decoration implementation ' + key);
  }
  if (m.type === 'template') {
    for (const f of ['Template.tsx', 'motion.ts', 'layout.ts', 'schema.ts'])
      required('src/' + f);
    const motion = MotionSpec.parse(a.motion);
    if (
      !isDeepStrictEqual(motion.timeline, a.timeline) ||
      !isDeepStrictEqual(m.capacity, a.capacity)
    )
      throw Error('Source/manifest contract mismatch ' + m.id);
    if (
      !a.layout ||
      typeof a.layout !== 'object' ||
      m.formats.some((f) => !(f in (a.layout as object)))
    )
      throw Error('Missing layout ' + m.id);
    const p = a.schema!.parse(m.params);
    if (
      !a.timeline?.length ||
      a.timeline.some(
        (s, i, arr) =>
          !Number.isInteger(s.start) ||
          !Number.isInteger(s.end) ||
          s.start !== (i ? arr[i - 1].end : 0) ||
          s.end <= s.start,
      ) ||
      a.timeline.at(-1)?.end !== m.durationInFrames
    )
      throw Error('Invalid phase timeline ' + m.id);
    const s = asset(r, 'style', 'geometric').manifest,
      fonts = Object.values(r)
        .map((x) => x.manifest)
        .filter((x) => x.type === 'font');
    for (const f of m.formats) {
      const c = checkCompat(m, s, fonts, p, f);
      if (!c.ok) throw Error(JSON.stringify(c));
    }
  }
  if (fs.existsSync(dir + '/src'))
    for (const f of files(dir + '/src').filter((f) => /\.tsx?$/.test(f)))
      inspect(dir + '/src/' + f, m.type);
  return m.id + '@' + m.version;
}
export function dependent(r: Registry, m: Manifest) {
  return Object.values(r).some(
    (a) =>
      a.manifest.id !== m.id &&
      a.manifest.dependencies.assets.some((ref) => ref.split('@')[0] === m.id),
  );
}

/** Preserve every archived config, including calls outside job.json. */
export function deletionBlocker(
  r: Registry,
  m: Manifest,
  projects = 'projects',
) {
  if (m.type === 'style' && m.id === 'geometric')
    return '几何检查依赖此基础风格';
  if (dependent(r, m)) return '其他资产或历史快照仍依赖此素材';
  const fields = m.type === 'font' ? ['fontId', 'fallbackFontId'] : [m.type];
  const references = (value: unknown): boolean =>
    !!value &&
    typeof value === 'object' &&
    Object.entries(value).some(
      ([k, v]) =>
        (k === 'ref' &&
          'type' in value &&
          value.type === m.type &&
          typeof v === 'string' &&
          v.split('@')[0] === m.id) ||
        (fields.includes(k) &&
          typeof v === 'string' &&
          v.split('@')[0] === m.id) ||
        references(v),
    );
  if (fs.existsSync(projects))
    for (const file of files(projects).filter((f) => f.endsWith('.json'))) {
      const filename = path.join(projects, file);
      if (references(JSON.parse(fs.readFileSync(filename, 'utf8'))))
        return '项目仍在使用此素材 · ' + filename;
    }
}
