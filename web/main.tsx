import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import type { Kind, Manifest, CallConfig } from '../engine/contracts';
import { kindsCN, pin, describe, matches } from '../engine/registry/catalog';
import { registry } from '../generated/registry';
import { asset } from '../engine/runtime/resolve';
import {
  library,
  title,
  config,
  defaultCall,
  inspect,
  styles,
  backgrounds,
  published,
  makeCall,
} from './bindings';
import { Icon, Dialog, Import, Delete } from './controls';
import { Preview } from './Preview';
import './style.css';
import {
  LocalMedia,
  MediaImport,
  mediaViews,
  inView,
  useMedia,
  type MediaView,
} from './LocalMedia';
import { sizes } from '../library/effects/manifest.json';
const effectCount = Object.values(sizes).reduce((a, b) => a + b, 0);

const Gallery = React.lazy(() => import('./effects/Gallery'));
const nav = { all: '全部可调用资产', ...kindsCN };
type Section = keyof typeof nav;
const sections = Object.keys(nav) as Section[];
const sectionHash = (s: Section) => (s === 'all' ? '#library' : '#' + s + 's');
const sectionFromHash = () =>
  sections.find((s) => sectionHash(s) === location.hash.split('/')[0]) ?? 'all';
const assetFromHash = () =>
  library.find((m) => location.hash === sectionHash(m.type) + '/' + m.id);
