# ∑ Yuque Paste · 语雀粘贴助手

把 AI 回答或笔记里的 Markdown 转成语雀可编辑的公式和代码块。单文件，离线运行，无需安装插件或提供账号。

**[下载离线版 yuque-paste.html](https://github.com/chongmingsuanjia521/yuque-paste/releases/latest/download/yuque-paste.html)** · [反馈问题](https://github.com/chongmingsuanjia521/yuque-paste/issues)

## 使用

1. 在 Windows、macOS 或 Linux 上，用新版 Chrome 或 Edge 打开下载的 HTML 文件。
2. 粘贴 Markdown 原文，保留代码围栏和公式定界符。也可以点「试用示例」。
3. 点「转换并复制」，核对识别出的语言，再到语雀编辑器按 Ctrl + V 或 ⌘ + V。

支持 `$…$`、`$$…$$`、`\(…\)` 和 `\[…\]`，以及标题、列表、引用和表格。代码块内的美元符号保留原样。

~~~~markdown
预测值为 $y=Wx+b$。

```python
print("$x$")
```

```
SELECT * FROM users;
```
~~~~

第一个代码块沿用 Python 标注，第二个自动识别为 SQL。短代码可能误判，手动给围栏加语言标注即可覆盖自动结果。识别信号不足时回退到 text。

## 兼容性与限制

本项目独立于语雀，使用非官方剪贴板格式，编辑器升级或浏览器过滤 HTML 可能导致格式丢失。当前已在 macOS Chrome 测试转换结果，Windows、Linux 和语雀实际粘贴仍待验证。仅处理 Markdown 文本，图片转为替代文字或地址，不上传附件。没有后台监听或全局快捷键。

反馈时请附系统、浏览器、语雀版本和去除隐私信息后的最小示例。

## Build & test

Offline Markdown to Yuque clipboard converter with editable math and automatic code language detection. Requires Node.js 22 and npm to build.

```sh
npm ci
npm run build
npm test
```

Open `yuque-paste.html` to use the app. Open the generated `test.html` to run browser assertions and look for PASS.

MIT · Built with markdown-it and highlight.js. Third-party notices are included in the downloadable HTML.
