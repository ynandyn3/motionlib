# 动效素材库与调用契约

## 资产、索引和发布

四类清单由 engine/contracts 的 TypeScript 类型和严格 Zod 对象校验。所有资产都有 id、semver version、dependencies.npm 的精确版本、dependencies.assets 的 id@version 引用、params 默认参数、usage 和 changelog。id 使用小写字母、数字与短横线。跨资产引用请使用注册表。资产内部代码可用相对 import 和稳定的 @engine 别名，以保证复制到版本目录后仍可运行。

| 目录 | 内容 |
| --- | --- |
| library/templates/<id>/ | template.json、src/{motion.ts,layout.ts,Template.tsx,schema.ts}、reference/、previews/、versions/<semver>/、CHANGELOG.md、README.md |
| library/styles/<id>/ | style.json、可选 src/decorations.tsx、previews/、versions/、README.md |
| library/fonts/<id>/ | font.json、files/、LICENSE、versions/、README.md |
| library/backgrounds/<id>/ | background.json、src/Background.tsx 或 media/、previews/、versions/、README.md |
| projects/<job-id>/ | job.json、可选 audio/ 和渲染结果 out/ |

registry 扫描清单和版本目录，生成机器可读的 registry.json，以及浏览器、Remotion 和 CLI 共用的 generated/registry.ts。当前资产使用 type:id 键，发布快照使用 type:id@version 键。模板和背景通过静态 import 编译。正式注册表没有测试入口。仅当 CLI 显式启用 --fixture 时才加载测试注册表与专用 Remotion 入口。

publish 将清单、src、files、media、许可、说明和变更记录复制到临时目录，核对 SHA-256 内容摘要后重命名到 versions/<version>/。同版本、同内容可重复发布。同版本的不同内容会报错。registry 会重新核验版本目录里的 contentHash。预览和参考视频不参与运行快照。config 与 render 使用已经发布的版本；渲染专用 PinnedCall 组合可解析历史源码。复现还依赖引擎代码、锁文件、浏览器版本和输入媒体。阶段 A 不归档每个任务所用的整套运行环境。

## 模板与风格的绑定

motion.ts 导出 timeline 和 motion，其中含阶段半开帧区间 [start,end)、贝塞尔曲线、spring、stagger、camera 关键帧、transition（in、out、next 和 frames）、motionBlur（shutterAngle、samples）。该文件独立于画幅与风格。模板负责实施自己的镜头、交错、回弹、入出场及运动模糊。layout.ts 导出 layout，分别定义 landscape 1920×1080 与 portrait 1080×1920 的盒子和取景。切换画幅保留时间轴。

schema.ts 导出 schema 和 capacity。schema 校验并填入默认值，capacity 与清单保持一致，按画幅和文本槽位声明容量。Template.tsx 默认导出组件，接收 {params,format}。文字、数字、图片与图形统一使用 Element，其 role 为 title、subtitle、body、number、icon、image、shape 或 accent。模板提供 box、内容、字号、透明度、变换等布局与运动信息。外观来自 useStyle().tokens。两个 variant 复用同一 Template 和 motion。geometric 模式把内容替换成中性块、条或圆，并隐藏装饰。

| StyleTokens 槽位 | 绑定方式 |
| --- | --- |
| palette | background、surface、primary、secondary、accent、text、textMuted、series[]，使用六位十六进制 sRGB |
| typography | display、heading、body、numeric 分别提供固定版本 fontId、weight、letterSpacing、lineHeight、textTransform |
| material | fill 支持 solid、linearGradient、radialGradient、glass，另提供 stroke、radius、shadow、glow、grain、blur |
| decorations | 清单使用锚点到导出名的映射，src/decorations.tsx 导出 decorations 组件表。模板在已声明的位置放置 Anchor。组件通过 useTemplateClock() 读取 phase 和 progress |
| background | 默认背景的 id@version。调用配置可覆盖。组件背景收到清单的 params，solid 读取 palette.background，drift-grid 接受 spacing 与 speed |

