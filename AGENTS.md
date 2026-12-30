# 动效素材库

本项目供 AI 按口播、风格和画幅选择并调用可运行的 Remotion 资产。用户提供参考视频后再制作第一个正式模板。处理需求时先检查前提、信息缺口与推断，涉及数字、人物和结论应核实依据，并指出会影响交付的成本或变量。

## 本机工具

从项目根目录执行 `./bin/motionlib`、`./bin/pnpm`。两者加载 Bash 的 `scripts/env.sh`，切换到项目目录，并将 pnpm store、缓存和 TMPDIR 放入项目。`./bin/pnpm run motionlib list --json` 可通过包脚本调用。

- Node 位于 `~/.local/share/pnpm/bin/node`。
- pnpm 入口位于 `~/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.cjs`。
- FFmpeg 和 ffprobe 位于 `/Applications/ChatCut.app/Contents/Frameworks/Electron Framework.framework/Helpers/`。可在 Bash 中 `source scripts/env.sh` 后调用 `"$FFPROBE"`。
- 首次安装用 `./bin/pnpm install --frozen-lockfile`，首次获取浏览器用 `./bin/pnpm exec remotion browser ensure`。
- 验收入口为 `./scripts/acceptance.sh`。视频渲染需要 macOS 允许 Chromium 注册 Mach 服务，并允许 Remotion 使用本地回环端口。

## 资产和调用流程

1. 在 `library/{templates,styles,fonts,backgrounds}/<id>/` 保存源码、清单、说明及发布版本。参考片段放入模板的 `reference/`，预览放入 `previews/`。测试模板仅放在 `engine/tests/fixtures/`。
2. 模板的 motion.ts 描述时序与曲线，layout.ts 描述两个画幅的空间布局。内容统一走 Element。禁止在模板中硬编码颜色、字体名、材质、阴影。风格通过 StyleTokens 提供外观，禁止修改时间、曲线、位置。装饰只读取模板时钟。核心契约在 docs/ARCHITECTURE.md。
3. 修改后跑 registry、validate 和类型检查。发布前更新 semver、依赖和 changelog。publish 将当前源码与资源固定为快照。不要手改 generated/registry.ts、registry.json 或 versions 下已发布的文件。
4. 先 list/search 选模板，再 compat 验证风格、字体和文本容量，config 输出固定版本的调用参数。将每段实际选用的模板和参数写入 projects/<job-id>/job.json，最后 render 生成视频。
5. 保留每个调用的 JSON 配置、音频和项目锁文件。新增 npm 包须记录精确版本。导入目录会作为本地源码执行，应先审阅来源。

## 用户反馈记录

- 用户要求这是供 AI 调用的素材库而非视频剪辑器；口播调用必须实际复用模板源码，不能只参考配色重写成 PPT；风格和模板必须分离并明确绑定与兼容范围；每项资产保存可运行源码、版本、依赖、参数、使用说明。
- 收到参考视频时先确认标记时间点的画面，优先做一个代表性镜头的 Remotion 复刻并给出可播放审稿。用户确认后，使用同一份运动源码生成去风格几何版。两版共用模板 ID，各自适配横竖屏。
- 首个模板要跑通复刻、入库、兼容检查和换风格调用，再扩展四库的分类、标签、搜索、导入、删除、大窗预览和复制调用配置。
- 本次 Antigravity 参考片按原片时间处理。0–31 秒看运动，48–60 秒看运动和配色，1:39 和 2:05 分别看局部配色。

## 2026-12-14 反馈与现状

- 用户对「章节键帽」审稿的反馈为“删掉，后面重新做”。已从正式库和项目中移除该模板、版本、样片及调用配置。不得以旧稿作为已确认模板、自动恢复或据此生成几何版。之后按用户新要求重新复刻，先交可播放审稿再等确认。
- 模板专管布局、镜头、速度曲线、回弹、交错、转场、运动模糊，风格专管配色、字体、材质、装饰外观。用户确认后才在同一 ID 的新版本开放 geometric，沿用同一 motion.ts，复刻和几何各验收横竖屏。口播先核实素材与段长是否适配，没有合适模板要说明缺口，禁止用测试模板代替。
- 本地网页用 ./bin/pnpm run web --port 5176 启动。管理操作走本机服务。列表和搜索与 CLI 共用分类标签。删除移至 recycle/，不纳入注册表。当前正式动效模板库为空，独立风格、字体和背景保留。

## 动效图鉴

