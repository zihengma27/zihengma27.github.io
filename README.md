# 数学图鉴 · Math Atlas

[打开 mak](https://zihengma27.github.io/) · [互动实验室](https://zihengma27.github.io/#experiments) · [数学史](https://zihengma27.github.io/math/history.html) · [学科目录](https://zihengma27.github.io/#index)

从一道问题进入实验，拖动图形、改变参数，再沿着阅读链接进入 19 个章节和 77 个概念小节。按 `/` 可搜索实验、概念、数学家和故事。收藏保存在当前设备的浏览器或应用中。实验右上角的下载按钮可导出带参数的 PNG，手绘笔迹只在当前页面处理。

## 数学史

从 [伽罗瓦给朋友的信](https://zihengma27.github.io/math/history.html#galois) 或 [牛顿和莱布尼茨的通信](https://zihengma27.github.io/math/history.html#calculus) 开始。12 篇故事按年代排列，可以筛选或随机阅读。每篇都有互动图、可展开的问题与解答、概念链接和史料出处。图示使用现代记法。遇到回忆中的轶事和有争议的细节，正文会说明证据的限度。

- 正文和互动图均可在 Windows 版离线使用。文末的外部史料链接需要联网。
- 首页的收藏夹可以同时保存故事和实验。傅里叶、洛伦兹两篇与相应实验可双向跳转。
- 在 `math/history/` 下，`contents.js` 提供时间线与搜索信息，`essays.js` 存放正文和参考资料，`plates.js` 绘制互动图。

## 八个实验

| 实验 | 试一试 |
| --- | --- |
| [洛伦兹吸引子](https://zihengma27.github.io/#lab/lorenz) | 对比模拟时间 8 时两点的距离，再将初始偏差调成零。 |
| [傅里叶画笔](https://zihengma27.github.io/#lab/fourier) | 画一笔，比较 3 个和 96 个旋转向量重建的轮廓。 |
| [朱利亚集](https://zihengma27.github.io/#lab/julia) | 点击细节放大，拖动平移，再改变复常数。 |
| [莫比乌斯带](https://zihengma27.github.io/#lab/mobius) | 改变半扭转次数，跟随亮点数边界。 |
| [黄金角与花序](https://zihengma27.github.io/#lab/seeds) | 在 137.508° 和 144° 之间切换。 |
| [乘法织线](https://zihengma27.github.io/#lab/chords) | 把乘数调成 2，慢慢增加点数。 |
| [散度与通量](https://zihengma27.github.io/#lab/flux) | 把源强度设为零，只保留旋转。 |
| [矩阵变形记](https://zihengma27.github.io/#lab/matrix) | 令 ab = 1，看网格压成直线。 |

## Windows 版 mak

[下载 mak.exe](https://github.com/zihengma27/zihengma27.github.io/releases/latest/download/mak.exe)。在 Windows 10 或 11 的 64 位系统上双击运行。图鉴内容和互动演示随程序打包，安装 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/#download) 后可离线阅读。

- `index.html` 是网站首页。每个标签页首次进入根地址时播放序章，点按或按 Esc 跳过。带锚点的链接和减少动态效果模式会跳过序章。
- `math/lab/` 存放实验配置、计算、Canvas 绘图和界面。浏览器与桌面版共用，无外部脚本或字体依赖。
- `math/` 存放十九个章节及其样式、脚本和图像。旧的 `math/` 目录首页会跳转到根地址，保留章节导航所用的查询参数和锚点。
- `desktop/MathAtlas.csproj` 将同一份图鉴打包成 Windows 应用。安装 .NET 10 SDK 后，可在仓库根目录运行 `dotnet publish desktop/MathAtlas.csproj -c Release -r win-x64` 本地构建。

## 本地预览

在仓库根目录运行 `python -m http.server 8000`，然后打开 `http://localhost:8000/`。可使用 Node.js 22.7 以上版本运行 `node --test tests/*.test.mjs`，检查数值模型、预设、章节链接和故事配图。

## 发布

GitHub Pages 从 `main` 分支的根目录发布。推送到 `main` 后，GitHub 会自动重新部署。网站无需安装依赖或构建。

Windows 版由 `mak Windows release` 工作流发布。更新 `desktop/MathAtlas.csproj` 中的 `Version` 后将创建新的 GitHub Release。
