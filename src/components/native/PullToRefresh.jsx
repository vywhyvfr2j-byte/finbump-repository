import React, { useEffect, useRef, useState } from 'react';
import { isNativeApp } from '@/lib/nativeApp';

// How far the thumb has to drag before letting go refreshes, and the point the
// indicator stops following. Both in px, damped by half so the gesture feels
// like the platform's own refresh control rather than a 1:1 drag.
const THRESHOLD = 64;
const MAX_PULL = 96;

// A vertical scroller between the thumb and the page (a message list, a notes
// box, a scrolling picker) keeps its own gesture — only the page itself pulls.
function insideScroller(node) {
  let el = node instanceof Element ? node : null;
  while (el && el !== document.body) {
    const overflowY = window.getComputedStyle(el).overflowY;
    if (/(auto|scroll)/.test(overflowY) && el.scrollHeight > el.clientHeight + 1) return true;
    el = el.parentElement;
  }
  return false;
}

// Store app only: pull the page down at the top to re-read it. On the website
// this renders its children untouched, with no listeners and no DOM of its own,
// so nothing about the web experience changes.
export default function PullToRefresh({ onRefresh, children }) {
  const [native] = useState(isNativeApp);
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const startY = useRef(null);
  const startX = useRef(0);
  const pullRef = useRef(0);
  const busyRef = useRef(false);

  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);

  useEffect(() => {
    if (!native || !onRefresh) return;

    const reset = () => {
      startY.current = null;
      pullRef.current = 0;
      setPull(0);
    };

    const handleStart = (event) => {
      if (busyRef.current || event.touches.length !== 1) return;
      if (window.scrollY > 0) return;
      if (insideScroller(event.target)) return;
      startY.current = event.touches[0].clientY;
      startX.current = event.touches[0].clientX;
    };

    const handleMove = (event) => {
      if (startY.current == null) return;
      const touch = event.touches[0];
      const dy = touch.clientY - startY.current;
      const dx = Math.abs(touch.clientX - startX.current);
      // Downward, mostly vertical, and from the very top of the page: anything
      // else is an ordinary scroll and is left alone.
      if (dy <= 0 || dx > Math.abs(dy) || window.scrollY > 0) {
        reset();
        return;
      }
      // The platform's own scrolling and edge behaviour are never suppressed:
      // the indicator simply follows the thumb while the page does what it
      // would do anyway.
      pullRef.current = Math.min(MAX_PULL, dy * 0.5);
      setPull(pullRef.current);
    };

    const handleEnd = async () => {
      const distance = pullRef.current;
      startY.current = null;
      if (distance < THRESHOLD) {
        reset();
        return;
      }
      busyRef.current = true;
      setBusy(true);
      setPull(THRESHOLD);
      try {
        await onRefresh();
      } catch {
        // A failed refresh leaves the screen exactly as it was.
      } finally {
        busyRef.current = false;
        setBusy(false);
        reset();
      }
    };

    window.addEventListener('touchstart', handleStart, { passive: true });
    window.addEventListener('touchmove', handleMove, { passive: true });
    window.addEventListener('touchend', handleEnd);
    window.addEventListener('touchcancel', reset);
    return () => {
      window.removeEventListener('touchstart', handleStart);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
      window.removeEventListener('touchcancel', reset);
    };
  }, [native, onRefresh]);

  if (!native) return children;

  const ready = pull >= THRESHOLD;
  return (
    <>
      {/* Above the content, never a touch target: the page underneath keeps
          scrolling and the fixed tab bar is untouched. */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center"
        style={{
          paddingTop: 'calc(env(safe-area-inset-top) + 6px)',
          opacity: Math.min(1, pull / THRESHOLD),
        }}
        aria-hidden={!busy && !ready}
      >
        <span className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium shadow-card">
          {busy ? 'Refreshing…' : ready ? 'Release to refresh' : 'Pull to refresh'}
        </span>
      </div>
      {children}
    </>
  );
}