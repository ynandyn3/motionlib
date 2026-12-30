# 鱼眼畸变 · 短信高亮 · 白模审稿

短信界面随镜头弯曲偏移，关键词从左向右点亮。可替换截图或录屏，调整鱼眼强度、摩尔纹和暗角。

[Motion Face 参考片段](https://motionface.cc/?recording=7f6a33d3-83e5-4c41-89fe-0910881e46c6) 由 sxhzju 上传，1080 × 1102，2.048 秒。抽样记录在 reference/source.json。按 30 fps 取整为 61 帧，竖屏为重新布局。此为独立实现，未使用原站复刻仓库。

默认 white-model@1.0.0，可切换玫粉批注或琥珀金属。依赖、文字容量、示例及自编 Prompt 见 template.json。保持 src/motion.ts 和 src/layout.ts 不变即可更换兼容的风格。媒体使用 library 下的相对路径，支持 PNG、JPEG、WebP 和可解码的 MP4、MOV、WebM。视频静音，请自行配口播。

```sh
./bin/motionlib config --template fisheye-message --format landscape --json
```

sender、time 控制消息顶栏。line1、line2、line4 控制正文，第三行由 prefix、text、suffix 组成。at 和 wipe 是扫亮开始秒数和持续秒数。context 关闭时隐藏头像和时间。strength 控制畸变（0–1.5），moire、vignette 控制摩尔纹和暗角（0–1）。保持运动时使用兼容风格替换颜色与字体。

source 非空时替换整张消息界面。region 为素材居中铺满后、变形前的高亮矩形，从左上角起按画幅归一化填写 x、y、宽、高。高亮与画面共用投影。播放器使用 SVG 位移映射，运动模糊为速度近似。

换用媒体时保留 1.32 倍的取景余量，防止镜头偏转时露边。建议把关键内容放在中央区域，先在预览中校准 region。
