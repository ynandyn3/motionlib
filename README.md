# 动效素材库

用 Remotion 管理和调用动效模板、风格、字体与背景。网页可切换画幅、预览效果并复制调用配置。动效图鉴另收录动画示例与提示词，来源和授权见[图鉴说明](library/effects/README.md)。

## 在本机运行

本机使用 macOS、Node.js 24.24.0 和 pnpm 11.25.0。换电脑后，先核对 [scripts/env.sh](scripts/env.sh) 中的 Node.js、pnpm、FFmpeg 和浏览器路径。然后在项目根目录运行以下命令。

```sh
./bin/pnpm install --frozen-lockfile
./bin/motionlib validate --all
./bin/pnpm run web --port 5176
```

打开[动效模板](http://127.0.0.1:5176/#templates)或[动效图鉴](http://127.0.0.1:5176/#effects)。模板调用示例见 [Antigravity 白模](projects/antigravity-white/README.md)和 [Motion Face 白模](projects/motionface-white/README.md)。带 `review` 的版本仍在审稿。

## 仓库范围

仓库保留源码、版本快照、预览、示例项目和依赖锁文件。个人导入的素材（`library/local/`）、网页抓取记录（`reference_inbox/`）、回收站、缓存和渲染输出留在本机。换电脑时请单独迁移需要的个人素材。

部分参考图和第三方演示的授权范围有限，公开分享前请逐项核对。
