# 寻韵 · XunYun

输入一个汉字，在唐诗、宋诗、宋词和成语里找押韵的句子。适合写诗、填词、写歌词时找灵感。支持 Windows 免安装版和离线网页版。

> 搜「家」jiā → 粗缯大布裹生涯，腹有诗书气自**华**。  
> 苏轼《和董传留别》 · huá

![搜索家字的桌面效果](docs/desktop.png)

## 开始使用

在仓库的 **Releases** 区域打开最新版本，在 **Assets** 里选择文件。

| 版本 | 使用方法 |
| --- | --- |
| Windows x64 | 下载 `XunYun-1.0.0-win-x64.exe`，双击打开。需要 .NET Framework 4.6.2 或更高版本，以及 [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)。程序未签名。 |
| 离线网页 | 下载 `XunYun-1.0.0-web.zip`，解压后打开 `index.html`。请保留同目录的脚本和图片。 |
| 源码 | 下载或克隆本仓库，直接打开 `index.html` 即可使用。运行现成网页无需 Node.js。 |

可用 PowerShell 的 `Get-FileHash 文件名 -Algorithm SHA256` 对照版本附件中的 `SHA256SUMS.txt`。如有不符，请勿运行。

1. 输入一个汉字，按回车或点「寻韵」。多音字可在结果上方切换读音。
2. 默认显示诗词。可以按唐诗、宋诗、宋词筛选，点击「成语」单独查看。
3. 红字标记匹配的句末字。点击右侧复制按钮可复制整段摘录。每次加载 30 条。
4. 勾选「仅同声调」后，搜「家」会保留「花」huā，排除「华」huá。

<details><summary>手机网页预览</summary>

<img src="docs/mobile.png" alt="手机上的寻韵搜索结果" width="320">

</details>

## 语料和规则

按现代普通话宽韵匹配。比如 a、ia、ua 同属麻韵。匹配范围包括逗号等标点前的句末字，不能用于判定平水韵或原作格律。古今读音、多音字和异文可能导致偏差。

| v1.0.0 索引 | 唐诗 | 宋诗 | 宋词 | 成语 |
| --- | ---: | ---: | ---: | ---: |
| 条数 | 3,211 | 45,343 | 5,118 | 20,191 |

共 73,863 条，按类别与短句去重。搜索结果按摘录再次去重，所以页面数字与索引条数口径不同。宋诗主要选自苏轼与王安石，另补若干名篇。详见[来源与授权](THIRD_PARTY.md)。

## 本地运行与开发

查询在本地完成。桌面版会在当前用户的本地应用数据目录保存运行组件和 WebView2 配置。详见[隐私说明](PRIVACY.md)。

- [构建、测试与发布](docs/BUILD.md)
- [版本记录](CHANGELOG.md) · [参与贡献](CONTRIBUTING.md) · [安全反馈](SECURITY.md)

本项目基于 [QianyangPeng/chinese-rhyme-finder](https://github.com/QianyangPeng/chinese-rhyme-finder) 的语料方案和成语数据开发。新增代码采用 [MIT](LICENSE) 许可。第三方材料保留各自许可。
