# AI副业 · 粗方标题体

按用户提供的白字黑影封面重绘两行，不含原图或原字体文件。上行按可见轮廓读作「AI副业，有嘴用行」，下行「0成本 净赚」。保留字面倾角和不规则笔画。成字下部被毛巾遮挡，按走势补绘。截图无法确认原字体名称。

包含 14 个非空字符和空格，字重 900。字体文件只提供字形，标题风格 white-block-shadow@1.0.0 负责应用描边、投影和其他字符的思源黑体 CN Heavy 回退。ss01 只给描边底层使用。

运行时直接使用 files/side-hustle-display.ttf。若需重建，使用 Python 3.9 和 fonttools==4.59.0，在项目根目录执行以下命令。

```sh
python3 -m pip install --target .cache/font-build fonttools==4.59.0
PYTHONPATH=.cache/font-build python3 library/fonts/side-hustle-display/src/build.py
```
