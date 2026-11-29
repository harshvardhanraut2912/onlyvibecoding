// AdSense: one shared loader for every page that uses project.js
(() => {
  if (document.querySelector('script[src*="adsbygoogle.js"]')) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3038438264034747';
  s.crossOrigin = 'anonymous';
  document.head.appendChild(s);
})();

(() => {
  const root = document.documentElement;
  const btn = document.getElementById('theme');
  if (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches && !localStorage.getItem('vibe.theme')) root.dataset.theme = 'dark';
  btn?.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = theme;
    try { localStorage.setItem('vibe.theme', theme); } catch {}
  });
  const bar = document.getElementById('progress');
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', update, { passive: true }); update();
  const cursor = document.querySelector('.cursor');
  if (cursor && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let x = 0, y = 0, tx = 0, ty = 0;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
    const move = () => { x += (tx-x)*.22; y += (ty-y)*.22; cursor.style.transform = `translate(${x-9}px,${y-9}px)`; requestAnimationFrame(move); };
    move();
    document.querySelectorAll('a,button').forEach(el => {
      el.addEventListener('pointerenter', () => cursor.classList.add('big'));
      el.addEventListener('pointerleave', () => cursor.classList.remove('big'));
    });
  } else if (cursor) cursor.hidden = true;
})();
