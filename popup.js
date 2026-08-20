import { currentTab, cleanFilename, downloadFile, takeBlob } from './shared.js';
import { mdToDocx } from './md-to-docx.js';

const statusNode = document.querySelector('#status');
const pageTitle = document.querySelector('#page-title');
const buttons = [...document.querySelectorAll('button:not(.contact-trigger)')];
const recordLabel = document.querySelector('#record-label');
const idleRecordLabel = recordLabel.textContent;

function setStatus(message, error = false) {
  statusNode.textContent = message;
  statusNode.classList.toggle('error', error);
}

function setBusy(busy, { label = idleRecordLabel, capturing = false } = {}) {
  document.body.classList.toggle('is-busy', busy);
  document.body.classList.toggle('is-capturing', Boolean(busy && capturing));
  document.body.setAttribute('aria-busy', busy ? 'true' : 'false');
  buttons.forEach((button) => {
    button.disabled = busy;
  });
  recordLabel.textContent = label;
}

function pageToMarkdown() {
  const root = document.querySelector('article, main, [role="main"]') || document.body;
  const clone = root.cloneNode(true);
  clone
    .querySelectorAll(
      'script, style, noscript, svg, canvas, iframe, nav, footer, form, button, input, textarea, select, [aria-hidden="true"]',
    )
    .forEach((element) => element.remove());

  const abs = (url) => {
    try {
      return new URL(url, location.href).href;
    } catch {
      return url;
    }
  };

  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent.replace(/[ \t\r\f\v]+/g, ' ');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';

    const tag = node.tagName.toLowerCase();
    const inner = () => [...node.childNodes].map(walk).join('');

    if (tag === 'h1') return `\n\n# ${inner().trim()}\n\n`;
    if (tag === 'h2') return `\n\n## ${inner().trim()}\n\n`;
    if (tag === 'h3') return `\n\n### ${inner().trim()}\n\n`;
    if (tag === 'h4') return `\n\n#### ${inner().trim()}\n\n`;
    if (tag === 'h5') return `\n\n##### ${inner().trim()}\n\n`;
    if (tag === 'h6') return `\n\n###### ${inner().trim()}\n\n`;
    if (tag === 'p') return `\n\n${inner().trim()}\n\n`;
    if (tag === 'br') return '\n';
    if (tag === 'hr') return '\n\n---\n\n';
    if (tag === 'strong' || tag === 'b') return `**${inner().trim()}**`;
    if (tag === 'em' || tag === 'i') return `*${inner().trim()}*`;
    if (tag === 'pre') return `\n\n\`\`\`\n${node.innerText.trim()}\n\`\`\`\n\n`;
    if (tag === 'code') return node.closest('pre') ? inner() : `\`${inner().trim()}\``;
    if (tag === 'blockquote') {
      return `\n\n${inner()
        .trim()
        .split('\n')
        .map((line) => `> ${line}`)
        .join('\n')}\n\n`;
    }
    if (tag === 'li') return `\n- ${inner().trim()}`;
    if (tag === 'ul' || tag === 'ol') return `\n${inner()}\n`;
    if (tag === 'a') {
      const href = node.getAttribute('href');
      const text = inner().trim() || href || '';
      if (!href || href.startsWith('javascript:')) return text;
      return `[${text}](${abs(href)})`;
    }
    if (tag === 'img') {
      const src = node.getAttribute('src') || '';
      const alt = node.getAttribute('alt') || '';
      if (!src || src.startsWith('data:')) return alt;
      return `![${alt}](${abs(src)})`;
    }
    if (tag === 'table') {
      const rows = [...node.querySelectorAll('tr')]
        .map((tr) =>
          [...tr.children]
            .filter((cell) => /^(th|td)$/i.test(cell.tagName))
            .map((cell) =>
              [...cell.childNodes]
                .map(walk)
                .join('')
                .replace(/\|/g, '\\|')
                .replace(/\n+/g, ' ')
                .trim(),
            ),
        )
        .filter((row) => row.length);
      if (!rows.length) return '';
      const width = Math.max(...rows.map((row) => row.length));
      const padded = rows.map((row) => {
        const next = row.slice();
        while (next.length < width) next.push('');
        return next;
      });
      const header = padded[0];
      const lines = [
        `| ${header.join(' | ')} |`,
        `| ${header.map(() => '---').join(' | ')} |`,
        ...padded.slice(1).map((row) => `| ${row.join(' | ')} |`),
      ];
      return `\n\n${lines.join('\n')}\n\n`;
    }
    return inner();
  };

  const body = walk(clone)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return `# ${document.title}\n\n> 来源：${location.href}\n\n${body}\n`;
}

