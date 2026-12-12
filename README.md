# 数学图鉴 · Math Atlas

[打开 mak](https://zihengma27.github.io/) · [互动实验室](https://zihengma27.github.io/#experiments) · [数学史](https://zihengma27.github.io/math/history.html) · [原版论文](https://zihengma27.github.io/math/papers.html) · [学科目录](https://zihengma27.github.io/#index)

从一道问题进入实验，拖动图形、改变参数，再沿着阅读链接进入 19 个章节和 77 个概念小节。按 `/` 可搜索实验、概念、数学家、故事和论文。收藏保存在当前设备的浏览器或应用中。实验右上角的下载按钮可导出带参数的 PNG，手绘笔迹只在当前页面处理。

## 数学宇宙

在[星图](https://zihengma27.github.io/math/explore.html#star/real-fourier)拖动旋转，滚轮或双指缩放。77 个概念按六组分布，选中星点可查看跨学科联系。也可用下拉框定位，或随机前往未探索的星点。每节图鉴都有一道可反复尝试的问题。选中星点或答题都会留下金环，进度保存在当前设备。

- 在[数学家的世界](https://zihengma27.github.io/math/explore.html#person/galois)拜访 12 位数学家，从人物转入手稿、故事和相关概念。
- 在[未解之谜](https://zihengma27.github.io/math/explore.html#mystery/collatz)比较考拉兹轨迹，拆分偶数，寻找 ζ 函数的低谷，或给轮图着色。四个实验都解释了数值观察和数学证明的边界。
- 图鉴题目与星图关系在 math/discover/book.js 和 network.js 中维护。星图、人物正文和四个实验均支持离线使用，外部原文和传记需要联网。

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

## 原版论文

19 个学科分支各收录两篇 arXiv 原文，初等数论另外保留三篇《斐波那契季刊》扫描件与原有阅读笔记。展开首页学科分支或打开章节内的「原版论文」，点击题名即可联网阅读。arXiv 条目的年份取首次提交年，版本页可核对修订记录。作者提交的文稿可能与期刊最终版有差异。

在[论文目录](https://zihengma27.github.io/math/papers.html)可以按学科、英文题名、作者和中文关键词筛选。点击收藏后，可从首页收藏夹或论文目录的「只看收藏」找回。

## 三维探索

展开学科目录中的任一分支，点击 3D 入口，拖动模型旋转，调节视角、俯仰和缩放。播放会逐步改变数学参数。点击复位可恢复初始画面。

- [矩阵如何把立方体压成平面](https://zihengma27.github.io/math/linear.html#solid)
- [沿着马鞍面比较方向导数](https://zihengma27.github.io/math/calculus.html#solid)
- [观察复对数的多层曲面](https://zihengma27.github.io/math/complex.html#solid)
- [观察四维超立方体的投影](https://zihengma27.github.io/math/graphs.html#solid)

## 手机安装

- [下载 Android 安装包 mak.apk](https://github.com/zihengma27/zihengma27.github.io/releases/download/android-v1.5.0/mak.apk)。Android 8.0 及以上，需要较新的 Android 系统 WebView。打开下载的 APK 按系统提示确认，随后从桌面直接启动。图鉴、三维模型、星图与实验已打包，首次启动可离线。阅读外部原文时需要联网。浏览器收藏与应用内收藏分别保存在本机。
- [iOS 和 iPadOS 网页版](https://zihengma27.github.io/#ios) 目前没有已签名的 iOS 安装包。可使用系统共享菜单添加到主屏幕。[Apple 官方帮助](https://support.apple.com/zh-cn/guide/iphone/iphea86e5236/ios)

## Windows 版 mak

[下载 mak.exe](https://github.com/zihengma27/zihengma27.github.io/releases/latest/download/mak.exe)。在 Windows 10 或 11 的 64 位系统上双击运行。图鉴内容和互动演示随程序打包，安装 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/#download) 后可离线阅读。

- `index.html` 是网站首页。每个标签页首次进入根地址时播放序章，点按或按 Esc 跳过。带锚点的链接和减少动态效果模式会跳过序章。
- `math/lab/` 存放实验配置、计算、Canvas 绘图和界面。浏览器与桌面版共用，无外部脚本或字体依赖。
- `math/` 存放十九个章节及其样式、脚本和图像。旧的 `math/` 目录首页会跳转到根地址，保留章节导航所用的查询参数和锚点。
- `desktop/MathAtlas.csproj` 将同一份图鉴打包成 Windows 应用。安装 .NET 10 SDK 后，可在仓库根目录运行 `dotnet publish desktop/MathAtlas.csproj -c Release -r win-x64` 本地构建。
- `math/papers.js` 存放论文元数据。修改资源清单时请同步更新 `sw.js` 的 assets 列表，每次发布内容更新时递增缓存版本。旧窗口全部关闭后，新版缓存生效。

## 本地预览

在仓库根目录运行 `python -m http.server 8000`，然后打开 `http://localhost:8000/`。可使用 Node.js 22.7 以上版本运行 `node --test tests/*.test.mjs`，检查数值模型、预设、章节链接、故事配图、论文条目、安装图标与离线资源。

## 发布

GitHub Pages 从 `main` 分支的根目录发布。推送到 `main` 后，GitHub 会自动重新部署。网站无需安装依赖或构建。

Windows 版由 `mak Windows release` 工作流发布。更新 `desktop/MathAtlas.csproj` 中的 `Version` 后将创建新的 GitHub Release。
