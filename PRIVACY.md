# 网页收纳器 隐私政策

生效日期：2026-08-19  
开发者：轻语  
扩展主页：https://github.com/whisper-xiang/web-collector-extension  
联系：请通过 [GitHub Issues](https://github.com/whisper-xiang/web-collector-extension/issues) 联系。

网页收纳器（「本扩展」）是一款在 Chrome 中把当前网页保存为整页截图、PDF、Word 或 Markdown 的工具。本政策说明本扩展如何处理数据。

## 我们收集什么

**本扩展不收集、不上传、不出售用户的个人数据。**

没有账号系统，没有分析 SDK，没有广告，也没有开发者服务器。截图拼接、Markdown 提取、Word 转换、PDF 打印都在你的浏览器本地完成。

## 仅保存在本机的数据

以下信息只短暂写在你的浏览器里，不会发送给开发者或其他方：

- 整页截图拼接过程中的临时图片（IndexedDB，下载完成后删除）

你可以随时通过移除扩展或清除浏览器数据来删除这些数据。本扩展不把网页内容、截图或 Markdown 上传到任何服务器。

## 何时会访问当前页面

只有在你点击工具栏图标并选择一项操作时，本扩展才会访问**当前标签页**：

1. **保存整页截图**  
   在当前标签页滚动并截取可见区域，在本地拼接成一张 PNG，再通过浏览器下载保存到你指定的位置。截图时会暂时隐藏页面上的吸顶 / 固定栏，避免每屏重复。完成后恢复原状。
2. **保存 PDF**  
   在当前标签页打开系统打印面板。请选择「另存为 PDF」。扩展不会代为上传文件。
3. **导出 Markdown**  
   在当前标签页提取标题、段落、列表和链接（相对地址会转成绝对 URL），生成本地 `.md` 文件并下载。
4. **导出 Word**  
   用与 Markdown 相同的正文，在本地生成 A4 `.docx` 并下载。不嵌入、不上传图片。

无法收纳 `chrome://`、Chrome 网上应用店、PDF 查看器等浏览器内部页。

## 权限摘要

| 权限 | 用途 |
|------|------|
| `activeTab` | 仅在你点击扩展后，访问当前标签页 |
| `scripting` | 在当前页提取正文，或为整页截图滚动、隐藏固定栏 |
| `downloads` | 把 PNG / Markdown / Word 保存到本机下载位置 |

本扩展不申请「读取所有网站」的主机权限，也不会在后台扫描你的浏览记录。

## 数据分享与保留

不与第三方分享用户数据。没有云端副本，因此也没有「从开发者服务器删除」的流程；卸载扩展或清除浏览器数据即可。

## 儿童

本扩展不面向 13 岁以下儿童，也不故意收集儿童信息。

## 政策变更

若处理方式发生变化，会更新本页并调整「生效日期」。继续使用即表示你了解更新后的政策。

---

# Privacy Policy (English)

Effective date: 19 August 2026  
Developer: 轻语 (Qingyu)  
Homepage: https://github.com/whisper-xiang/web-collector-extension  
Contact: [GitHub Issues](https://github.com/whisper-xiang/web-collector-extension/issues)

Web Collector / 网页收纳器 (the “Extension”) saves the current Chrome tab as a full-page screenshot, PDF, Word, or Markdown file. This policy describes how data is handled.

## What we collect

**The Extension does not collect, upload, or sell personal data.**

There is no account system, analytics SDK, advertising, or developer backend. Screenshot stitching, Markdown extraction, Word conversion, and printing run locally in your browser.

## Data stored only on your device

The following stays in your browser briefly and is never sent to the developer:

- Temporary screenshot slices during stitching (IndexedDB, removed after download)

You can delete this data by uninstalling the Extension or clearing browser data. Page content, screenshots, and Markdown are not uploaded to any server.

## When the current page is accessed

The Extension touches **the active tab** only after you click the toolbar icon and choose an action:

1. **Full-page screenshot** — scrolls the tab, captures visible slices, stitches a PNG locally, then downloads it. Sticky / fixed bars are hidden during capture so they are not repeated on every slice, then restored.
2. **Save PDF** — opens the system print dialog. Choose “Save as PDF”. The Extension does not upload the file.
3. **Export Markdown** — extracts headings, paragraphs, lists, and links (relative URLs become absolute) and downloads a `.md` file.
4. **Export Word** — uses the same extracted text to build an A4 `.docx` locally. Images are written as captions and links, not uploaded or embedded.

Internal pages such as `chrome://`, the Chrome Web Store, and the built-in PDF viewer cannot be saved.

## Permissions

| Permission | Why |
|------|------|
| `activeTab` | Access the current tab only after you click the Extension |
| `scripting` | Extract article text, or scroll / hide sticky bars for a full-page capture |
| `downloads` | Save PNG / Markdown / Word files to your computer |

The Extension does not request access to all websites and does not scan browsing history in the background.

## Data sharing and retention

User data is not shared with third parties. There is no cloud copy, so there is no server-side deletion request. Uninstalling the Extension or clearing browser data removes local records.

## Children

The Extension is not directed at children under 13 and does not knowingly collect their information.

## Changes

If this policy changes, we will update this page and the effective date.
