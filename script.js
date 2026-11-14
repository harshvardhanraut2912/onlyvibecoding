(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // custom cursor
  const cur = document.querySelector('.cursor');
  let cx = 0, cy = 0, tx = 0, ty = 0;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (cur && finePointer && !reduce) {
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
    (function loop() {
      cx += (tx - cx) * .22; cy += (ty - cy) * .22;
      cur.style.transform = `translate(${cx - 9}px,${cy - 9}px)`;
      requestAnimationFrame(loop);
    })();
  } else if (cur) cur.hidden = true;
  if (cur && finePointer) document.querySelectorAll('a,.btn,[data-drag]').forEach(el => {
    el.addEventListener('pointerenter', () => cur.classList.add('big'));
    el.addEventListener('pointerleave', () => cur.classList.remove('big'));
  });

  // draggable stickers (mouse + touch)
  document.querySelectorAll('[data-drag]').forEach(el => {
    let sx, sy, ox, oy;
    el.addEventListener('pointerdown', e => {
      el.setPointerCapture(e.pointerId); el.classList.add('drag');
      const r = el.getBoundingClientRect(), p = el.offsetParent.getBoundingClientRect();
      el.style.left = r.left - p.left + 'px'; el.style.top = r.top - p.top + 'px';
      el.style.right = el.style.bottom = 'auto';
      sx = e.clientX; sy = e.clientY; ox = r.left - p.left; oy = r.top - p.top;
    });
    el.addEventListener('pointermove', e => {
      if (!el.classList.contains('drag')) return;
      el.style.left = ox + e.clientX - sx + 'px'; el.style.top = oy + e.clientY - sy + 'px';
    });
    ['pointerup', 'pointercancel'].forEach(t => el.addEventListener(t, () => el.classList.remove('drag')));
  });

  // blob leans toward the cursor
  const blob = document.getElementById('blob');
  if (blob && !reduce) {
    addEventListener('pointermove', e => {
      const x = (e.clientX / innerWidth - .5) * 24, y = (e.clientY / innerHeight - .5) * 24;
      blob.style.transform = `translate(${x}px,${y}px)`;
    });
  }
})();

// part 2: scroll reveals, tilt cards, count-up
(() => {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
    e.target.querySelectorAll('[data-count]').forEach(n => {
      const t = +n.dataset.count; let v = 0;
      const id = setInterval(() => { n.textContent = ++v; if (v >= t) clearInterval(id); }, 80);
    });
  }), { threshold: .15 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('.tilt').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - .5) * 8}deg) rotateX(${-((e.clientY - r.top) / r.height - .5) * 8}deg)`;
    });
    c.addEventListener('pointerleave', () => c.style.transform = '');
  });
})();

// part 2b: progress bar, active nav, idea wall, timeline fill
(() => {
  const bar = document.getElementById('progress'), fill = document.getElementById('railFill'), tl = document.getElementById('timeline');
  const onScroll = () => {
    const m = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`;
    if (tl) { const r = tl.getBoundingClientRect(); fill.style.height = Math.max(0, Math.min(1, (innerHeight * .65 - r.top) / r.height)) * 100 + '%'; }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const links = [...document.querySelectorAll('.nav nav>a[href^="#"]:not(.btn)')];
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = document.querySelector(a.getAttribute('href')); s && so.observe(s); });

  // idea wall
  const wall = document.getElementById('wall'), legend = document.getElementById('legend'), cnt = document.getElementById('ideaCount');
  const ST = ['idea', 'building', 'shipped', 'killed'], KEY = 'vibe.wall.v1';
  const seed = [
    { t: 'Restaurant system', s: 'building', x: 6, y: 12, r: -3 },
    { t: 'Campus notes swap', s: 'idea', x: 34, y: 46, r: 4 },
    { t: 'Study-group matcher', s: 'idea', x: 58, y: 8, r: -2 },
    { t: 'Print-shop queue', s: 'idea', x: 76, y: 44, r: 5 }
  ];
  let notes; try { notes = JSON.parse(localStorage.getItem(KEY)) || seed; } catch { notes = seed; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch {} };
  let filter = null;
  const render = () => {
    wall.innerHTML = '';
    notes.forEach((n, i) => {
      const el = document.createElement('div');
      el.className = `note st-${n.s}` + (filter && filter !== n.s ? ' dim' : '');
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', `${n.t}. Status: ${n.s}. Press Enter or Space to change status. Use arrow keys to move.`);
      el.style.left = n.x + '%'; el.style.top = n.y + '%'; el.style.rotate = n.r + 'deg';
      el.innerHTML = `<small></small><span></span>`;
      el.firstChild.textContent = n.s; el.lastChild.textContent = n.t;
      let sx, sy, moved, ox, oy;
      el.addEventListener('keydown', e => {
        if (['Enter',' '].includes(e.key)) { e.preventDefault(); n.s = ST[(ST.indexOf(n.s) + 1) % 4]; save(); render(); const next = wall.children[i]; next && next.focus(); }
        if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
          e.preventDefault(); const step = e.shiftKey ? 5 : 1;
          if (e.key === 'ArrowLeft') n.x = Math.max(0, n.x-step);
          if (e.key === 'ArrowRight') n.x = Math.min(95, n.x+step);
          if (e.key === 'ArrowUp') n.y = Math.max(0, n.y-step);
          if (e.key === 'ArrowDown') n.y = Math.min(90, n.y+step);
          save(); render(); wall.children[i]?.focus();
        }
      });
      el.addEventListener('pointerdown', e => {
        el.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; moved = false;
        ox = el.offsetLeft; oy = el.offsetTop; el.classList.add('drag'); el.style.zIndex = 9;
      });
      el.addEventListener('pointermove', e => {
        if (!el.classList.contains('drag')) return;
        const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
        const nx = Math.max(0, Math.min(wall.clientWidth - el.offsetWidth, ox + dx)), ny = Math.max(0, Math.min(wall.clientHeight - el.offsetHeight, oy + dy));
        el.style.left = nx + 'px'; el.style.top = ny + 'px';
        n.x = nx / wall.clientWidth * 100; n.y = ny / wall.clientHeight * 100;
      });
      const end = () => {
        if (!el.classList.contains('drag')) return; el.classList.remove('drag');
        if (!moved) { n.s = ST[(ST.indexOf(n.s) + 1) % 4]; save(); render(); } else save();
      };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', () => el.classList.remove('drag'));
      wall.appendChild(el);
    });
    legend.innerHTML = ST.map(s => `<span data-s="${s}" class="${filter === s ? 'on' : ''}">${s} &middot; ${notes.filter(n => n.s === s).length}</span>`).join('');
    if (cnt) { cnt.dataset.count = notes.length; if (cnt.textContent !== '0') cnt.textContent = notes.length; }
  };
  legend.addEventListener('click', e => { const s = e.target.dataset.s; if (!s) return; filter = filter === s ? null : s; render(); });
  document.getElementById('stick').addEventListener('submit', e => {
    e.preventDefault(); const inp = document.getElementById('stickText'), t = inp.value.trim(); if (!t) return;
    notes.push({ t, s: 'idea', x: 5 + Math.random() * 65, y: 5 + Math.random() * 55, r: Math.round(Math.random() * 10 - 5) });
    inp.value = ''; save(); render();
  });
  render();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const wallObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { wall.classList.add('notes-enter'); wallObserver.disconnect(); }
    }), { threshold: .15 });
    wallObserver.observe(wall);
  }
})();

