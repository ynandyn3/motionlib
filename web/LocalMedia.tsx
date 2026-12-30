import { useState, useEffect } from 'react';
import { Dialog, Icon } from './controls';
import type { LocalItem } from './local-store';

export const isVideo = (m: LocalItem) => ['mp4', 'mov', 'webm'].includes(m.ext);
export const mediaPath = (m: LocalItem) =>
  'local/' + m.id + '/original.' + m.ext;
export const mediaViews = {
  local: '全部本地素材',
  images: '图片',
  videos: '视频',
};
export type MediaView = keyof typeof mediaViews;
export const inView = (item: LocalItem, v: MediaView) =>
  v === 'local' || (v === 'videos') === isVideo(item);
const info = (m: LocalItem) =>
  m.ext.toUpperCase() +
  ' · ' +
  (m.bytes < 1048576
    ? Math.ceil(m.bytes / 1024) + ' KB'
    : (m.bytes / 1048576).toFixed(1) + ' MB');
async function request(action: string, body = new FormData()) {
  const response = await fetch('/api/assets/local/' + action, {
    method: 'POST',
    headers: { 'X-Motionlib': 'local' },
    body,
  });
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw Error('本地素材需要在本机素材库服务中打开。');
  const data = await response.json();
  if (!response.ok) throw Error(data.error || '操作失败');
  return data;
}
export function useMedia() {
  const [items, set] = useState<LocalItem[]>([]),
    [error, fail] = useState(''),
    [ready, done] = useState(false);
  useEffect(() => {
    let active = true;
    request('list')
      .then((list) => {
        if (active) set(list);
      })
      .catch((e) => {
        if (active) fail(e.message);
      })
      .finally(() => {
        if (active) done(true);
      });
    return () => {
      active = false;
    };
  }, []);
  return { items, set, error, ready };
}
function CopyPath({
  item,
  compact = false,
}: {
  item: LocalItem;
  compact?: boolean;
}) {
  const [state, set] = useState('');
  return (
    <button
      className={compact ? 'icon' : 'btn primary'}
      title="复制素材路径"
      aria-label={'复制素材路径 · ' + item.name}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(mediaPath(item));
          set('已复制');
        } catch {
          window.prompt('复制模板素材路径', mediaPath(item));
        }
        setTimeout(() => set(''), 1500);
      }}
    >
      <Icon name={state ? 'check' : 'copy'} />
      {compact
        ? state && <span className="feedback">{state}</span>
        : state || '复制素材路径'}
    </button>
  );
}
export function MediaImport({
  close,
  add,
}: {
  close: () => void;
  add: (m: LocalItem) => void;
}) {
  const [busy, set] = useState(false),
    [error, fail] = useState('');
  return (
    <Dialog close={close}>
      <form
        className="import"
        onSubmit={async (e) => {
          e.preventDefault();
          set(true);
          fail('');
          try {
            add(await request('import', new FormData(e.currentTarget)));
          } catch (err) {
            fail((err as Error).message);
            set(false);
          }
        }}
      >
        <h2>导入本地素材</h2>
        <p>原文件复制到本机项目，网页打包时自动排除。</p>
        <label>
          图片或视频
          <input
            required
            type="file"
            name="file"
            accept=".png,.jpg,.jpeg,.webp,.mp4,.mov,.webm"
          />
        </label>
        <small>PNG、JPEG、WebP、MP4、MOV、WebM，单次请求上限 128 MB</small>
        <label>
          素材名称
          <input name="name" maxLength={160} placeholder="默认使用文件名" />
        </label>
        <label>
          标签
          <input name="tags" placeholder="用逗号或空格分隔" />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button disabled={busy} className="btn primary">
          {busy ? '正在导入…' : '保存到本地素材'}
        </button>
      </form>
    </Dialog>
  );
}
function MediaDetail({
  m,
  close,
  remove,
}: {
  m: LocalItem;
  close: () => void;
  remove: (recovery: string) => void;
}) {
  const [confirm, ask] = useState(false),
    [error, fail] = useState(''),
    [dimensions, size] = useState(''),
    [zoom, toggle] = useState(false);
  const src = '/' + mediaPath(m);
  return (
    <Dialog close={close} wide>
      <div className="detail">
        <section className="screen">
          <div className="bar">
            <span>本地素材　/　{isVideo(m) ? '视频' : '图片'}</span>
            <span>{dimensions}</span>
          </div>
          <div className={'media-view' + (zoom ? ' actual' : '')}>
            {isVideo(m) ? (
              <video
                controls
                src={src}
                onLoadedMetadata={(e) =>
                  size(
                    e.currentTarget.videoWidth +
                      ' × ' +
                      e.currentTarget.videoHeight,
                  )
                }
                onError={() => fail('当前浏览器无法播放，请下载原文件查看。')}
              />
            ) : (
              <img
                src={src}
                alt={m.name}
                onLoad={(e) =>
                  size(
                    e.currentTarget.naturalWidth +
                      ' × ' +
                      e.currentTarget.naturalHeight,
                  )
                }
                onClick={() => toggle(!zoom)}
                onError={() => fail('无法读取原图')}
              />
            )}
          </div>
          <div className="bar">
            <span>{info(m)}</span>
            {!isVideo(m) && (
              <button onClick={() => toggle(!zoom)}>
                {zoom ? '适应窗口' : '查看原尺寸'}
              </button>
            )}
          </div>
        </section>
        <aside className="inspector">
          <h2>{m.name}</h2>
          <p>{new Date(m.added).toLocaleDateString('zh-CN')} 导入 · 仅本机</p>
          <div className="tags">
            {m.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <strong>模板素材路径</strong>
          <pre>{mediaPath(m)}</pre>
          <p>
            将路径填入模板的素材参数，例如鱼眼畸变的 source 或画中画的 screen。
          </p>
          <CopyPath item={m} />
          <a
            className="btn original"
            href={src}
            download={m.name + '.' + m.ext}
          >
            下载原文件
          </a>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {!confirm ? (
            <button className="del" onClick={() => ask(true)}>
              <Icon name="trash" />
              删除素材
            </button>
          ) : (
            <div className="confirm">
              <p>将此素材移至项目回收目录？</p>
              <button className="btn" onClick={() => ask(false)}>
                取消
              </button>{' '}
              <button
                className="btn danger"
                onClick={async () => {
                  const form = new FormData();
                  form.set('id', m.id);
                  try {
                    remove((await request('delete', form)).recovery);
                  } catch (e) {
                    fail((e as Error).message);
                  }
                }}
              >
                确认移除
              </button>
            </div>
          )}
        </aside>
      </div>
    </Dialog>
  );
}
export function LocalMedia({
  store,
  view,
  query,
  clear,
  select,
  focus,
  notify,
  importFile,
}: {
  store: ReturnType<typeof useMedia>;
  view: MediaView;
  query: string;
  clear: () => void;
  select: (id: string) => void;
  focus: string;
  notify: (s: string) => void;
  importFile: () => void;
}) {
  const [tag, filter] = useState('');
  const list = store.items.filter((m) => inView(m, view));
  const tags = [...new Set(list.flatMap((m) => m.tags))];
  const matches = list.filter(
    (m) =>
      (!tag || m.tags.includes(tag)) &&
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((q) =>
          [m.name, m.id, m.ext, ...m.tags, isVideo(m) ? '视频' : '图片']
            .join(' ')
            .toLowerCase()
            .includes(q),
        ),
  );
  const active = store.items.find((m) => m.id === focus);
  if (!store.ready) return <p>正在读取本地素材…</p>;
  if (store.error) return <p role="alert">{store.error}</p>;
  return (
    <>
      <div className="toolbar">
        <h1>
          {view === 'local' ? '本地素材' : mediaViews[view]}{' '}
          <sup>{matches.length}</sup>
        </h1>
        <div className="filters">
          <label>
            <select
              aria-label="素材标签"
              value={tag}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">全部标签</option>
              {tags.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <Icon name="down" size={14} />
          </label>
        </div>
      </div>
      <div className="cards local-cards">
        {matches.map((m) => (
          <article key={m.id}>
            <button
              className="cover"
              onClick={() => select(m.id)}
              aria-label={'大窗预览 · ' + m.name}
            >
              {isVideo(m) ? (
                <video muted preload="metadata" src={'/' + mediaPath(m)} />
              ) : (
                <img loading="lazy" src={'/' + mediaPath(m)} alt={m.name} />
              )}
              <span className="kind">
                <Icon name={isVideo(m) ? 'film' : 'background'} size={14} />
                {isVideo(m) ? '视频' : '图片'}
              </span>
              <span className="zoom">
                <Icon name="open" />
              </span>
            </button>
            <div className="caption">
              <div className="info">
                <button onClick={() => select(m.id)}>{m.name}</button>
                <div>{info(m)}</div>
              </div>
              <CopyPath compact item={m} />
            </div>
            <div className="tags">
              {m.tags.map((t) => (
                <button
                  key={t}
                  aria-pressed={tag === t}
                  onClick={() => filter(tag === t ? '' : t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
      {!matches.length && (
        <div className="empty">
          <Icon name="folder" size={32} />
          <h3>
            {list.length
              ? '没有匹配的素材'
              : '尚未导入' + (view === 'local' ? '素材' : mediaViews[view])}
          </h3>
          {list.length ? (
            <button
              className="btn"
              onClick={() => {
                filter('');
                clear();
              }}
            >
              清除筛选
            </button>
          ) : (
            <button className="btn" onClick={importFile}>
              导入本地素材
            </button>
          )}
        </div>
      )}
      {active && (
        <MediaDetail
          key={active.id}
          m={active}
          close={() => select('')}
          remove={(where) => {
            store.set(store.items.filter((m) => m.id !== active.id));
            select('');
            filter('');
            notify('已移至 ' + where);
          }}
        />
      )}
    </>
  );
}
