# mak Android

应用只加载 APK 内部的网页资源，使用系统 WebView 展示图鉴。应用本身不申请网络、文件或相机权限。点外部资料链接时由系统选择应用。安卓应用和网页版的本地记录彼此独立。

## 构建和验证

在仓库根目录运行。需要 JDK 17、Python 3、Android SDK Platform 35 和 Build Tools 35.0.0，设置 ANDROID_HOME。为确保字节一致，使用和工作流一致的 Ubuntu 24.04 构建环境以及 LF 换行。

- 运行 `PREPARE=1 bash android/build.sh` 获取未签名包的 APK v2 内容摘要。检查提交和工作流来源，确认要签名的代码及资源。不要签署他人提供的未核验摘要。
- 发布新版本之前，同时更新清单中的版本名和版本号、首页 Android 下载 URL、说明文档、离线缓存版本。签名绑定所有打包文件的内容。
- 在持有原密钥的 Windows 用户下执行 `python android/sign_local.py <仓库外的密钥路径> <64位十六进制摘要>`。依赖 Python cryptography。首次创建新应用才使用 `--init`。脚本仅写入公开签名和证书，密钥不得提交到仓库。
- 使用同一环境运行 `bash android/build.sh`，生成 mak.apk 并调用 zipalign 和 apksigner 检查。已签名的 mak-android 分支会在模拟器上安装并断网测试。主分支校验成功后创建单独的 android-v 版本，不改变 Windows 的 latest 下载入口。
- 若用分支准备下一次签名，先在 mak-android 分支移除旧 signature.json，再从该分支构建产物名称获取 digest- 后的摘要。核对签名后再将完整版本放入 main。

## 签名保管

签名密钥是 Windows 当前用户的 DPAPI 加密 PFX。需要在原 Windows 用户环境中解密。换机、重装或删除用户之前，请在安全的离线环境中将其转存为强口令加密的 PKCS#12 并验证备份。单独复制加密文件不能保证能在新电脑恢复。丢失密钥会导致新版无法覆盖旧版安装。
