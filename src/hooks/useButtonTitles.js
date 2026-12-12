import { useEffect } from 'react';

/**
 * Scans the DOM for <button> elements and sets a native `title` attribute
 * from the button's visible text content, so users can hover to read the
 * full label (especially helpful when text is truncated).
 * Skips buttons that already have an explicit title (e.g. the Button
 * component, which derives one at render time).
 *
 * The scan is batched and runs when the browser is idle. Reading textContent
 * and querying a freshly inserted subtree forces layout, so doing it inside
 * every mutation callback — on every render of a long list — was main-thread
 * work that competed with the screen the member was waiting for.
 */
export function useButtonTitles() {
  useEffect(() => {
    const setTitle = (el) => {
      if (!el || el.tagName !== 'BUTTON') return;
      if (el.hasAttribute('title')) return;
      const text = (el.textContent || '').trim();
      if (text) el.setAttribute('title', text);
    };

    const scan = (root) => {
      if (!root || !root.querySelectorAll) return;
      root.querySelectorAll('button').forEach(setTitle);
    };

    scan(document);

    const pending = new Set();
    let scheduled = false;

    const flush = () => {
      scheduled = false;
      pending.forEach((node) => {
        setTitle(node);
        scan(node);
      });
      pending.clear();
    };

    const idle = window.requestIdleCallback || ((fn) => window.setTimeout(fn, 200));
    const schedule = (node) => {
      pending.add(node);
      if (scheduled) return;
      scheduled = true;
      idle(flush, { timeout: 1000 });
    };

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (node.nodeType === 1) schedule(node);
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      pending.clear();
    };
  }, []);
}