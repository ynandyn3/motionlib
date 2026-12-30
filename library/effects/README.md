# 动效图鉴 · 1.1.0

在项目根目录执行 `./bin/pnpm run web --port 5176`，访问 [动效图鉴](http://127.0.0.1:5176/#effects)。每页 24 条，只播放可见动画，系统开启减少动态效果时可手动点播放。点击大窗可以暂停、拖动、切换效果和复制 Prompt。链接格式为 `/#effects/mp-002` 或 `/#effects/atlas-datamoshing`。

## 数据与实现

- [Motion Prompt](https://github.com/showheyohtaki/motion-prompt) 的 11 个官方包共 264 项。原作者 Shohei Ohtaki，附 MIT 许可和第三方声明。简中、英文示例取自 ask，英文动画参数取自 spec。复制示例中的对象可能与演示中的对象不同。按 pack 和从零开始的 index 调用原版 cells。画风包所需 WebP 保存在 motion-prompt/artstyle/img。未收录独立的第三方社交帖子。
- [VFX Atlas](https://atlas.letz.ai/agents) 公开 API 的 321 个历史效果和 183 个数字技术条目。原版 LetzAI 英文提示词按 canonicalSlug 配对，中文检索名与动态示意为本项目补充。原站图片、课程与文章通过来源链接查看，未打包。原版提示词有些用于静态图像，不保证生成视频。Atlas 的内容不适用上面仓库的 MIT 许可。
- catalog.json 中每条保存 ID、分组、分类、标签、出处、Prompt 和预览参数。manifest.json 记录版本、来源、文件摘要。程序化预览使用浏览器 Canvas 2D，入口为 web/effects/paint.ts。Atlas 在 web/effects/atlas.ts 中按 recipe 和 ID 绘制视觉原理示意。相近效果共享场景与处理方法，不能据此推断真实算法、模型输出或历史工艺。
- 图鉴与原有四库分开管理。条目不能直接写进 job.json 的 template 字段。实际口播仍按正式模板的 compat、config、render 流程调用。图鉴优先供 AI 查找术语、Prompt 和运动实现。

## Vibe Motion · 1.1.0 新增

[独立筛选页](http://127.0.0.1:5176/#effects/vibe) 可检索 Motion Face 和 Vibe Motion。来源为 [Vibe Motion 公开仓库](https://github.com/vibe-motion/skills/tree/f558ec411484b7b20893dff0a1d4408dd386044c) README 列出的全部 18 个演示，包含两个品牌短片和单列的鱼群模拟。动画原则一项使用 web/effects/principles.ts 的本地几何示意。Motion Face 站点禁止自动抓取，没有导入其社区内容。中文复刻 Prompt 由本库依据演示和实现说明编写，具体参数是制作建议。点击原条目可核对实现路径。源码引用有些指向外部项目，未执行仓库脚本。

预览只在本地图库使用。原始 GIF 链接及 SHA-256 在各项 preview 内，MP4 位于 vibe-motion/，播放器为 web/effects/Clip.tsx。仓库未声明统一许可，公开发布或商业复用前需核实各项授权。3D Chladni media by Lykno 采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)，本地预览从 GIF 转码为 MP4。印花线帘引擎改编自 Jason Labbe 的 Dynamic ropes 2，采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。

重建前在 .cache/motionface/skills 检出 manifest.json 指定的 vibeCommit，执行 source scripts/env.sh 后再运行 python3 scripts/effects/build.py。scripts/effects/vibe.py 校验固定版本与四个外链演示的哈希，通过项目已有的 macOS arm64 Remotion compositor 4.0.549 和 ffprobe 转码并核对帧数与时长。更新时请在空的预览目录中重新生成，逐项复核 scripts/effects/vibe-zh.json 的配对，勿直接发布 dist 到公网。

## 检索与复核

```sh
./bin/motionlib effects 转场 --source motion --json
./bin/motionlib effects --source atlas --group 数字技术 --category 视频与故障 --json
./bin/motionlib effects --source vibe --json
./bin/motionlib effects show vm-threejs-earth-render --json
./bin/motionlib effects show mp-002 --json
./bin/motionlib effects show atlas-datamoshing --json
./bin/pnpm exec node --import tsx --test engine/tests/effects.test.ts
```

本地开发服务打开 /engine/tests/effects.html 可运行全目录的四帧差异检查。该检查能发现加载失败、静止和完全重复的样本，不能证明视觉还原度。

本版离线文件已齐备。重建时在 .cache/motion-prompt 检出 manifest.json 的 motionCommit，先审阅源码。scripts/effects/fetch-atlas.py 从公开 API 分页取数并复用项目缓存。scripts/effects/build.py 根据固定提交和 scripts/effects/atlas-zh.json 生成目录。刷新版本时需重新拉取数据到空缓存、复查新增条目与代码、更新锁定版本和测试，最后重建网站。网页不自动拉取第三方脚本。
