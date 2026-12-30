# 四卡依次点亮 · 白模审稿

默认 10 秒。text、title2–4 及 detail1–4 绑定各卡片两行内容，selected 指定带勾的卡片。times 按秒递增，与 order 按位配对。默认依口播点亮第 1、3、4、2 张。若要从左到右逐个出现，把 order 改为 [1,2,3,4]，mutedOpacity 改为 0。横屏一排，竖屏两列。

网页打开动效模板，切换画幅、风格并复制配置。context 为 false 时隐藏示例人物或菜单。媒体路径以 library 为根，使用 PNG、WebP、JPEG 或浏览器可解码的 MP4、WebM、MOV，素材由调用方保存。叠到视频上请使用媒体背景。所有时间均为段内秒数，默认 30 fps。改变段长时同步校准触发时间，避免最后一次动作被截断。

默认 white-model@1.0.0 保留实际文字。可切换玫粉批注和琥珀金属。使用 StyleTokens 的 palette、material 和 typography，要求中文与英文覆盖和至少 4.5 的文字背景对比度。src/motion.ts 保存运动，src/layout.ts 保存画幅布局，src/schema.ts 校验内容。公共白模图形和媒体通过 @engine/runtime 的 Element 加载。运动模糊使用速度驱动的近似模糊。参数示例和依赖在 template.json。

参考为用户提供的截图及抖音公开播放页抽样，见 reference/source.json。默认内容为可替换示例。此版本尚未确认原片时序。

```sh
./bin/motionlib config --template compare-cards --format landscape --json
```