// part 3: theme toggle, now-building typing line + IST clock
(() => {
  const root = document.documentElement, btn = document.getElementById('theme');
  // Bright by default; dark only when the visitor picks it with the toggle.
  if (!root.dataset.theme) root.dataset.theme = 'light';
  btn && btn.addEventListener('click', () => {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t; try { localStorage.setItem('vibe.theme', t); } catch {}
  });

  const lines = ['small ideas, shipped with care.', 'learning by building in public.', 'more projects soon...'];
  const el = document.getElementById('nowline'); let li = 0, ci = 0, del = false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (el && reduce) el.textContent = lines[0];
  else if (el) (function tick() {
    const s = lines[li];
    el.textContent = s.slice(0, ci);
    if (!del && ci === s.length) { del = true; return setTimeout(tick, 1800); }
    if (del && ci === 0) { del = false; li = (li + 1) % lines.length; }
    ci += del ? -1 : 1; setTimeout(tick, del ? 25 : 55);
  })();

  const clk = document.getElementById('nowclock');
  const upd = () => { clk && (clk.textContent = 'PICT, Pune · ' + new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) + ' IST'); };
  upd(); setInterval(upd, 30000);
})();

// Part 3: idea submission (Formspree endpoint is intentionally a single owner-configured constant).
(() => {
  const form = document.getElementById('ideaSubmit');
  if (!form) return;
  const ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';
  const idea = document.getElementById('submittedIdea');
  const count = document.getElementById('ideaChars');
  const status = document.getElementById('ideaStatus');
  const button = document.getElementById('ideaSend');
  idea.addEventListener('input', () => { count.textContent = idea.value.length; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.className = 'form-status'; status.textContent = '';
    if (!idea.value.trim()) { status.classList.add('error'); status.textContent = 'Add your idea before sending.'; idea.focus(); return; }
    if (idea.value.length > 280) { status.classList.add('error'); status.textContent = 'Keep your idea to 280 characters or fewer.'; idea.focus(); return; }
    const data = new FormData(form);
    const emailField = form.querySelector('input[type="email"]');
    if (emailField.value && !emailField.checkValidity()) {
      status.classList.add('error'); status.textContent = 'That email address does not look right. Check it or leave the field blank.'; emailField.focus(); return;
    }
    if (String(data.get('_gotcha') || '').trim()) return;
    if (ENDPOINT.includes('YOUR_FORM_ID')) {
      status.classList.add('error');
      status.textContent = 'The idea inbox is not connected yet. Please use “Say hi” while the owner adds the Formspree form ID.';
      return;
    }
    button.disabled = true; button.querySelector('span').textContent = 'Sending…';
    status.textContent = 'Sending your idea…';
    try {
      const response = await fetch(ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('The form service did not accept the message.');
      form.reset(); count.textContent = '0';
      status.className = 'form-status success'; status.textContent = 'Idea received. Thanks for sharing it!';
    } catch (err) {
      status.className = 'form-status error';
      status.textContent = 'Your idea could not be sent right now. Please try again, or use “Say hi” instead.';
    } finally {
      button.disabled = false; button.querySelector('span').textContent = 'Send idea';
    }
  });
})();


// part 4: smooth + cute layer (nav settle, staggered reveals, parallax doodles, sparkles, bursts)
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // nav settles after a little scroll
  const nav = document.querySelector('.nav');
  const setNav = () => nav && nav.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', setNav, { passive: true }); setNav();

  // stagger siblings as they reveal; clear the delay afterwards so hover stays instant
  if (!reduce) {
    const stag = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; stag.unobserve(el);
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
      const d = Math.min(sibs.indexOf(el), 5) * 90;
      if (d) { el.style.transitionDelay = d + 'ms'; setTimeout(() => el.style.transitionDelay = '', d + 1000); }
    }), { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(el => stag.observe(el));
  }

  // one shared rAF loop: floaties + orbs ease toward their target (pointer + scroll)
  const floats = [...document.querySelectorAll('.fl')], orbs = [...document.querySelectorAll('.orbs i')];
  if (!reduce && (floats.length || orbs.length)) {
    let px = 0, py = 0, cx = 0, cy = 0, cs = 0, ts = scrollY, idle = 0;
    if (fine) addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; idle = 0; }, { passive: true });
    addEventListener('scroll', () => { ts = scrollY; idle = 0; }, { passive: true });
    (function loop() {
      cx += (px - cx) * .07; cy += (py - cy) * .07; cs += (ts - cs) * .08;
      if (idle++ < 90) {
        floats.forEach(f => {
          const d = +f.dataset.depth || .5;
          f.style.transform = `translate3d(${cx * -34 * d}px,${cy * -26 * d - cs * .06 * d}px,0)`;
        });
        orbs.forEach((o, i) => { o.style.transform = `translate3d(${cx * 40 * (i + 1) * .5}px,${-cs * .04 * (i + 1) + cy * 30}px,0)`; });
      }
      requestAnimationFrame(loop);
    })();
  }

  if (reduce) return;
  const GLYPHS = ['\u2726', '\u2665', '\u273F', '\u2605'], COLORS = ['#D97757', '#F2C94C', '#788C5D', '#6A9BCC', '#E58FA3', '#9d84d6'];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // sparkle trail (mouse only, throttled by distance)
  if (fine) {
    let lx = -99, ly = -99, live = 0;
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      if (Math.hypot(e.clientX - lx, e.clientY - ly) < 38 || live > 18) return;
      lx = e.clientX; ly = e.clientY; live++;
      const s = document.createElement('span');
      s.className = 'sparkle'; s.textContent = pick(GLYPHS); s.style.color = pick(COLORS);
      s.style.left = lx + 'px'; s.style.top = ly + 'px';
      s.style.setProperty('--dx', (Math.random() * 30 - 15) + 'px'); s.style.setProperty('--dy', (18 + Math.random() * 22) + 'px'); s.style.setProperty('--rot', (Math.random() * 180 - 90) + 'deg');
      s.style.fontSize = (11 + Math.random() * 9) + 'px';
      s.addEventListener('animationend', () => { s.remove(); live--; });
      document.body.appendChild(s);
    }, { passive: true });
  }

  // little burst of hearts and stars
  const burst = (x, y, n = 8) => {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span'), a = Math.PI * 2 * i / n + Math.random() * .6, r = 46 + Math.random() * 44;
      s.className = 'burst'; s.textContent = pick(GLYPHS); s.style.color = pick(COLORS);
      s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(a) * r + 'px'); s.style.setProperty('--dy', Math.sin(a) * r - 16 + 'px'); s.style.setProperty('--rot', (Math.random() * 120 - 60) + 'deg');
      s.addEventListener('animationend', () => s.remove());
      document.body.appendChild(s);
    }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('.btn-clay, #stick .btn');
    if (b) burst(e.clientX || b.getBoundingClientRect().left + 20, e.clientY || b.getBoundingClientRect().top + 10, 7);
  });
  // celebrate when the idea form reports success
  const st = document.getElementById('ideaStatus');
  if (st) new MutationObserver(() => {
    if (st.classList.contains('success')) { const r = st.getBoundingClientRect(); burst(r.left + 40, r.top + 10, 12); }
  }).observe(st, { attributes: true, attributeFilter: ['class'] });
})();
