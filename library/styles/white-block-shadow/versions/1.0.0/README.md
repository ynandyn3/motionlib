# AI副业 · 白字黑影

用于 Element 的 title 角色。按用户提供的封面采样，字面和黑边分别采用最常见色值 #FEFEFE 和 #000000，纸面预览底色取样中位数 #F7EBDC。黑边向外约 0.064 em，投影向右 0.033 em、向下 0.063 em。空格保留，整行白字。

搭配 side-hustle-display@1.0.0 重绘字形，其他字符使用 source-han-sans-cn-heavy@1.0.0。字体和外观可单独检索，原有白粉版保持不变。字体卡展示两行，风格卡可切换上下行试字。

沿用 title-punch@0.1.0-review.1 的单行运动，保持审稿状态。横竖屏调用配置存于 projects/white-block-shadow，可直接改 params.text。

```sh
./bin/motionlib config --template title-punch@0.1.0-review.1 --style white-block-shadow@1.0.0 --format landscape --params '{"text":"0成本 净赚","context":false,"showLogo":false}' --json
```