- 用户要求把 VFX Atlas 和 Motion Prompt 同步进本地网站，每项可直接看动画并复制对应 Prompt。入口为 /#effects。用 ./bin/motionlib effects 关键词 --json 检索，effects show <id> --json 读取原版提示词和实现位置。保留原始来源、版本和许可。
- 图鉴条目与正式 Remotion 资产分开。Motion Prompt 调用原版示例，Atlas 的本地动画只说明视觉特征。不得把示例直接当成已确认模板。详见 library/effects/README.md。
- 用户要求把 Motion Face 相关公开项目接入本地网站，每项能看动画、复制对应 Prompt。Motion Face 禁止自动抓取，当前按关联的 Vibe Motion 仓库 README 收录 18 个演示，另为动画原则制作 1 个示意。入口为 /#effects/vibe。中文 Prompt 为本地编写，不可标为站方原文，不可称为全站镜像。
- 用户询问动效图鉴与动效模板的区别。图鉴供选效果、追溯实现与复制 Prompt。正式模板须通过审稿和横竖屏验证，能够按固定版本复用运动源码、绑定兼容的风格并渲染。禁止把参考视频当作可参数化模板。

## Antigravity 四图白模反馈

- 用户指定把人物环绕按口播局部放大、图标大字放大、四卡依次显示、粉色小标签作为可换风格白模存进模板库。模板为 speaker-orbit、title-punch、compare-cards、pointer-label，均以 0.1.0-review.1 供审稿，入口 /#templates。此前“模板库为空”描述为历史状态。未恢复已删除的章节键帽。
- 默认白模绑定 white-model@1.0.0，保留可读占位内容，玫粉批注是可选风格。审稿版使用 styled。按原流程，用户明确确认后再开放纯几何 geometric。不要将审稿版当作已确认模板自动选用。
- 播放页抽样可见四卡依口播按 1、3、4、2 累积点亮。局部放大依靠段内秒数 cues，新口播先获取时间点，不能假定输入文案会自动对齐声音。原片与参数说明在 projects/antigravity-white/README.md。
- 用户要求单独保存「点击跟随小标签」中“插件与技能”的玫粉配色。沿用玫粉批注 annotation-rose@0.1.1，标签文字 #EB539C、描边 #ED61A7，配套背景 studio-falloff@0.1.0。可搜“粉色小标签”，保留白模默认值。

## Motion Face 白模模板

- 用户要求将两条指定录制以白模存入动效模板库，便于后续自行换风格。鱼眼畸变 · 短信高亮（fisheye-message）和画中画旋落交接（pip-spiral）均为 0.1.0-review.1。以播放器抽帧为参考独立实现，来源和时序说明见各模板 reference/source.json。没有解锁原站仓库。
- 默认 white-model@1.0.0。两版画幅都保留素材参数、运动源码、风格绑定和本库编写的 Prompt。示例在 projects/motionface-white/，网站在动效模板搜索 Motion Face。复刻节奏仍待审，未启用 geometric。

## 提示词参考与本地素材

- 用户要求参考侧栏分区和卡片样式，保留独立「可调用资产」，新增「提示词参考」和「本地素材」。动画效果 Prompt 收纳 Motion Prompt 与 Vibe Motion，视觉技法 Prompt 收纳 VFX Atlas。原图鉴入口和检索仍保留。
- 用户提供的第二张图按原文件保存为「手机订单列表」，保留打码。图片与视频归入 library/local/<内容摘要>/，元数据为 item.json，复制的 local/.../original.ext 路径供模板媒体参数使用。本地素材不计入正式四库，禁止打包进公开网站。删除移至 recycle/local/。

## 0成本 净赚 · 白粉黑边

- 用户要求只收录封面「0成本 净赚」这一行的字体和颜色。字体库 profit-display@1.0.0 是按图重绘的五字子集，成字下方有补绘，原字体名称未确认。其他字由风格绑定思源黑体 CN Heavy 补齐。
- 风格库 profit-sticker@1.0.0 在标题首个空格处分色，白字 #FEFEFE、粉字 #FD9BB9、黑边 #000000。用 title-punch 预览，横竖屏调用见 projects/profit-sticker。继续保留原模板的白模默认值和审稿状态。

## AI副业 · 白字黑影

- 用户要求另存第二张封面的字体。side-hustle-display@1.0.0 依照上下两行重绘 14 个字符及空格，原字体名称未确认，成字下部按走势补画。配套 white-block-shadow@1.0.0 采用全白字面、黑色外描边和右下硬投影。其他字符由思源黑体 CN Heavy 补齐。
- 保留上次白粉版及其发布快照。新风格在标题预览中可切换上下行或输入其他文案，沿用 title-punch 审稿版的运动。横竖屏配置存于 projects/white-block-shadow。
