# Chrome 网上应用店 · Privacy 页粘贴稿

后台路径：Developer Dashboard → 你的扩展 → **Privacy**。

隐私政策 URL（仓库推送到 GitHub 后即可用）：

```
https://github.com/whisper-xiang/web-collector-extension/blob/main/PRIVACY.md
```

---

## Single purpose（单一用途）

```
A local-first Chrome tool that saves the current tab as a full-page screenshot, a PDF via the print dialog, a Word .docx file, or a Markdown file with links. There is no account and no cloud sync. Files stay on the user's device.
```

中文备忘（不必贴到英文框，供你对照）：

> 把当前标签页收成整页截图、PDF、Word 或带链接的 Markdown。无账号、无云同步。文件只留在用户设备上。

---

## Permission justifications（每个权限一段，用英文）

### `activeTab`

```
Used only after the user clicks the toolbar icon. The extension then reads the current tab so it can capture a screenshot, open the print dialog, or extract Markdown. It does not run on other tabs and does not access pages in the background.
```

### `scripting`

```
Injects a short script into the current tab after a user click: to extract headings, paragraphs, lists, and links for Markdown export, or to scroll the page and temporarily hide sticky/fixed bars while stitching a full-page screenshot. Scripts are not injected into other sites automatically.
```

### `downloads`

```
Saves the locally generated PNG, Markdown, or Word file through Chrome’s download API. The extension does not upload the file. PDF export uses the system print dialog instead of this permission.
```

---

## Remote code

选：**No, I am not using remote code.**

说明（若出现文本框）：

```
All logic is bundled in the extension package (popup, service worker, and shared modules). The extension does not load scripts from the network.
```

---

## Data usage / certification（勾选）

**Does this item collect or use any user data?**  
选 **No**（页面内容只在用户设备上处理，开发者收不到）。

若必须勾类别，保持全部不勾：

- [ ] Personally identifiable information
- [ ] Health information
- [ ] Financial and payment information
- [ ] Authentication information
- [ ] Personal communications
- [ ] Location
- [ ] Web history
- [ ] User activity

认证声明全部勾选同意（Limited Use、不出售、不用于无关目的等）。以后台当前英文原文为准。

---

## 其他 Privacy 常见项

- **Justify permissions that are not obvious**：见上面各段。
- **Host permissions**：本扩展不申请 host permissions；只使用 `activeTab`。
