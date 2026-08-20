# 网页收纳器

将当前网页打印为 PDF、导出 Word / Markdown，或保存整页截图的 Chrome 扩展。文件只留在本机，不上传。

商店上架材料见 [`store/README.md`](store/README.md)。隐私政策见 [`PRIVACY.md`](PRIVACY.md)。

## 安装（开发）

1. 打开 `chrome://extensions`
2. 打开右上角「开发者模式」
3. 点击「加载已解压的扩展程序」，选择本目录

## 能力

- **保存为 PDF**：打开系统打印面板，请选择「另存为 PDF」
- **导出 Word**：本地生成 A4 `.docx`，可用 Word / WPS / Pages 打开
- **导出 Markdown**：提取标题、段落、列表和链接（相对地址会转成绝对 URL）
- **保存 PNG**：滚动拼接整页，截图时会暂时隐藏吸顶/固定栏，避免每屏重复

无法收纳 `chrome://`、扩展商店、PDF 查看器等浏览器内部页。需要 Chrome 116 或更高版本。

## 打包

```bash
./build.sh
```

得到 `web-collector-extension.zip`，可上传到 [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)。
