# 人物环绕与口播聚焦 · 白模审稿

默认 8 秒。images 为 12 个本地素材路径，空串使用白色图形卡。用 subject 传入同画幅透明人物图片或已抠像透明视频。前后层依椭圆深度遮挡，没有透明通道的整帧视频会盖住后半圈。常规口播可先导入媒体背景，再单独绑定同步的人物前景。

cues 按时间升序，item 从 1 开始。at 为脱离轨道的秒数，进场 0.4 秒，hold 为停稳的秒数，再用 0.4 秒返回实时轨道。前后聚焦不能重叠。每项可填 label，省略时用 text。zoom 范围 0.7–1.15，turns 是每 8 秒带方向的圈数。口播需由调用方提供对齐后的关键词时刻。

网页打开动效模板，切换画幅、风格并复制配置。context 为 false 时隐藏示例人物或菜单。媒体路径以 library 为根，使用 PNG、WebP、JPEG 或浏览器可解码的 MP4、WebM、MOV，素材由调用方保存。叠到视频上请使用媒体背景。所有时间均为段内秒数，默认 30 fps。改变段长时同步校准触发时间，避免最后一次动作被截断。

默认 white-model@1.0.0 保留实际文字。可切换玫粉批注和琥珀金属。使用 StyleTokens 的 palette、material 和 typography，要求中文与英文覆盖和至少 4.5 的文字背景对比度。src/motion.ts 保存运动，src/layout.ts 保存画幅布局，src/schema.ts 校验内容。公共白模图形和媒体通过 @engine/runtime 的 Element 加载。运动模糊使用速度驱动的近似模糊。参数示例和依赖在 template.json。

参考为用户提供的截图及抖音公开播放页抽样，见 reference/source.json。默认内容为可替换示例。此版本尚未确认原片时序。

```sh
./bin/motionlib config --template speaker-orbit --format landscape --json
```
