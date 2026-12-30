import { randomUUID } from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import {
  selectComposition,
  renderMedia,
  renderStill,
} from '@remotion/renderer';
import { CallConfig, JobSpec } from '../engine/contracts';
import type { Registry } from '../engine/registry/types';
import { resolve, segmentCall } from '../engine/runtime/resolve';
export function local(file: string) {
  const root = fs.realpathSync('.');
  const dest = path.resolve(file);
  let existing = dest;
  while (!fs.existsSync(existing) && path.dirname(existing) !== existing)
    existing = path.dirname(existing);
  for (const p of [dest, fs.realpathSync(existing)])
    if (p !== root && !p.startsWith(root + path.sep))
      throw Error('Path outside project: ' + file);
  return dest;
}
export async function render(
  r: Registry,
  data: unknown,
  fixture: boolean,
  output: string,
  frame?: number,
  source?: string,
) {
  const browserExecutable = process.env.MOTIONLIB_BROWSER_EXECUTABLE;
  const jobResult = JobSpec.safeParse(data);
  const job = jobResult.success ? jobResult.data : undefined;
  const call = job ? undefined : CallConfig.parse(data);
  const calls = job ? job.segments.map((s) => segmentCall(r, job, s)) : [call!];
  for (const c of calls) {
    const { compat, template } = resolve(r, c);
    if (!compat.ok) throw Error(JSON.stringify(compat));
    if (
      frame !== undefined &&
      (!Number.isInteger(frame) ||
        frame < 0 ||
        (!job &&
          frame >= (c.durationInFrames ?? template.manifest.durationInFrames)))
    )
      throw Error('Invalid frame');
  }
  const out = local(output);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const temporaryOutput = out + '.' + randomUUID() + path.extname(out);
  const dir = fs.mkdtempSync(path.resolve('.cache/tmp/bundle-'));
  try {
    const serveUrl = await bundle({
      entryPoint: path.resolve(
        fixture ? 'engine/tests/fixtures/index.ts' : 'remotion/index.ts',
      ),
      publicDir: path.resolve('library'),
      outDir: dir,
      webpackOverride: (c) => ({
        ...c,
        resolve: {
          ...c.resolve,
          alias: { ...c.resolve?.alias, '@engine': path.resolve('engine') },
        },
      }),
    });
    if (job?.audio) {
      const file = local(path.resolve(path.dirname(source!), job.audio));
      job.audio = 'job-audio' + path.extname(file);
      fs.copyFileSync(file, path.join(dir, 'public', job.audio));
    }
    const inputProps = job ? { job } : { call: call! };
    const id = job ? 'Job' : 'PinnedCall';
    const composition = await selectComposition({
      serveUrl,
      browserExecutable,
      id,
      inputProps,
      logLevel: 'error',
    });
    if (frame === undefined)
      await renderMedia({
        serveUrl,
        browserExecutable,
        composition,
        inputProps,
        outputLocation: temporaryOutput,
        codec: 'h264',
        concurrency: 2,
        logLevel: 'error',
      });
    else
      await renderStill({
        serveUrl,
        browserExecutable,
        composition,
        inputProps,
        output: temporaryOutput,
        frame,
        imageFormat: 'png',
        logLevel: 'error',
      });
    fs.renameSync(temporaryOutput, out);
    return {
      output: path.relative('.', out),
      width: composition.width,
      height: composition.height,
      frames: composition.durationInFrames,
      fps: composition.fps,
    };
  } finally {
    fs.rmSync(temporaryOutput, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
