# Motion Face · 白模审稿

打开[鱼眼畸变 · 短信高亮](http://127.0.0.1:5176/#templates/fisheye-message)或[画中画旋落交接](http://127.0.0.1:5176/#templates/pip-spiral)，选择画幅和绑定风格，在「调整文案与时序」修改参数后应用预览，再复制配置或 Prompt。Prompt 由本库编写，附当前配置。

两条模板各有横竖屏白模配置和玫粉换肤配置，文件名分别以 landscape、portrait 区分。带 -rose 后缀的配置只换风格与配套背景。job.json 和 portrait.job.json 用于依次预览两个独立效果，无口播。网页预览参数不会自动覆盖保存的版本。

- [鱼眼参数](../../library/templates/fisheye-message/README.md)可替换短信文案或整屏媒体。关键词是 text，扫亮时间由 at 和 wipe 控制。
- [画中画参数](../../library/templates/pip-spiral/README.md)支持人物 subject 和工作台 screen 独立换源。angle 调整倾斜，window 调整小窗，push 调整推进。

参考来自用户指定的两条 Motion Face 录制，站内只保留来源链接和参数观察。运动根据关键帧估计，图形与文字是可替换的本地占位内容。
