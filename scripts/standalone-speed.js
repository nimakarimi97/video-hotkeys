// Extension-free fallback: paste in DevTools console (F12 / Cmd+Opt+I) of the
// course window, or save as a bookmarklet. Keys: ] faster, [ slower, \ reset,
// ArrowRight/ArrowLeft seek 10s, Shift+Arrow seek 30s. Walks iframes and open shadow roots.
(() => {
  if (window.__vhStandalone) return;
  window.__vhStandalone = true;

  const collect = (root, out = []) => {
    root.querySelectorAll('video').forEach((v) => out.push(v));
    root.querySelectorAll('*').forEach((el) => {
      if (el.shadowRoot) collect(el.shadowRoot, out);
      if (el.tagName === 'IFRAME') {
        try { if (el.contentDocument) collect(el.contentDocument, out); } catch (e) {}
      }
    });
    return out;
  };

  const pick = () => {
    const vids = collect(document);
    return vids.find((v) => !v.paused) || vids[0];
  };

  const handler = (e) => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) || e.target?.isContentEditable) return;
    const v = pick();
    if (!v) return;
    let handled = true;
    if (e.key === ']') v.playbackRate = Math.min(16, +(v.playbackRate + 0.25).toFixed(2));
    else if (e.key === '[') v.playbackRate = Math.max(0.0625, +(v.playbackRate - 0.25).toFixed(2));
    else if (e.key === '\\') v.playbackRate = 1;
    else if (e.key === 'ArrowRight') v.currentTime += e.shiftKey ? 30 : 10;
    else if (e.key === 'ArrowLeft') v.currentTime -= e.shiftKey ? 30 : 10;
    else handled = false;
    if (handled) e.preventDefault();
  };

  const attach = (win) => {
    try { win.addEventListener('keydown', handler, true); } catch (e) {}
  };
  attach(window);
  collect(document); // warm-up
  document.querySelectorAll('iframe').forEach((f) => {
    try { attach(f.contentWindow); } catch (e) {}
  });
  console.log('Video Hotkeys standalone active');
})();