async function extractPageMarkdown() {
  const tab = await currentTab();
  const markdown = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: pageToMarkdown,
  });
  const result = markdown[0]?.result;
  if (!result) throw new Error('未能提取到正文。');
  return { tab, markdown: result };
}

async function exportMarkdown() {
  try {
    setBusy(true);
    setStatus('正在提取网页内容…');
    const { tab, markdown } = await extractPageMarkdown();
    await downloadFile({
      blob: new Blob([markdown], { type: 'text/markdown;charset=utf-8' }),
      filename: `${cleanFilename(tab.title)}.md`,
    });
    setStatus('Markdown 已保存到下载文件夹。');
  } catch (error) {
    setStatus(`导出失败：${error.message}`, true);
  } finally {
    setBusy(false);
  }
}

async function exportWord() {
  try {
    setBusy(true);
    setStatus('正在提取网页内容…');
    const { tab, markdown } = await extractPageMarkdown();
    setStatus('正在生成 Word…');
    const bytes = mdToDocx(markdown);
    await downloadFile({
      blob: new Blob([bytes], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      }),
      filename: `${cleanFilename(tab.title)}.docx`,
    });
    setStatus('Word 已保存到下载文件夹。');
  } catch (error) {
    setStatus(`导出失败：${error.message}`, true);
  } finally {
    setBusy(false);
  }
}

async function printPdf() {
  try {
    setBusy(true);
    const tab = await currentTab();
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => window.print(),
    });
    setStatus('请在打印面板选择“另存为 PDF”。');
  } catch (error) {
    setStatus(`无法打开打印面板：${error.message}`, true);
  } finally {
    setBusy(false);
  }
}

async function captureFullPage() {
  try {
    setBusy(true, { label: '正在生成…', capturing: true });
    const tab = await currentTab();
    const reply = await chrome.runtime.sendMessage({
      type: 'CAPTURE_FULL_PAGE',
      tabId: tab.id,
      windowId: tab.windowId,
      title: tab.title,
    });
    if (reply.error) {
      setStatus(reply.message, true);
      return;
    }
    if (reply.stashId) {
      setStatus('正在准备下载…');
      const blob = await takeBlob(reply.stashId);
      if (!blob) throw new Error('找不到截图文件。');
      await downloadFile({ blob, filename: reply.filename });
    }
    setStatus(reply.message);
  } catch (error) {
    setStatus(`截图失败：${error.message}`, true);
  } finally {
    setBusy(false);
  }
}

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'CAPTURE_PROGRESS') setStatus(message.message);
});

document.querySelector('#pdf-button').addEventListener('click', printPdf);
document.querySelector('#word-button').addEventListener('click', exportWord);
document.querySelector('#markdown-button').addEventListener('click', exportMarkdown);
document.querySelector('#record-button').addEventListener('click', captureFullPage);

currentTab()
  .then((tab) => {
    pageTitle.textContent = tab.title || tab.url;
  })
  .catch((error) => {
    pageTitle.textContent = '无法读取当前页面';
    setStatus(error.message, true);
    buttons.forEach((button) => {
      button.disabled = true;
    });
  });
