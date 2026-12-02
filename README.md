# 数学图鉴 · Math Atlas

按学科和概念阅读数学的静态网站。根地址提供学科目录、概念搜索和单位圆演示，章节中保留公式、概念之间的联系和交互插画。

## Windows 版 mak

[下载 mak.exe](https://github.com/zihengma27/zihengma27.github.io/releases/latest/download/mak.exe)。在 Windows 10 或 11 的 64 位系统上双击运行。图鉴内容和互动演示随程序打包，安装 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/#download) 后可离线阅读。

- `index.html` 是网站首页。每个标签页第一次打开首页时播放可跳过的开场。
- `math/` 存放十九个章节及其样式、脚本和图像。旧的 `math/` 目录首页会跳转到根地址，保留章节导航所用的查询参数和锚点。
- `desktop/MathAtlas.csproj` 将同一份图鉴打包成 Windows 应用。安装 .NET 10 SDK 后，可在仓库根目录运行 `dotnet publish desktop/MathAtlas.csproj -c Release -r win-x64` 本地构建。

## 本地预览

在仓库根目录运行 `python -m http.server 8000`，然后打开 `http://localhost:8000/`。

## 发布

GitHub Pages 从 `main` 分支的根目录发布。推送到 `main` 后，GitHub 会自动重新部署。网站无需安装依赖或构建。

Windows 版由 `mak Windows release` 工作流发布。更新 `desktop/MathAtlas.csproj` 中的 `Version` 后将创建新的 GitHub Release。
