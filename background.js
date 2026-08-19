import { assertCapturable, cleanFilename, stashBlob, wait } from './shared.js';

const CAPTURE_INTERVAL_MS = 420;
const SCROLL_SETTLE_MS = 80;

function notifyProgress(message) {
  chrome.runtime.sendMessage({ type: 'CAPTURE_PROGRESS', message }).catch(() => {});
}

async function runInPage(tabId, func, args = []) {
  const results = await chrome.scripting.executeScript({
    target: { tabId },
    func,
    args,
  });
  if (!results?.[0]) throw new Error('无法在当前页面执行操作。');
  return results[0].result;
}

function readPageMetrics() {
  const root = document.documentElement;
  const body = document.body;
  return {
    width: innerWidth,
    height: innerHeight,
    scrollHeight: Math.max(
      root.scrollHeight,
      body?.scrollHeight || 0,
      root.offsetHeight,
    ),
    scrollY,
  };
}

function hideOverlays() {
  document.querySelectorAll('img[loading="lazy"]').forEach((image) => {
    image.loading = 'eager';
  });
  document.documentElement.style.setProperty('scroll-behavior', 'auto', 'important');
  document.querySelectorAll('body *').forEach((element) => {
    const position = getComputedStyle(element).position;
    if (position !== 'fixed' && position !== 'sticky') return;
    if (element.dataset.wcHidden) return;
    element.dataset.wcHidden = '1';
    element.dataset.wcVis = element.style.visibility;
    element.style.setProperty('visibility', 'hidden', 'important');
  });
}

function restoreOverlays(originalScrollY) {
  document.querySelectorAll('[data-wc-hidden]').forEach((element) => {
    const previous = element.dataset.wcVis;
    element.style.removeProperty('visibility');
    if (previous) element.style.visibility = previous;
    delete element.dataset.wcHidden;
    delete element.dataset.wcVis;
  });
  document.documentElement.style.removeProperty('scroll-behavior');
  scrollTo(0, originalScrollY);
}

async function scrollToY(tabId, y) {
  const actualY = await runInPage(
    tabId,
    (position) => {
      scrollTo(0, position);
      return scrollY;
    },
    [y],
  );
  await wait(SCROLL_SETTLE_MS);
  return actualY;
}

async function captureSlices(tabId, windowId, page) {
  const shots = [];
  const viewport = Math.max(page.height, 1);
  const maxShots = Math.ceil(page.scrollHeight / viewport) + 3;
  let nextY = 0;
  let lastScrollY = -1;

  while (shots.length < maxShots) {
    const scrollY = await scrollToY(tabId, nextY);
    if (scrollY === lastScrollY && shots.length > 0) break;
    lastScrollY = scrollY;
    notifyProgress(`正在截取第 ${shots.length + 1} 屏…`);
    await chrome.tabs.update(tabId, { active: true });
    await wait(CAPTURE_INTERVAL_MS);
    shots.push({
      dataUrl: await chrome.tabs.captureVisibleTab(windowId, { format: 'png' }),
      scrollY,
    });
    if (scrollY + viewport >= page.scrollHeight - 1) break;
    nextY = scrollY + viewport;
  }

  return shots;
}

async function stitchShots(shots, page) {
  const first = await createImageBitmap(await (await fetch(shots[0].dataUrl)).blob());
  const scale = first.width / page.width;
  const canvas = new OffscreenCanvas(first.width, Math.ceil(page.scrollHeight * scale));
  const context = canvas.getContext('2d');

  for (let index = 0; index < shots.length; index += 1) {
    const image =
      index === 0 ? first : await createImageBitmap(await (await fetch(shots[index].dataUrl)).blob());
    context.drawImage(image, 0, Math.round(shots[index].scrollY * scale));
    image.close();
  }

  return canvas.convertToBlob({ type: 'image/png' });
}

async function captureFullPage({ tabId, windowId, title }) {
  if (!tabId) throw new Error('未找到当前页面。');
  const tab = await chrome.tabs.get(tabId);
  assertCapturable(tab);
  const targetWindowId = windowId || tab.windowId;
  if (!targetWindowId) throw new Error('未找到当前窗口。');

  const originalScrollY = await runInPage(tabId, () => scrollY);

  try {
    notifyProgress('正在准备页面…');
    await runInPage(tabId, hideOverlays);
    const page = await runInPage(tabId, readPageMetrics);
    if (!page?.width || !page?.height || !page.scrollHeight) {
      throw new Error('无法读取页面尺寸。');
    }

    const shots = await captureSlices(tabId, targetWindowId, page);
    if (!shots.length) throw new Error('没有截取到任何画面。');

    notifyProgress('正在拼接整页截图…');
    const blob = await stitchShots(shots, page);
    const stashId = `screenshot-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await stashBlob(stashId, blob);
    return {
      message: '整页截图已保存到下载文件夹。',
      stashId,
      filename: `${cleanFilename(title || tab.title, '网页截图')}.png`,
    };
  } finally {
    await runInPage(tabId, restoreOverlays, [originalScrollY]).catch(() => {});
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type !== 'CAPTURE_FULL_PAGE') return;
  captureFullPage(message)
    .then(sendResponse)
    .catch((error) => sendResponse({ message: `截图失败：${error.message}`, error: true }));
  return true;
});
