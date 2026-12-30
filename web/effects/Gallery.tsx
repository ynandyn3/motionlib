import { useState, useEffect, useRef, useMemo } from 'react';
import {
  findEffects,
  sources,
  type Effect,
} from '../../engine/registry/effects';
import { Icon, Dialog } from '../controls';
import { Clip } from './Clip';
import { painter } from './paint';
import './gallery.css';
const pageSize = 24;
const uniq = (items: string[]) => [...new Set(items)];
const initialSource = () =>
  location.hash.split('/').find((part) => Object.hasOwn(sources, part)) || '';
const initialID = () =>
  location.hash.split('/').find((part) => /^(mp-|atlas-|vm-)/.test(part)) || '';
function Preview(props: Parameters<typeof Canvas>[0]) {
  return 'video' in props.e.preview ? (
    <Clip {...props} />
  ) : (
    <Canvas {...props} />
  );
}
function Canvas({
  e,
  play,
  large = false,
  frame,
  slider,
}: {
  e: Effect;
  play: boolean;
  large?: boolean;
  frame?: number;
  slider?: React.RefObject<HTMLInputElement | null>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [error, fail] = useState(''),
    elapsed = useRef(e.preview.cycle * 0.36);
  useEffect(() => {
    const c = ref.current!;
    let alive = true,
      visible = false,
      request = 0,
      last = 0;
    let draw: ((sec: number) => void) | undefined;
    const stop = () => {
      cancelAnimationFrame(request);
      last = 0;
    };
    const tick = (now: number) => {
      if (!draw || !visible || !alive) return;
      if (
        !last ||
        now - last >= 1000 / (large ? 30 : e.source === 'atlas' ? 12 : 22) - 1
      ) {
        elapsed.current =
          frame ??
          (elapsed.current + (last ? Math.min(now - last, 190) / 1000 : 0)) %
            e.preview.cycle;
        if (slider?.current) slider.current.value = String(elapsed.current);
        try {
          draw(elapsed.current);
        } catch (err) {
          fail(String(err));
          return;
        }
        last = now;
      }
      if (play) request = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      stop();
      if (visible) tick(performance.now());
    });
    painter(c, e, large)
      .then((fn) => {
        if (alive) {
          draw = fn;
          observer.observe(c);
        }
      })
      .catch((err) => {
        if (alive) fail(String(err));
      });
    return () => {
      alive = false;
      stop();
      observer.disconnect();
    };
  }, [e, play, large, frame]);
  return error ? (
    <span role="alert">{error}</span>
  ) : (
    <canvas
      ref={ref}
      aria-label={e.name + '预览'}
      width={e.preview.width}
      height={e.preview.height}
    />
  );
}
function CopyPrompt({
  value,
  compact = false,
}: {
  value: string;
  compact?: boolean;
}) {
  const [copied, set] = useState(false),
    [manual, fallback] = useState(false);
  return (
    <>
      <button
        className={compact ? 'copy-prompt' : 'btn primary'}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            set(true);
            setTimeout(() => set(false), 1700);
          } catch {
            fallback(true);
          }
        }}
      >
        <Icon name={copied ? 'check' : 'copy'} size={15} />
        {copied ? '已复制' : '复制 Prompt'}
      </button>
      {manual && (
        <Dialog close={() => fallback(false)}>
          <h2>复制 Prompt</h2>
          <textarea
            readOnly
            ref={(el) => {
              if (el) setTimeout(() => el.select(), 40);
            }}
            value={value}
          />
        </Dialog>
      )}
    </>
  );
}
function Focus({
  e,
  close,
  move,
}: {
  e: Effect;
  close: () => void;
  move: (delta: number) => void;
}) {
  const [language, lang] = useState('default'),
    [play, start] = useState(true),
    [at, seek] = useState<number>(0);
  const scrub = useRef<HTMLInputElement>(null);
  const prompt =
    language === 'en'
      ? e.english!
      : language === 'spec'
        ? [e.english, ...e.spec!].join('\n')
        : e.prompt;
  useEffect(() => {
    const key = (ev: KeyboardEvent) => {
      if (
        ev.target instanceof HTMLInputElement ||
        ev.target instanceof HTMLTextAreaElement
      )
        return;
      if (ev.key === 'ArrowRight') move(1);
      if (ev.key === 'ArrowLeft') move(-1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [move]);
  return (
    <Dialog close={close} wide>
      <div className="detail fx-detail">
        <section className="screen">
          <div className="bar">
            <span>
              {sources[e.source]}　/　{e.category}
            </span>
            <span>
              {e.source === 'atlas' || 'principles' in e.preview
                ? '本地动态示意'
                : 'video' in e.preview
                  ? '仓库演示 · 本地播放'
                  : '原版动画'}
            </span>
          </div>
          <div className="stage">
            <Preview
              e={e}
              play={play}
              large
              frame={play ? undefined : at}
              slider={scrub}
            />
          </div>
          <div className="bar fx-bar">
            <input
              type="range"
              aria-label="动画时间"
              ref={scrub}
              min="0"
              max={e.preview.cycle - 0.001}
              defaultValue={0}
              step="0.001"
              onInput={(ev) => {
                seek(ev.currentTarget.valueAsNumber);
                start(false);
              }}
            />
            <button
              onClick={() => {
                if (play) seek(Number(scrub.current?.value || 0));
                start(!play);
              }}
            >
              {play ? '暂停' : '播放'}
            </button>
            <button
              onClick={() => {
                seek(0);
                start(false);
              }}
            >
              回到开头
            </button>
            <span>{e.preview.cycle} s</span>
            <button onClick={() => move(-1)}>上一个</button>
            <button onClick={() => move(1)}>下一个</button>
          </div>
        </section>
        <aside className="inspector">
          <h2>{e.name}</h2>
          <strong>{e.title}</strong>
          <p>
            {e.group} · {e.category}
          </p>
          {e.summary && <p>{e.summary}</p>}
          <div className="fx-lang">
            <b>Prompt{e.promptOrigin && ' · ' + e.promptOrigin}</b>
            {e.english && (
              <select
                aria-label="提示词版本"
                value={language}
                onChange={(ev) => lang(ev.target.value)}
              >
                <option value="default">中文</option>
                <option value="en">English</option>
                <option value="spec">英文含动画参数</option>
              </select>
            )}
          </div>
          <div className="fx-text">{prompt}</div>
          <CopyPrompt key={language} value={prompt} />
          {e.source === 'atlas' && (
            <p>
              LetzAI 原版英文
              Prompt。动画用于说明视觉特征，部分工艺、模型和算法仅作近似演示。原图、文章与署名见来源。
            </p>
          )}
          <p>
            <a href={e.url} target="_blank" rel="noreferrer">
              查看 {sources[e.source]} 原条目
            </a>
          </p>
          {e.credit && <p>{e.credit}</p>}
          <code>{e.id}</code>
          <p>
            此条目供选效果、复制提示词和参考实现，不能作为正式模板直接渲染。
          </p>
        </aside>
      </div>
    </Dialog>
  );
}
export default function Gallery({
  scope,
  query,
  clear,
}: {
  scope: 'effects' | 'animation' | 'visual';
  query: string;
  clear: () => void;
}) {
  const route = scope === 'effects' ? '#effects' : '#effects/' + scope;
  const title =
    scope === 'effects'
      ? '动效图鉴'
      : scope === 'animation'
        ? '动画效果 Prompt'
        : '视觉技法 Prompt';
  const [catalog, data] = useState<Effect[]>([]),
    [error, fail] = useState(false),
    [source, choose] = useState(initialSource),
    [group, groupBy] = useState(''),
    [category, filter] = useState('');
  const [page, go] = useState(0),
    [id, open] = useState(initialID),
    [play, toggle] = useState(
      !matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    fetch('/effects/catalog.json')
      .then((r) => r.json())
      .then(data)
      .catch(() => fail(true));
  }, []);
  useEffect(() => {
    go(0);
  }, [query]);
  const all = useMemo(
    () =>
      catalog.filter(
        (e) =>
          scope === 'effects' ||
          (scope === 'visual' ? e.source === 'atlas' : e.source !== 'atlas'),
      ),
    [catalog, scope],
  );
  const available = Object.keys(sources).filter((k) =>
    all.some((e) => e.source === k),
  );
  const base = all.filter((e) => !source || e.source === source),
    groups = uniq(base.map((e) => e.group));
  const cats = uniq(
    base.filter((e) => !group || e.group === group).map((e) => e.category),
  ).sort();
  const results = useMemo(
    () => findEffects(all, query, source, group, category),
    [all, query, source, group, category],
  );
  const index = results.findIndex((e) => e.id === id),
    active = results[index];
  const pageCount = Math.ceil(results.length / pageSize);
  const visible = results.slice(page * pageSize, (page + 1) * pageSize);
  const mixed = new Set(visible.map((v) => v.source)).size > 1;
  function change(i: number) {
    go(i);
    top.current?.scrollIntoView({ block: 'start' });
  }
  function focus(entry?: Effect) {
    open(entry?.id || '');
    history.replaceState(
      null,
      '',
      (source ? route + '/' + source : route) + (entry ? '/' + entry.id : ''),
    );
    if (!entry && index >= 0 && Math.floor(index / pageSize) !== page)
      change(Math.floor(index / pageSize));
  }
  if (error) return <p role="alert">目录加载失败，请刷新页面。</p>;
  if (!all.length) return <p>正在读取动效图鉴…</p>;
  const pager = (
    <div className="fx-pages">
      <button disabled={!page} onClick={() => change(page - 1)}>
        上一页
      </button>
      <select
        value={page}
        aria-label="页码"
        onChange={(ev) => change(Number(ev.target.value))}
      >
        {Array.from({ length: pageCount }, (_, i) => (
          <option key={i} value={i}>
            {i + 1} / {pageCount}
          </option>
        ))}
      </select>
      <button disabled={page + 1 >= pageCount} onClick={() => change(page + 1)}>
        下一页
      </button>
    </div>
  );
  return (
    <div className="fx" ref={top}>
      <div className="toolbar">
        <h1>
          {title} <sup>{results.length}</sup>
        </h1>
        <button
          className="btn fx-play"
          aria-pressed={play}
          onClick={() => toggle(!play)}
        >
          {play ? 'Ⅱ　暂停动画' : '▶　播放动画'}
        </button>
      </div>
      <div className="fx-tools">
        <div className="fx-tabs">
          {(available.length === 1 ? available : ['', ...available]).map(
            (s) => (
              <button
                key={s}
                aria-pressed={source === s || available.length === 1}
                onClick={() => {
                  choose(s);
                  history.replaceState(null, '', s ? route + '/' + s : route);
                  groupBy('');
                  filter('');
                  go(0);
                }}
              >
                {s ? sources[s as Effect['source']] : '全部'}{' '}
                <span>{all.filter((e) => !s || e.source === s).length}</span>
              </button>
            ),
          )}
        </div>
        <div className="filters">
          {[groups, cats].map((opts, i) => (
            <label key={i}>
              <select
                aria-label={i ? '效果分类' : '效果分组'}
                value={i ? category : group}
                onChange={(ev) => {
                  if (i) filter(ev.target.value);
                  else {
                    groupBy(ev.target.value);
                    filter('');
                  }
                  go(0);
                }}
              >
                <option value="">{i ? '全部分类' : '全部分组'}</option>
                {opts.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
              <Icon name="down" size={14} />
            </label>
          ))}
        </div>
      </div>
      <div className="fx-line">
        <span>
          {source === 'atlas' || scope === 'visual'
            ? '本地动态示意 · LetzAI 原版英文 Prompt'
            : source === 'motion'
              ? '原版动画 · 中英文 Prompt'
              : source === 'vibe'
                ? 'Motion Face 关联仓库 · 18 个原版演示和 1 个本地示意 · 中文 Prompt 由本库编写'
                : scope === 'animation'
                  ? 'Motion Prompt · Vibe Motion'
                  : 'Motion Prompt · VFX Atlas · Vibe Motion'}
        </span>
        {pageCount > 1 && pager}
      </div>
      <div className={mixed ? 'cards mixed' : 'cards'}>
        {visible.map((e) => (
          <article key={e.id}>
            <button
              style={{ aspectRatio: e.preview.width + '/' + e.preview.height }}
              className={'cover ' + e.source}
              aria-label={'大窗预览 · ' + e.name}
              onClick={() => focus(e)}
            >
              <Preview e={e} play={!active && play} />
              <span className="zoom">
                <Icon name="open" />
              </span>
            </button>
            <div className="caption">
              <div className="info">
                <button title={e.name} onClick={() => focus(e)}>
                  {e.name}
                </button>
                <div title={e.title}>{e.title}</div>
              </div>
              <CopyPrompt value={e.prompt} compact />
            </div>
          </article>
        ))}
      </div>
      {!results.length ? (
        <div className="empty">
          <h3>没有匹配的效果</h3>
          <button
            className="btn"
            onClick={() => {
              clear();
              choose('');
              history.replaceState(null, '', route);
              groupBy('');
              filter('');
              go(0);
            }}
          >
            清除全部筛选
          </button>
        </div>
      ) : (
        pageCount > 1 && pager
      )}
      <p className="fx-source">
        <a
          target="_blank"
          rel="noreferrer"
          href="https://github.com/showheyohtaki/motion-prompt"
        >
          Motion Prompt © Shohei Ohtaki
        </a>{' '}
        · <a href="/effects/motion-prompt/LICENSE">MIT</a>　
        <a target="_blank" rel="noreferrer" href="https://atlas.letz.ai/agents">
          VFX Atlas · LetzAI
        </a>
        　
        <a
          target="_blank"
          rel="noreferrer"
          href="https://github.com/vibe-motion/skills"
        >
          Vibe Motion · GitHub
        </a>
      </p>
      {active && (
        <Focus
          key={id}
          e={active}
          close={() => focus()}
          move={(delta) =>
            focus(results[(index + delta + results.length) % results.length])
          }
        />
      )}
    </div>
  );
}