Remotion CLI、程序化 bundler 和 Vite 的 publicDir 均为 library/。FontSheet 通过 staticFile 绑定当前快照的字体文件，使用本地 CSS 字体及按需分片，渲染等待字体就绪。字体来源和许可证随快照保存。媒体背景通过 Img 或 OffthreadVideo 读取同一快照下的 media 文件。网页可直接 import generated/registry.ts 和 checkCompat，页面和 CLI 使用同一注册表与分类检索逻辑。

## 兼容性与校验

template.json 的 styleRequirements 声明必需 slots、typography 角色、可选 decorationAnchors、minContrast 和 cjk。formats 与 capacity 描述画幅和容量。style.json 的 provides 声明 slots、角色、锚点和 latin/cjk 覆盖，tags 描述适用场景。每个发布的风格固定所用字体与背景版本。engine/runtime/compat.ts 支持 CLI 与浏览器调用。

- 判为 incompatible 的情况包括不支持的画幅、缺必需槽位或字体角色、字重无对应文件、CJK 声明缺失、文本槽内的字符不在该字重 cmap 中、palette.text 相对 palette.background 的对比度不足。字体字符表从本地文件生成。多角色模板按所有声明的必需角色检验文本槽，属于保守判定。
- 缺可选装饰返回 partial；该锚点渲染为空。文本超过容量仅产生 warning。容量按 Unicode 码点计数，最终排版效果还取决于字号和实际字宽。
- validate 校验清单、依赖、默认参数、时间轴与布局导出、实际锚点组件、字体文件及几何模式兼容性。AST 检查常见硬编码外观与风格时序写法。复杂表达式、样式表或间接导入仍需人工审查。

## 调用配置和口播任务

CallConfig 的 template、style、background 均为 id@version。fps 是正整数，durationInFrames 为 null 时采用模板原始时长，显式设置时仅改变输出帧数。geometric 专用于几何模式。正式 styled 调用需先发布外观风格。

```json
{"template":"test-slide@1.0.0","variant":"geometric","style":"geometric@1.0.0","background":"solid@1.0.0","format":"portrait","fps":30,"durationInFrames":null,"params":{"text":"运动测试"}}
```

以下 JobSpec 使用隔离 fixture 的标识，仅可配合 --fixture 验证。正式任务替换成已发布模板。audio 可省略，填写时使用相对于 job.json 的工程内音频路径。start、end 以秒为单位，乘 fps 四舍五入为半开帧区间。允许留白；空段和重叠段被拒绝。每个 Sequence 从局部第 0 帧运行所选模板，贯穿使用 Job 指定的风格。text 绑定到名为 text 的参数，params 可覆盖该值。transition 支持 cut 与 fade，fade 是按模板 transition.frames 淡入当前段。

```json
{"format":"portrait","fps":30,"style":"geometric@1.0.0","segments":[{"start":0,"end":2,"text":"运动测试","template":"test-slide@1.0.0","params":{},"transition":"cut"}]}
```

## CLI

所有命令接受 --json。命令失败时 stderr 输出错误 JSON 并以非零退出；compat 成功计算时，调用方读取 ok、level、issues。输入文件路径从项目根目录解析。日常选择链为 search → show → compat → config → job → render。

```sh
./bin/motionlib registry
./bin/motionlib list --type font --json
./bin/motionlib search 运动 --type template --category intro --tag 开场
./bin/motionlib show background solid@1.0.0
./bin/motionlib validate --all
./bin/motionlib validate template test-slide --fixture
./bin/motionlib import template <项目内资产目录>
./bin/motionlib import background <项目内媒体文件> --id <资产名>
./bin/motionlib import font <项目内字体文件> --id <资产名> --weight 400 --scripts latin,cjk --license <许可文件> --source <来源URL>
./bin/motionlib publish <type> <id>
./bin/motionlib delete <type> <id> --yes
./bin/motionlib compat --config engine/tests/fixtures/portrait.json --fixture
./bin/motionlib config --template test-slide --format portrait --variant geometric --fixture --json
./bin/motionlib render engine/tests/fixtures/portrait.json --fixture
./bin/motionlib still engine/tests/fixtures/portrait.json --fixture --frame 29
./bin/motionlib render projects/<job-id>/job.json
./bin/motionlib preview template <已发布模板id>
./bin/motionlib preview background solid --config <调用配置>
```

