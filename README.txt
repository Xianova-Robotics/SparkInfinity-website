SparkInfinity 论文项目页  |  第 8 版
=================================

快速预览
--------
完整解压 ZIP 后，双击 index.html 即可预览页面。请保留原有目录结构。
本项目使用原生 HTML、CSS 和 JavaScript，无需安装 npm 依赖或执行构建。

部分浏览器会限制本地文件加载字幕或访问剪贴板。要测试完整功能，
请在解压后包含 index.html 的目录打开终端，使用 Python 3 启动本地服务。

Windows
    py -m http.server 8000 --bind 127.0.0.1

macOS 或 Linux
    python3 -m http.server 8000 --bind 127.0.0.1

在浏览器打开 http://127.0.0.1:8000/ ，结束预览时在终端按 Ctrl+C。

常用文件
--------
index.html           页面结构、标题、摘要、静态中英文文案、视频及论文链接
style.css            页面样式、配色、字体和移动端布局
app.js               语言切换、交互图表、动态文案、图片放大和视频播放
assets/              论文插图、机构标志、字体和字体许可
assets/figure-5.png  方法模块中的论文图 5
mark.svg             网站图标
wordmark.svg         项目标志
SparkInfinity.pdf    页面链接的完整论文
media/               90 秒、1080p 的网页视频、封面和中英文字幕

维护与发布
----------
替换视频时，可沿用 media/ 下的文件名并同时更新封面与两份 VTT 字幕。
如果时间轴变化，请同步修改 index.html 中两个 data-video-start 的秒数、
相邻的 time 标签和显示时间。当前两个起点分别是 59 秒和 81 秒。

发布到静态网站时，把 index.html 所在目录下的网页文件和资源目录一同上传。
README.txt 仅供维护时查阅，可以不上传。压缩包内含论文全文和视频，
如计划公开发布，请先确认这些材料可以公开。
