# 开发、测试与发布

网页可直接从本仓库打开。下列维护步骤以 Windows x64、PowerShell 7、Git、Node.js 22+、npm、curl.exe 和 Chrome 为例。编译桌面版需要 .NET Framework 自带的 64 位 csc.exe 和可用的中文字体，运行需 WebView2 Runtime。工作目录为仓库根目录。

## 从源文件验证

```powershell
npm ci --ignore-scripts
npm run build
git diff --exit-code -- corpus.js pinyin.js
npm test
```

逐条执行，某步失败请先排查。build.cjs 从固定 Git 提交读取选集和成语 JSON，按原作整理相邻句，转简体、标音并生成 corpus.js，同时从锁定的依赖复制 pinyin.js。raw 是下载缓存，更新语料版本后请使用新的干净工作目录构建。主动改动语料时应审查生成差异、数量和出处后再提交。

test.cjs 用 Playwright 控制本机 Chrome 验证首页、声调、多音字、分类、翻页、无效输入和 360 像素宽度。截图位于 raw，仅在检查画面及元数据后才更新 docs 里的示例。GitHub Actions 的 Check 工作流在 Windows 上重建、验证网页并编译桌面程序，不上传也不发布附件。

## 打包

```powershell
./scripts/release.ps1
```

脚本从 package.json 取版本，调用 desktop.ps1 校验 SDK 的 SHA-256 并编译程序。WinForms 窗口通过 WebView2 虚拟主机加载本地文件。脚本在隐藏窗口执行 --self-test，验证图片、查询、复制内容和成语分类。剪贴板使用模拟接口。成功后 dist/v1.0.0 下会有 EXE、网页 ZIP 和 SHA256SUMS.txt。

仅构建桌面版可运行 `./scripts/desktop.ps1`。如果下载失败，检查网络和 NuGet 可达性。遇到校验失败请停止，核实 SDK 包及版本。启动失败可检查 [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) 和 .NET Framework。网页无法显示结果时请确认已解压且文件同目录。

## 维护版本

1. 同步更新 package.json、package-lock.json、scripts/Desktop.cs 的 AssemblyVersion、README 下载名、CHANGELOG 和版本说明。更新 SDK 时同时核对加载器目录、摘要、许可与声明。
2. 运行上述构建与测试。核对 `git status --short` 及提交身份。将版本标签指向生成附件所用的提交。
3. 在 GitHub Releases 创建草稿，粘贴对应版本说明，添加生成的三个文件，下载复核后发布。不要覆盖已发布的版本。如有问题请更正说明并另发补丁版本。