config 支持 --style、--background、--fps、--duration 和 --params（JSON 对象）。render/still 支持 --output。单个调用默认写 out/，任务写 job.json 同级的 out/。preview 会生成 MP4 和 PNG。风格、字体和背景预览须提供承载它们的模板配置。删除命令要求 --yes 并检查资产依赖，调用方需另行核对外部任务中保存的引用。

## 验收

运行 ./scripts/acceptance.sh 安装锁定版本、执行类型检查与双注册表校验、生成两条 60 帧 H.264 MP4、用 ffprobe 断言横竖尺寸和 2 秒时长，并输出第 29 帧竖屏 PNG。兼容性与口播参数回归测试使用 node --import tsx --test engine/tests/contracts.test.ts。Vite 验证使用 ./bin/pnpm run build:web。测试模板不进入正式目录。

## 浏览和管理

在项目根目录运行 `./bin/pnpm run web --port 5176`，按终端提示访问本机地址。静态构建只适合浏览，导入和删除需要本机服务。操作后页面会重新载入。通过 CLI 更新后手动刷新。若使用多个窗口，请避免同时写入同一资产。

- 四库在清单中支持 name、category 和 tags。旧资产未填写的字段由 engine/registry/catalog.ts 补充，不改发布快照。可按中文分类名、英文分类 ID、标签和多个关键字查找。
- 模板大窗和渲染共用 Scene、resolve 和固定快照。复制完整调用配置后将 JSON 保存到项目目录，运行 `./bin/motionlib compat --config call.json`，再运行 `./bin/motionlib render call.json`。字体由风格中各角色的 fontId 和字重绑定。素材未能匹配到模板时可复制独立资产引用，保存成 asset.json，用 `./bin/motionlib show --config asset.json` 读取清单，不能把单独的引用交给 render。
- 模板审稿时仅开放 styled。previewStyle 指定默认风格的固定版本。用户确认运动后沿用原有运动代码和模板 ID，升级版本，加入 geometric，再检查两种变体的横竖屏。没有合适模板时保留缺口，不使用测试模板替代。
- 导入本地可信目录时，应包含对应清单和运行所需的全部文件。先导入并发布依赖，再导入上层资产。导入会执行源代码。网页单次最多 128 MB、3000 个文件，单个字体需附许可证、来源、语言与字重。网页自动校验并发布，CLI 用 `import ... --publish` 可执行同一流程。文件类型和清单校验无法保证媒体可解码，请查看实际预览。
- 删除按资产 ID 移走全部版本，检查注册表引用和 projects/ 内 JSON。回收目录为 recycle/，恢复时按原类型导入对应目录。外部工程的引用无法自动发现。
- 测试命令 `./bin/pnpm exec node --import tsx --test engine/tests/*.test.ts` 包含隔离的导入、发布、查找、依赖保护与回收测试。

本机的捆绑 headless shell 在 ICU 初始化阶段崩溃。scripts/env.sh 会在本机 Chrome 已安装时将其传给 CLI 渲染器，也可用 MOTIONLIB_BROWSER_EXECUTABLE 指定其他可用版本。

## 外部动效图鉴

图鉴入口为 [本机 Motionbase](http://127.0.0.1:5176/#effects)。[数据说明与 CLI 示例](../library/effects/README.md)列出版本、来源、复核和检索方法。独立的 effects 命令与网页共用查询函数。registry 仍只注册四种正式资产，图鉴中的参考代码由本地网页按需载入。
