# 画中画旋落交接 · 白模审稿

全屏人物收成圆角方窗，沿弧线旋落右下，回正锁定。工作台独立推近。人物和主画面都能替换。

[Motion Face 参考片段](https://motionface.cc/?recording=24c4cf6a-0746-47e5-8dfc-f1db46c13fad) 由 chenyuxiaojin 上传，1920 × 1080，3.050667 秒。抽样记录在 reference/source.json。按 30 fps 取整为 92 帧，竖屏为重新布局。此为独立实现，未使用原站复刻仓库。

默认 white-model@1.0.0，可切换玫粉批注或琥珀金属。依赖、文字容量、示例及自编 Prompt 见 template.json。保持 src/motion.ts 和 src/layout.ts 不变即可更换兼容的风格。媒体使用 library 下的相对路径，支持 PNG、JPEG、WebP 和可解码的 MP4、MOV、WebM。视频静音，请自行配口播。

```sh
./bin/motionlib config --template pip-spiral --format landscape --json
```

subject 替换全屏人物，screen 替换工作台。两层均居中铺满，默认按横屏脸部中心在画高 35%、竖屏 39% 取景。context 关闭时隐藏示例工作台，露出绑定背景。text 是工作台标题，card1 至 card4 是四个模块的标题。

start、settle 分别是开始收缩和锁定的秒数。angle 是最大顺时针角度，负数反向。window 是小窗边长相对短边的比例，inset 是右下留边相对短边的比例。push 为背景放大倍率。延长口播后小窗保持锁定。建议时长至少覆盖 settle 后 1 秒。运动模糊按位移速度近似。
