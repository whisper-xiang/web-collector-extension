# Test instructions（给审核员，用英文）

后台：Developer Dashboard → **Test instructions / 审核说明**。

```
How to test 网页收纳器 / Web Collector (no account required).

1. Install the extension.
2. Open any public webpage, for example:
   https://developer.mozilla.org/en-US/docs/Web
3. Click the toolbar icon. The popup should show the page title.

A) Full-page screenshot
4. Click「保存整页截图」.
5. The popup status should show capture progress, then a PNG should download.
6. Open the PNG: it should be taller than one viewport if the page scrolls.

B) PDF
7. Click the toolbar icon again, then「保存 PDF」.
8. The system print dialog should open. Choose Cancel if you do not want to save a file. That is enough to confirm the path.

C) Word
9. Click the toolbar icon again, then「导出 Word」.
10. A .docx file should download. Open it in Word, WPS, or Pages: it should include the page title.

D) Markdown
11. Click the toolbar icon again, then「导出 Markdown」.
12. A .md file should download. It should start with the page title and include a source URL line.

Notes
- No login, no sample credentials.
- chrome:// pages, the Chrome Web Store, and the built-in PDF viewer are expected to be blocked, with an error in the popup.
- Permissions used: activeTab, scripting, downloads. No host permissions.
- Nothing is uploaded. Files stay on the reviewer’s machine.
```