const bindings = new Map(library.map((m) => [m, defaultCall(m)]));
const labels = { landscape: '横屏 16:9', portrait: '竖屏 9:16' };
const unique = (s: string[]) => [...new Set(s)];
function Copy({
  m,
  c,
  full = false,
  prompt,
}: {
  m: Manifest;
  c?: CallConfig;
  full?: boolean;
  prompt?: string;
}) {
  const [done, set] = useState(false),
    [manual, fallback] = useState(false);
  const value = prompt
    ? prompt + '\n\n' + JSON.stringify(config(m, c), null, 2)
    : JSON.stringify(config(m, c), null, 2);
  const label = prompt ? '复制 Prompt' : c ? '复制调用配置' : '复制资产引用';
  return (
    <>
      <button
        className={full ? 'btn primary' : 'icon'}
        title={label}
        aria-label={label + ' · ' + title(m)}
        disabled={!published(m)}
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
        <Icon name={done ? 'check' : 'copy'} size={17} />
        {full && (done ? '已复制' : label)}
        {!full && done && <span className="feedback">已复制</span>}
      </button>
      {manual && (
        <Dialog close={() => fallback(false)}>
          <h2>{label}</h2>
          <p>已选中内容，按 ⌘C 或 Ctrl+C 复制。</p>
          <textarea
            readOnly
            value={value}
            ref={(node) => {
              if (node) setTimeout(() => node.select(), 50);
            }}
          />
        </Dialog>
      )}
    </>
  );
}
function ParamEditor({
  call,
  apply,
}: {
  call: import('../engine/contracts').CallConfig;
  apply: (next: import('../engine/contracts').CallConfig) => void;
}) {
  const [draft, change] = useState<string>();
  const [error, fail] = useState('');
  return (
    <details>
      <summary>调整文案与时序</summary>
      <p>时间单位为秒，从当前片段起点计算。应用后可复制新的调用配置。</p>
      <textarea
        aria-label="模板参数"
        spellCheck={false}
        value={
          draft ??
          JSON.stringify({ ...call.params, context: undefined }, null, 2)
        }
        onChange={(e) => {
          change(e.target.value);
          fail('');
        }}
      />
      <button
        className="btn"
        onClick={() => {
          try {
            const params = JSON.parse(draft ?? JSON.stringify(call.params));
            if (!params || Array.isArray(params) || typeof params !== 'object')
              throw Error('参数需为 JSON 对象');
            const next = {
              ...call,
              params: {
                ...call.params,
                ...params,
                context: call.params.context,
              },
            };
            const check = inspect(next);
            if (!check.ok) throw Error(check.issues.join(' · '));
            apply(next);
            change(undefined);
            fail('');
          } catch (e) {
            fail((e as Error).message);
          }
        }}
      >
        应用预览
      </button>
      {error && <p role="alert">{error}</p>}
    </details>
  );
}
function Detail({ m, close }: { m: Manifest; close: () => void }) {
  const [call, set] = useState(bindings.get(m)),
    [solo, toggle] = useState(true);
  const info = describe(m),
    t = call && asset(registry, 'template', call.template).manifest;
  const report = call && inspect(call);
  const copyable = published(m) && (!call || report?.ok);
  const soloMode = m.type === 'font' || m.type === 'background';
  const a = asset(registry, m.type, m.id);
  const data = config(m, call);
  return (
    <Dialog close={close} wide>
      <div className="detail">
        <section className="screen">
          <div className="bar">
            <span>
              {kindsCN[m.type]}　/　{info.categoryName}
            </span>
            {call && t && (
              <div className="seg">
                {t.formats.map((f) => (
                  <button
                    key={f}
                    aria-pressed={call.format === f}
                    onClick={() => set({ ...call, format: f })}
                  >
                    {labels[f]}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="stage">
            {!report || report.ok ? (
              <Preview m={m} c={call} large solo={solo} />
            ) : (
              <p>此组合无法预览，请切换兼容风格。</p>
            )}
          </div>
          <div className="bar">
            {call && t ? (
              <>
                <span>
                  {t.durationInFrames} 帧　/　{call.fps} fps　/　
                  {(t.durationInFrames / call.fps).toFixed(2)} s
                </span>
                {soloMode ? (
                  <div className="seg">
                    <button aria-pressed={solo} onClick={() => toggle(true)}>
                      单独预览
                    </button>
                    <button aria-pressed={!solo} onClick={() => toggle(false)}>
                      套用模板
                    </button>
                  </div>
                ) : (
                  <span>{title(t)}</span>
                )}
              </>
            ) : (
              <span>独立资产</span>
            )}
          </div>
        </section>
        <aside className="inspector">
          <h2>{info.name}</h2>
          <code>{pin(m)}</code>
          <p>{m.usage}</p>
          <div className="tags">
            {info.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          {call && t && (
            <>
              {m.type === 'style' &&
                m.tokens.titleOutline &&
                typeof call.params.text === 'string' && (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      const text = String(
                        new FormData(event.currentTarget).get('text'),
                      ).trim();
                      if (text)
                        set({ ...call, params: { ...call.params, text } });
                    }}
                  >
                    {Array.isArray(m.params.titleSamples) && (
                      <div className="seg" aria-label="标题示例">
                        {m.params.titleSamples.map((sample, i) =>
                          typeof sample === 'string' ? (
                            <button
                              key={i}
                              type="button"
                              aria-pressed={call.params.text === sample}
                              onClick={() => {
                                set({
                                  ...call,
                                  params: { ...call.params, text: sample },
                                });
                              }}
                            >
                              {sample}
                            </button>
                          ) : null,
                        )}
                      </div>
                    )}
                    <label>
                      标题文案
                      <input
                        key={call.params.text}
                        name="text"
                        defaultValue={call.params.text}
                        required
                        pattern=".*\S.*"
                        maxLength={42}
                      />
                      <small>
                        {m.tokens.titleOutline.split === 'first-space'
                          ? '用空格分隔白字和粉字，应用后可复制新配置。'
                          : '整行使用同色字面，应用后可复制新配置。'}
                      </small>
                    </label>
                    <button type="submit" className="btn">
                      应用文案
                    </button>
                  </form>
                )}
              {m.type === 'template' && (
                <label>
                  绑定风格
                  <select
                    value={call.style}
                    onChange={(e) =>
                      set({
                        ...makeCall(t, e.target.value, call.format),
                        params: call.params,
                      })
                    }
                  >
                    {unique([call.style, ...styles.map(pin)]).map((ref) => {
                      const choice = asset(registry, 'style', ref).manifest;
                      const valid = inspect(makeCall(t, ref, call.format)).ok;
                      return (
                        <option key={ref} value={ref} disabled={!valid}>
                          {title(choice)}
                          {valid
                            ? ''
                            : choice.id === 'geometric' &&
                                !t.variants.some((v) => v === 'geometric')
                              ? ' · 待确认运动'
                              : ' · 不兼容'}
                        </option>
                      );
                    })}
                  </select>
                </label>
              )}
              {m.type !== 'background' && call.variant === 'styled' && (
                <label>
                  背景
                  <select
                    value={call.background}
                    onChange={(e) =>
                      set({ ...call, background: e.target.value })
                    }
                  >
                    {unique([call.background, ...backgrounds.map(pin)]).map(
                      (ref) => (
                        <option key={ref} value={ref}>
                          {title(asset(registry, 'background', ref).manifest)}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              )}
              {m.type === 'template' &&
                typeof call.params.context === 'boolean' && (
                  <>
                    <button
                      className="btn"
                      aria-pressed={!call.params.context}
                      onClick={() =>
                        set({
                          ...call,
                          params: {
                            ...call.params,
                            context: !call.params.context,
                          },
                        })
                      }
                    >
                      {call.params.context ? '隐藏占位' : '显示占位'}
                    </button>
                    <ParamEditor call={call} apply={set} />
                  </>
                )}
              <div className="report">
                {report?.ok ? (
                  <>
                    <Icon name="check" size={16} />
                    {report.level === 'partial' ? '部分兼容' : '兼容检查通过'}
                  </>
                ) : (
                  '不兼容'
                )}
                　·　{title(t)}
              </div>
              {report?.issues.map((i) => (
                <p key={i}>{i}</p>
              ))}
              {t.capacity[call.format].text != null && (
                <small>主标题建议 ≤ {t.capacity[call.format].text} 字</small>
              )}
            </>
          )}
          {!call && (
            <p>
              {published(m)
                ? '暂无兼容模板。资产引用可用于绑定，不能单独渲染。'
                : '当前源码尚未发布，请先校验并发布。'}
            </p>
          )}
          {copyable && <Copy m={m} c={call} full />}
          {copyable && m.type === 'template' && m.prompt && (
            <Copy m={m} c={call} full prompt={m.prompt} />
          )}
          {m.type === 'style' && (
            <div className="palette">
              {Object.entries(m.tokens.palette)
                .filter(([, color]) => typeof color === 'string')
                .map(([key, value]) => (
                  <div key={key}>
                    <i style={{ background: String(value) }} />
                    {key}
                    <code>{value}</code>
                  </div>
                ))}
            </div>
          )}
          {copyable && (
            <details>
              <summary>{call ? '调用配置' : '资产引用'}</summary>
              <pre>{JSON.stringify(data, null, 2)}</pre>
            </details>
          )}
          <details>
            <summary>版本、依赖与源码</summary>
            <p>目录　library/{a.base}/</p>
            <p>快照　versions/{m.version}/</p>
            <pre>
              {JSON.stringify(
                {
                  dependencies: m.dependencies,
                  params: m.params,
                  changelog: m.changelog,
                  ...(m.type === 'template'
                    ? {
                        styleRequirements: m.styleRequirements,
                        capacity: m.capacity,
                        motion: a.motion,
                      }
                    : m.type === 'style'
                      ? { provides: m.provides, tokens: m.tokens }
                      : m.type === 'font'
                        ? { license: m.license, source: m.source }
                        : {}),
                },
                null,
                2,
              )}
            </pre>
          </details>
          <Delete m={m} />
        </aside>
      </div>
    </Dialog>
  );
}
function Guide({ close }: { close: () => void }) {
  return (
    <Dialog close={close}>
      <h2>AI 调用指南</h2>
      <p>
        动效图鉴收录动画参考和对应
        Prompt。按名称、编号或分类查找，在卡片直接复制，点开可看大窗及来源。仅正式模板库可生成固定版本渲染配置。
      </p>
      <pre>
        {
          './bin/motionlib effects 镜头 --json\n./bin/motionlib effects show mp-001 --json'
        }
      </pre>
      <p>
        根据口播场景搜索模板，检查风格、字体和文本容量。打开大窗切换画幅和风格，复制完整调用配置，保存为项目内的
        JSON。
      </p>
      <pre>
        {
          './bin/motionlib list --type template --json\n./bin/motionlib search 深色 --type style --json\n./bin/motionlib show style annotation-rose@0.1.0'
        }
      </pre>
      <p>
        没有合适模板时，只复制独立资产的版本引用。保存为 asset.json
        后用下方第一条命令读取。完整调用配置保存为 call.json
        后再做兼容检查和渲染。
      </p>
      <pre>
        {
          './bin/motionlib show --config asset.json\n./bin/motionlib compat --config call.json\n./bin/motionlib render call.json'
        }
      </pre>
      <p>
        多段口播把文案、时间、模板版本和参数写入
        job.json。模板控制布局与运动，风格通过 StyleTokens
        提供外观。几何版只对确认过运动的模板开放。
      </p>
      <p>
        导入源码前请审阅目录内容。删除会检查项目与资产依赖，可从 recycle
        目录重新导入。
      </p>
    </Dialog>
  );
}
const promptViews = {
  effects: ['动效图鉴', effectCount, 'stack'],
  animation: ['动画效果 Prompt', sizes.motion + sizes.vibe, 'play'],
  visual: ['视觉技法 Prompt', sizes.atlas, 'background'],
} as const;
type Panel = 'library' | keyof typeof promptViews | MediaView;
function panelFromHash(): Panel {
  const [base, key] = location.hash.slice(1).split('/');
  if (base === 'effects')
    return key === 'animation' || key === 'visual' ? key : 'effects';
  if (base === 'local')
    return key === 'images' || key === 'videos' ? key : 'local';
  return 'library';
}
const mediaId = () =>
  location.hash.startsWith('#local/')
    ? location.hash.split('/').find((s) => /^[a-f0-9]{24}$/.test(s)) || ''
    : '';
function App() {
  const [panel, setPanel] = useState<Panel>(panelFromHash);
  const effects =
    panel === 'effects' || panel === 'animation' || panel === 'visual'
      ? panel
      : null;
  const local =
    panel === 'local' || panel === 'images' || panel === 'videos'
      ? panel
      : null;
  const media = useMedia();
  const [mediaFocus, focusMedia] = useState(mediaId);
  const [adding, add] = useState(false);
  function showMedia(id: string, which: MediaView = local || 'local') {
    focusMedia(id);
    history.replaceState(
      null,
      '',
      '#local' + (which === 'local' ? '' : '/' + which) + (id ? '/' + id : ''),
    );
  }
  function switchView(next: Panel, section: Section = 'all') {
    setPanel(next);
    select(section);
    clear();
    focusMedia('');
    notify(null);
    const url =
      next === 'library'
        ? sectionHash(section)
        : next === 'effects'
          ? '#effects'
          : next === 'animation' || next === 'visual'
            ? '#effects/' + next
            : next === 'local'
              ? '#local'
              : '#local/' + next;
    history.replaceState(null, '', url);
    window.scrollTo(0, 0);
  }
  const [section, select] = useState<Section>(sectionFromHash),
    [query, search] = useState(''),
    [category, filter] = useState(''),
    [tag, tagged] = useState('');
  const [list, view] = useState(false),
    [modal, open] = useState<Manifest | 'import' | 'guide' | undefined>(
      assetFromHash,
    );
  const [notice, notify] = useState(sessionStorage.getItem('motionlib-notice'));
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    sessionStorage.removeItem('motionlib-notice');
    const key = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !document.querySelector('dialog[open]') &&
        document.activeElement !== input.current
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    const onHash = () => {
      setPanel(panelFromHash());
      focusMedia(mediaId());
      clear();
      add(false);
      select(sectionFromHash());
      open(assetFromHash());
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('keydown', key);
    };
  }, []);
  const source = library.filter((m) => section === 'all' || m.type === section);
  const categories = unique(source.map((m) => describe(m).categoryName));
  const tags = unique(source.flatMap((m) => describe(m).tags));
  const results = source.filter((m) => matches(m, query, category, tag));
  const clear = () => {
    search('');
    filter('');
    tagged('');
  };
  const close = () => {
    if (assetFromHash()) history.replaceState(null, '', sectionHash(section));
    open(undefined);
  };
  return (
    <div className="shell">
      <aside className="side">
        <div className="logo">
          <svg width="36" height="32" viewBox="0 0 36 32" fill="currentColor">
            <path d="M1 26L10 5H17L8 26ZM11 26L20 5H27L18 26ZM21 26L30 5L35 26Z" />
          </svg>
          <div>
            Motionbase<small>动效素材库</small>
          </div>
        </div>
        <nav aria-label="素材库导航">
          <h4>可调用资产</h4>
          {sections.map((k) => (
            <button
              key={k}
              aria-pressed={panel === 'library' && k === section}
              onClick={() => switchView('library', k)}
            >
              <Icon name={k === 'all' ? 'grid' : k} />
              {nav[k]}
              <small>
                {k === 'all'
                  ? library.length
                  : library.filter((m) => m.type === k).length}
              </small>
            </button>
          ))}
          <h4>提示词参考</h4>
          {(Object.keys(promptViews) as (keyof typeof promptViews)[]).map(
            (key) => {
              const [label, count, icon] = promptViews[key];
              return (
                <button
                  key={key}
                  aria-pressed={panel === key}
                  onClick={() => switchView(key)}
                >
                  <Icon name={icon} />
                  {label}
                  <small>{count}</small>
                </button>
              );
            },
          )}
          <h4>本地素材</h4>
          {(Object.keys(mediaViews) as MediaView[]).map((key) => (
            <button
              key={key}
              aria-pressed={panel === key}
              onClick={() => switchView(key)}
            >
              <Icon
                name={
                  key === 'local'
                    ? 'folder'
                    : key === 'images'
                      ? 'background'
                      : 'film'
                }
              />
              {mediaViews[key]}
              <small>
                {media.ready && !media.error
                  ? media.items.filter((m) => inView(m, key)).length
                  : '–'}
              </small>
            </button>
          ))}
        </nav>
        {local ? null : effects ? (
          <section className="quick">
            <h4>快捷搜索</h4>
            <div className="tags">
              {[
                '转场',
                '入场',
                '镜头',
                '排版',
                '故障',
                '像素',
                '光线',
                '模糊',
                '抖动',
              ].map((t) => (
                <button
                  key={t}
                  aria-pressed={query === t}
                  onClick={() => search(query === t ? '' : t)}
                >
                  # {t}
                </button>
              ))}
            </div>
          </section>
        ) : (
          <section className="quick">
            <h4>常用标签</h4>
            <div className="tags">
              {tags
                .filter((t) => !/^[a-z0-9]+$/.test(t))
                .sort(
                  (a, b) =>
                    source.filter((m) => describe(m).tags.includes(b)).length -
                    source.filter((m) => describe(m).tags.includes(a)).length,
                )
                .slice(0, 9)
                .map((t) => (
                  <button
                    key={t}
                    aria-pressed={t === tag}
                    onClick={() => tagged(tag === t ? '' : t)}
                  >
                    # {t}
                  </button>
                ))}
            </div>
          </section>
        )}
        <footer>
          <button onClick={() => open('guide')}>
            <Icon name="book" />
            AI 调用指南
          </button>
          <div>
            <i />
            本地素材库 <code>v0.1</code>
          </div>
        </footer>
      </aside>
      <main>
        <header>
          <div className="search">
            <Icon name="search" size={20} />
            <input
              ref={input}
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder={
                effects
                  ? '搜索效果中英文名、分类或编号'
                  : local
                    ? '搜索本地文件名、格式或标签'
                    : '搜索素材名称、标签或 ID'
              }
              aria-label="搜索素材"
            />
            <kbd>/</kbd>
          </div>
          <button
            className="btn primary"
            onClick={() => (local ? add(true) : open('import'))}
          >
            <Icon name="plus" />
            {local ? '导入本地素材' : '导入素材'}
          </button>
        </header>
        <div className="content">
          {notice && (
            <button className="notice" onClick={() => notify(null)}>
              {notice}
              <Icon name="close" size={14} />
            </button>
          )}
          {local ? (
            <LocalMedia
              key={local}
              store={media}
              view={local}
              query={query}
              clear={clear}
              select={showMedia}
              focus={mediaFocus}
              notify={notify}
              importFile={() => add(true)}
            />
          ) : effects ? (
            <React.Suspense fallback={<p>读取图鉴…</p>}>
              <Gallery
                key={effects}
                scope={effects}
                query={query}
                clear={clear}
              />
            </React.Suspense>
          ) : (
            <>
              <div className="toolbar">
                <h1>
                  {nav[section]} <sup>{results.length}</sup>
                </h1>
                <div className="filters">
                  {[categories, tags].map((values, i) => (
                    <label key={i}>
                      <select
                        aria-label={i ? '标签' : '分类'}
                        value={i ? tag : category}
                        onChange={(e) => (i ? tagged : filter)(e.target.value)}
                      >
                        <option value="">{i ? '全部标签' : '全部分类'}</option>
                        {values.map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                      <Icon name="down" size={14} />
                    </label>
                  ))}
                  <div className="switch">
                    {(['grid', 'list'] as const).map((n, i) => (
                      <button
                        key={n}
                        aria-label={i ? '列表视图' : '网格视图'}
                        aria-pressed={list === !!i}
                        onClick={() => view(!!i)}
                      >
                        <Icon name={n} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className={list ? 'cards list' : 'cards'}>
                {results.map((m) => {
                  const d = describe(m),
                    c = bindings.get(m);
                  return (
                    <article key={m.type + m.id}>
                      <button
                        className="cover"
                        onClick={() => open(m)}
                        aria-label={'大窗预览 · ' + d.name}
                      >
                        <Preview m={m} c={c} />
                        {!list && (
                          <span className="kind">
                            <Icon name={m.type} size={14} />
                            {kindsCN[m.type]}
                          </span>
                        )}
                        <span className="zoom">
                          <Icon name="open" />
                        </span>
                        {m.type === 'template' && (
                          <span className="duration">
                            ▶　{Number((m.durationInFrames / 30).toFixed(2))}s
                          </span>
                        )}
                      </button>
                      <div className="caption">
                        <div className="info">
                          <button onClick={() => open(m)}>{d.name}</button>
                          <div>
                            <code>{m.id}</code>
                            {list && <> · {d.categoryName}</>}
                          </div>
                        </div>
                        <Copy m={m} c={c} />
                      </div>
                      {!list && (
                        <div className="tags">
                          <span>{d.categoryName}</span>
                          {m.type === 'template' && m.formats.length === 2 && (
                            <span>双画幅</span>
                          )}
                          {d.tags.includes('审稿') && <span>审稿</span>}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
              {!results.length && (
                <div className="empty">
                  <Icon name="search" size={28} />
                  {source.length ? (
                    <>
                      <h3>没有找到匹配的素材</h3>
                      <button className="btn" onClick={clear}>
                        清除筛选
                      </button>
                    </>
                  ) : (
                    <>
                      <h3>还没有{nav[section]}</h3>
                      {section === 'template' && (
                        <p>
                          提供参考视频后可制作复刻审稿。确认运动后，再添加同一模板的几何版。
                        </p>
                      )}
                      <button className="btn" onClick={() => open('import')}>
                        导入{nav[section]}
                      </button>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>
      {adding && (
        <MediaImport
          close={() => add(false)}
          add={(item) => {
            media.set([item, ...media.items]);
            add(false);
            switchView('local');
            notify('已导入 ' + item.name);
            showMedia(item.id, 'local');
          }}
        />
      )}
      {modal === 'import' ? (
        <Import
          initial={section === 'all' ? 'template' : section}
          close={close}
        />
      ) : modal === 'guide' ? (
        <Guide close={close} />
      ) : (
        modal && <Detail key={modal.id} m={modal} close={close} />
      )}
    </div>
  );
}
createRoot(document.getElementById('app')!).render(<App />);
