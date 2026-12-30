# 0成本 净赚 · 五字标题体

按用户提供的封面中间一行手工重绘。字重 900，包含数字 0、成、本、净、赚和空格。成字下部被遮挡，按笔画走势补绘。无法从位图确认原字体名称。

使用 profit-sticker@1.0.0 可获得黑色外描边、两段填色和其他字的回退字体。独立使用此 TTF 时需要另设中文回退字体。

构建工具为 Python 3.9 和 fonttools==4.59.0。在库根目录运行以下命令。正常调用直接加载 files 下的 TTF，无需安装构建依赖。

```sh
python3 -m pip install --target .cache/font-build fonttools==4.59.0
PYTHONPATH=.cache/font-build python3 library/fonts/profit-display/src/build.py
```
