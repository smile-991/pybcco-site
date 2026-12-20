import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

// Sections above the target can grow as lazy chunks, images and fonts arrive.
// Reposition only until the visitor takes control of the page.
function followAnchor(hash: string) {
  let id = hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    // A literal percent sign can be part of an element ID.
  }

  const controller = new AbortController();
  const { signal } = controller;
  let frame = 0;

  function align() {
    const target = document.getElementById(id);
    if (!target || !target.getClientRects().length) return;
    const header = document.querySelector("header");
    const headerHeight = header?.getBoundingClientRect().height ?? 0;
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const offset = Math.max(headerHeight, margin);
    const delta = target.getBoundingClientRect().top - offset;
    if (Math.abs(delta) > 1) {
      window.scrollTo({ top: Math.max(0, window.scrollY + delta), behavior: "instant" });
    }
  }

  function schedule() {
    if (frame || signal.aborted) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      align();
    });
  }

  const sizes = new ResizeObserver(schedule);
  sizes.observe(document.body);
  const content = new MutationObserver(schedule);
  content.observe(document.body, { childList: true, subtree: true });

  function stop() {
    controller.abort();
    sizes.disconnect();
    content.disconnect();
    cancelAnimationFrame(frame);
  }

  for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    window.addEventListener(event, stop, { capture: true, passive: true, signal });
  }

  schedule();
  return stop;
}

export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation();

  useLayoutEffect(() => {
    if (hash) return followAnchor(hash);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash, key]);

  return null;
}
