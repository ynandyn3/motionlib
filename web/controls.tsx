import { useState, useEffect, useRef, type ReactNode } from 'react';
import { kindsCN, pin } from '../engine/registry/catalog';
import type { Kind, Manifest } from '../engine/contracts';
import { title } from './bindings';

const icons = {
  play: 'M6 4L20 12L6 20Z',
  folder: 'M3 5h7l2 3h9v12H3Z',
  film: 'M3 5h13v14H3z M16 10l5-3v10l-5-3z',
  template: 'M4 4h16v16H4z M4 9h16 M9 4v5 M15 4v5 M10 12l5 2.5-5 2.5z',
  style:
    'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.5-3.5 2 2 0 0 1 1.5-3.4h2C23 14 22 3 12 3Z M7 12h.2 M10 8h.2 M15 8h.2 M17.5 11h.2',
  font: 'M2 6V4h13v2 M8.5 4v16 M5 20h7 M13 12v-2h9v2 M17.5 10v10 M15 20h5',
  background: 'M3 4h18v16H3z M3 17l5-5 4 4 4-5 5 6 M8 8h.2',
  grid: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  list: 'M4 6h2m4 0h10 M4 12h2m4 0h10 M4 18h2m4 0h10',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
  plus: 'M5 12h14 M12 5v14',
  close: 'M5 5l14 14 M5 19L19 5',
  copy: 'M9 9h11v12H9z M15 6V3H4v12h2',
  trash: 'M3 6h18 M6 6l1 15h10l1-15 M9 6V3h6v3 M10 10v7 M14 10v7',
  open: 'M4 10V4h6 M14 4h6v6 M20 14v6h-6 M10 20H4v-6',
  book: 'M12 6C8 3 4 4 2 5v14q5-2 10 1 5-3 10-1V5c-2-1-6-2-10 1v14',
  check: 'M4 12l5 5L20 6',
  down: 'M6 9l6 6 6-6',
  stack: 'M2 8l10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5',
  filter: 'M4 7h5m4 0h7 M4 17h9m4 0h3 M9 5h4v4H9z M13 15h4v4h-4z',
};
export function Icon({
  name,
  size = 18,
}: {
  name: keyof typeof icons;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={icons[name]} />
    </svg>
  );
}
export function Dialog({
  children,
  close,
  wide = false,
}: {
  children: ReactNode;
  close: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      className={wide ? 'wide' : ''}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="surface">
        <button className="icon x" aria-label="关闭" onClick={close}>
          <Icon name="close" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
async function update(action: string, form: FormData) {
  const response = await fetch('/api/assets/' + action, {
    method: 'POST',
    body: form,
    headers: { 'X-Motionlib': 'local' },
  });
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw Error('请从 ./bin/pnpm run web 启动本地管理服务');
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  const message = result.deleted
    ? '已移至 ' + result.recovery
    : '已导入并发布 ' + result.imported;
  sessionStorage.setItem('motionlib-notice', message);
  location.reload();
}
export function Delete({ m }: { m: Manifest }) {
  const [ask, set] = useState(false),
    [error, fail] = useState('');
  if (!ask)
    return (
      <button className="del" onClick={() => set(true)}>
        <Icon name="trash" size={15} />
        删除素材
      </button>
    );
  return (
    <div className="confirm">
      <p>将「{title(m)}」和全部版本移至项目回收目录？</p>
      {error && <p className="error">{error}</p>}
      <button
        className="btn"
        onClick={() => {
          set(false);
          fail('');
        }}
      >
        取消
      </button>{' '}
      <button
        className="btn danger"
        onClick={() => {
          const form = new FormData();
          form.set('type', m.type);
          form.set('ref', pin(m));
          update('delete', form).catch((e) => fail(e.message));
        }}
      >
        确认删除
      </button>
    </div>
  );
}
export function Import({
  initial,
  close,
}: {
  initial: Kind;
  close: () => void;
}) {
  const [type, setType] = useState(initial),
    [mode, choose] = useState('file'),
    [error, fail] = useState(''),
    [busy, setBusy] = useState(false);
  const folder = !['font', 'background'].includes(type) || mode === 'folder';
  return (
    <Dialog close={() => !busy && close()}>
      <h2>导入素材</h2>
      <form
        className="import"
        onSubmit={async (e) => {
          e.preventDefault();
          fail('');
          setBusy(true);
          try {
            const data = new FormData(e.currentTarget);
            data.set('mode', folder ? 'folder' : 'file');
            if (folder) {
              const files = data.getAll('file') as File[];
              data.delete('file');
              for (const f of files) {
                const path = f.webkitRelativePath.split('/').slice(1);
                if (!path.length || path.some((n) => n.startsWith('.')))
                  continue;
                data.append('path', path.join('/'));
                data.append('file', f);
              }
            }
            await update('import', data);
          } catch (e) {
            fail((e as Error).message);
            setBusy(false);
          }
        }}
      >
        <label>
          素材库
          <select
            value={type}
            name="type"
            onChange={(e) => {
              setType(e.target.value as Kind);
              fail('');
            }}
          >
            {Object.entries(kindsCN).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        {(type === 'background' || type === 'font') && (
          <label>
            导入方式
            <select value={mode} onChange={(e) => choose(e.target.value)}>
              <option value="file">单个文件</option>
              <option value="folder">完整资产目录</option>
            </select>
          </label>
        )}
        {folder ? (
          <div key={type + '-folder'}>
            <p>
              选择包含 {type}
              .json、说明和依赖文件的目录。导入会运行其中的本地代码并发布快照。
            </p>
            <input
              type="file"
              name="file"
              multiple
              required
              {...{ webkitdirectory: '' }}
            />
            <label className="trust">
              <input type="checkbox" name="reviewed" value="yes" required />
              我已审阅并信任这份源码
            </label>
          </div>
        ) : (
          <div className="fields" key={type}>
            <label>
              素材文件
              <input
                type="file"
                name="file"
                required
                accept={
                  type === 'font'
                    ? '.ttf,.otf,.woff,.woff2'
                    : '.jpg,.jpeg,.png,.webp,.mp4,.mov,.webm'
                }
              />
            </label>
            <label>
              英文 ID
              <input
                name="id"
                pattern="[a-z][a-z0-9]*(\-[a-z0-9]+)*"
                required
                placeholder="如 soft-light"
              />
            </label>
            <label>
              显示名称
              <input name="name" placeholder="默认使用 ID" />
            </label>
            <label>
              分类 ID
              <input name="category" placeholder="如 light" />
            </label>
            <label>
              标签
              <input name="tags" placeholder="用逗号分隔" />
            </label>
            {type === 'font' && (
              <>
                <label>
                  字重
                  <input
                    name="weight"
                    type="number"
                    defaultValue={400}
                    min={1}
                    max={1000}
                    required
                  />
                </label>
                <label>
                  语言
                  <select name="scripts">
                    <option value="latin,cjk">中文与拉丁文</option>
                    <option value="latin">拉丁文</option>
                    <option value="cjk">中文</option>
                  </select>
                </label>
                <label>
                  字体来源
                  <input
                    name="source"
                    type="url"
                    required
                    placeholder="https://…"
                  />
                </label>
                <label>
                  许可文件
                  <input type="file" name="license" required />
                </label>
              </>
            )}
          </div>
        )}
        <small>单次上限 128 MB，同名 ID 不会被覆盖。</small>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="btn primary" disabled={busy}>
          {busy ? '正在校验…' : '导入并发布'}
        </button>
      </form>
    </Dialog>
  );
}
