export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const DB_NAME = 'web-collector';
const STORE_NAME = 'blobs';

export function cleanFilename(value, fallback = '网页内容') {
  return (value || fallback).replace(/[\\/:*?"<>|]/g, '-').slice(0, 80);
}

export function isCapturableUrl(url = '') {
  return /^(https?|file|ftp|blob):/i.test(url);
}

export function assertCapturable(tab) {
  if (!tab?.id) throw new Error('未找到当前标签页。');
  if (!isCapturableUrl(tab.url)) {
    throw new Error('当前页面无法收纳。请打开普通网页后再试。');
  }
}

export async function currentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  assertCapturable(tab);
  return tab;
}

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function stashBlob(id, blob) {
  const db = await openDb();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.objectStore(STORE_NAME).put(blob, id);
    });
  } finally {
    db.close();
  }
}

export async function takeBlob(id) {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const getRequest = store.get(id);
      getRequest.onsuccess = () => resolve(getRequest.result);
      getRequest.onerror = () => reject(getRequest.error);
      store.delete(id);
    });
  } finally {
    db.close();
  }
}

export async function downloadFile({ blob, filename }) {
  if (typeof URL?.createObjectURL !== 'function') {
    throw new Error('当前页面无法创建下载地址。');
  }
  if (!chrome.downloads?.download) {
    throw new Error('当前页面无法调用下载接口。');
  }

  const url = URL.createObjectURL(blob);
  try {
    const downloadId = await chrome.downloads.download({ url, filename, saveAs: false });
    const finished = new Promise((resolve) => {
      const onChanged = (delta) => {
        if (delta.id !== downloadId) return;
        const state = delta.state?.current;
        if (state === 'complete' || state === 'interrupted') {
          chrome.downloads.onChanged.removeListener(onChanged);
          resolve();
        }
      };
      chrome.downloads.onChanged.addListener(onChanged);
    });
    await Promise.race([finished, wait(120000)]);
  } finally {
    URL.revokeObjectURL(url);
  }
}
