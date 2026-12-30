# Antigravity · 四个白模审稿模板

[打开本机动效模板](http://127.0.0.1:5176/#templates)。选择卡片打开 Remotion 大窗，切换横竖屏、风格、背景或隐藏占位。展开「调整文案与时序」修改参数后按「应用预览」，再复制调用配置保存。修改仅影响这次预览和复制的配置，不会覆盖素材原始版本。若要自行改一套风格，参见[白模说明](../../library/styles/white-model/README.md)。

| 图 | 源码与参数 | 抽样范围 | 对应动作 |
|---|---|---|---|
| 1 | [人物环绕与口播聚焦](../../library/templates/speaker-orbit/README.md) | 约 00:06–00:13 | 12 张素材由中心展开，远侧经过人物身后，近侧经过身前，按 cues 脱轨放大并归位 |
| 2 | [图标与大字放大](../../library/templates/title-punch/README.md) | 约 00:02–00:04 | 图文一同放大，轻微过冲后回落 |
| 3 | [四卡依次点亮](../../library/templates/compare-cards/README.md) | 约 00:50–00:57 | 先呈现低透明度卡片，然后依次点亮第 1、3、4、2 张，已亮的保留 |
| 4 | [点击跟随小标签](../../library/templates/pointer-label/README.md) | 约 01:39–01:44 | 鼠标点击后同一行旁弹出标签，点击下一个目标时切换。可选玫粉批注 |

[原片](https://www.douyin.com/video/7715115261870738698)按播放页抽样，用户提供的截图在 reference/。图号顺序用于审稿，与原片剪辑顺序不同。参数时间是从片段起点算的秒数，未自动识别音频。按口播词级时间戳给 cues、times 或 at 赋值，注意预留进退场时间。人物环绕需要同步的透明主体和背景底片，使用者提供的截图、原片人物与平台界面不会用于模板渲染。

目录里的单项配置均已固定版本。job.json 与 portrait.job.json 为无音频的连续调用示例，每个模板独立成段。使用以下命令复核绑定。

```sh
./bin/motionlib search 白模 --type template
./bin/motionlib compat --config projects/antigravity-white/speaker-orbit-landscape.json
./bin/motionlib compat --config projects/antigravity-white/rose-portrait.json
```
