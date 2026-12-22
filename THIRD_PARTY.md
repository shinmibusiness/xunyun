# 数据来源与第三方声明

| 内容 | 来源与处理 | 随附文件 |
| --- | --- | --- |
| 成语 | [押韵集固定版本](https://github.com/QianyangPeng/chinese-rhyme-finder/tree/78d2f2fddb4a1a2876717a282363983d8bff67ff)，使用 static/data/xinhua-idiom.json 中的文本，重新标音。上游数据来自 [chinese-xinhua](https://github.com/pwxcoo/chinese-xinhua) | [押韵集 MIT](LICENSE-upstream)、[新华 MIT](LICENSE-xinhua) |
| 唐诗、宋诗、宋词 | [chinese-poetry 固定版本](https://github.com/chinese-poetry/chinese-poetry/tree/b8594f81a89752241442f2ce267d6f66f96704ee)，取蒙学下的唐诗三百首、宋词三百首及全唐诗目录下的 poet.song 分卷 31000、32000、33000、44000、45000、46000。宋诗仅筛选苏轼、王安石。build.cjs 另收录少量古典名篇 | [MIT](LICENSE-poetry) |
| 拼音 | [pinyin-pro](https://github.com/zh-lx/pinyin-pro) 3.29.5，随网页分发 pinyin.js | [MIT](LICENSE-pinyin) |
| 桌面组件 | Microsoft.Web.WebView2 1.0.2903.40，嵌入托管组件及 x64 加载器。系统运行时另行提供 | [许可](LICENSE-WebView2)、[声明](NOTICE-WebView2) |

构建时使用 [opencc-js](https://github.com/nk2028/opencc-js) 转简体，测试和格式化用 playwright-core 和 Prettier。工具版本见 package-lock.json，发布包不包含 node_modules。

landscape.png 为使用 OpenAI 图像工具生成的背景，保留生成来源记录。项目截图取自本地应用的示例查询。项目新增代码的 MIT 许可不改变第三方材料的原有条款。
