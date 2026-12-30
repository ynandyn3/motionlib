# 0成本 净赚 · 白粉黑边

绑定标题角色（Element title）。首个空格前为白色，之后为粉色。没有空格时整行白色。正文和副标题沿用常规单色。优先用 profit-display@1.0.0 重绘字形，其余字回退到 source-han-sans-cn-heavy@1.0.0。

从用户封面的目标行按区域统计，使用字面和描边最常见的颜色。白字 #FEFEFE，粉字 #FD9BB9，黑边 #000000，外扩约 0.08 em。预览底色为纸面采样中位数 #F8E8D6，未使用照片。可替换背景。

预览沿用 title-punch@0.1.0-review.1 的运动，横竖屏各有配置，保存在 projects/profit-sticker。编辑 params.text 即可换字，例如「省时间 多赚钱」。模板仍待审稿。

```sh
./bin/motionlib config --template title-punch@0.1.0-review.1 --style profit-sticker@1.0.0 --format portrait --params '{"text":"0成本 净赚","context":false,"showLogo":false}' --json
```
