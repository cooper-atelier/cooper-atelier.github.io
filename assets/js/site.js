/* ==========================================================================
   site.js — interaction layer (no dependencies)
   header state · reveal · scramble · filters · lightbox · cursor · transitions
   ========================================================================== */
(() => {
  const doc = document;
  const root = doc.documentElement;
  root.classList.remove('no-js');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (sel, ctx = doc) => ctx.querySelector(sel);
  const $$ = (sel, ctx = doc) => Array.from(ctx.querySelectorAll(sel));

  /* ------------------------------ header -------------------------------- */
  const header = $('#site-header');
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    const max = doc.documentElement.scrollHeight - window.innerHeight;
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      const menuOpen = doc.body.classList.contains('menu-open');
      const goingDown = y > lastY + 6 && y > 320;
      header.classList.toggle('is-hidden', goingDown && !menuOpen);
    }
    root.style.setProperty('--progress', max > 0 ? Math.min(1, Math.max(0, y / max)).toFixed(4) : 0);
    root.style.setProperty('--hero-y', reduceMotion ? '0px' : `${Math.min(y, window.innerHeight) * 0.16}px`);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------------------- mobile menu ------------------------------ */
  const toggle = $('.menu-toggle');
  const menu = $('#mobile-menu');
  if (toggle && menu) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      doc.body.classList.toggle('menu-open', open);
      doc.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(() => menu.classList.add('is-open'));
      } else {
        menu.classList.remove('is-open');
        setTimeout(() => { if (!doc.body.classList.contains('menu-open')) menu.hidden = true; }, 400);
      }
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && doc.body.classList.contains('menu-open')) { setOpen(false); toggle.focus(); } });
  }

  /* ------------------------------ reveal --------------------------------- */
  const revealTargets = $$('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    revealTargets.forEach((el) => io.observe(el));
  }

  /* --------------------- scramble: titles resolve out of glyphs ----------- */
  const GLYPHS = '∑∫π∂∞√≈≡⟨⟩⊕⊗∆λΩφψξ';
  const scramble = (el) => {
    if (reduceMotion) return;
    const original = el.dataset.text || el.textContent;
    el.dataset.text = original;
    const chars = Array.from(original);
    const fixed = chars.map((c) => (/\s/.test(c) ? c : ''));
    const start = performance.now() + Number(el.dataset.delay || 0);
    const duration = 620 + chars.length * 28;
    el.style.display = 'inline-block';
    el.style.minWidth = `${el.offsetWidth}px`;
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - start) / duration));
      const settled = Math.floor(p * chars.length);
      let out = '';
      for (let i = 0; i < chars.length; i++) {
        if (i < settled || /\s/.test(chars[i])) out += chars[i];
        else if (now < start) out += chars[i];
        else out += fixed[i] || GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(tick);
      else { el.textContent = original; el.style.minWidth = ''; el.style.display = ''; }
    };
    requestAnimationFrame(tick);
  };
  const scrambleTargets = $$('[data-scramble]');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const sio = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          scramble(entry.target);
          sio.unobserve(entry.target);
        }
      },
      { threshold: 0.4 }
    );
    scrambleTargets.forEach((el) => sio.observe(el));
  }

  /* ------------------------------ filters -------------------------------- */
  const filterBar = $('[data-filter-target]');
  if (filterBar) {
    const chips = $$('.chip', $('.filters') || doc);
    chips.forEach((chip) =>
      chip.addEventListener('click', () => {
        const f = chip.dataset.filter;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        $$('.project-row', filterBar).forEach((row) => {
          const show = f === 'all' || row.dataset.status === f;
          row.hidden = !show;
          if (show) { row.classList.remove('is-in'); void row.offsetWidth; row.classList.add('is-in'); }
        });
      })
    );
  }

  /* ------------------------------ lightbox ------------------------------- */
  const items = $$('[data-lightbox-item]');
  if (items.length) {
    const SVG = {
      close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
      prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
      next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    };
    const lb = doc.createElement('div');
    lb.className = 'lightbox';
    lb.hidden = true;
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Image viewer');
    lb.innerHTML = `
      <div class="lightbox-stage">
        <img class="lightbox-img" alt="">
        <button class="lb-btn lightbox-close" type="button" aria-label="Close">${SVG.close}</button>
      </div>
      <div class="lightbox-bar">
        <p class="lightbox-caption"></p>
        <p class="lightbox-count"></p>
        <div class="lightbox-controls">
          <button class="lb-btn" type="button" data-lb="prev" aria-label="Previous image">${SVG.prev}</button>
          <button class="lb-btn" type="button" data-lb="next" aria-label="Next image">${SVG.next}</button>
        </div>
      </div>`;
    doc.body.appendChild(lb);
    const imgEl = $('.lightbox-img', lb);
    const capEl = $('.lightbox-caption', lb);
    const countEl = $('.lightbox-count', lb);
    const closeBtn = $('.lightbox-close', lb);
    let index = 0;
    let lastFocus = null;

    const show = (i) => {
      index = (i + items.length) % items.length;
      const item = items[index];
      imgEl.classList.add('is-loading');
      imgEl.src = item.dataset.full;
      imgEl.alt = item.dataset.caption || '';
      capEl.textContent = item.dataset.caption || '';
      countEl.textContent = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    };
    imgEl.addEventListener('load', () => imgEl.classList.remove('is-loading'));

    const open = (i) => {
      lastFocus = doc.activeElement;
      show(i);
      lb.hidden = false;
      requestAnimationFrame(() => lb.classList.add('is-open'));
      doc.body.style.overflow = 'hidden';
      closeBtn.focus({ preventScroll: true });
    };
    const close = () => {
      lb.classList.remove('is-open');
      doc.body.style.overflow = '';
      setTimeout(() => { lb.hidden = true; imgEl.removeAttribute('src'); }, 350);
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };

    items.forEach((item, i) => item.addEventListener('click', () => open(i)));
    closeBtn.addEventListener('click', close);
    $('[data-lb="prev"]', lb).addEventListener('click', () => show(index - 1));
    $('[data-lb="next"]', lb).addEventListener('click', () => show(index + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lightbox-stage')) close(); });
    doc.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
    let touchX = null;
    lb.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (touchX == null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      touchX = null;
    }, { passive: true });
  }

  /* ---------------------------- magnetic buttons -------------------------- */
  if (finePointer && !reduceMotion) {
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * 0.18}px, ${(e.clientY - (r.top + r.height / 2)) * 0.28}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ------------------------------ cursor ring ----------------------------- */
  if (finePointer && !reduceMotion) {
    const ring = doc.createElement('div');
    ring.className = 'cursor-ring';
    doc.body.appendChild(ring);
    let tx = -100, ty = -100, cx = -100, cy = -100;
    let visible = false;
    doc.addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!visible) { visible = true; cx = tx; cy = ty; ring.classList.add('is-on'); }
      const hover = e.target.closest && e.target.closest('a, button, summary, [data-lightbox-item]');
      ring.classList.toggle('is-hover', Boolean(hover));
    }, { passive: true });
    doc.addEventListener('pointerleave', () => { visible = false; ring.classList.remove('is-on'); });
    const loop = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      ring.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* --------------------------- page transitions --------------------------- */
  if (!reduceMotion) {
    doc.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (a.target === '_blank' || a.hasAttribute('download') || a.dataset.noTransition != null) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // same page (hash or reload)
      e.preventDefault();
      doc.body.classList.add('is-leaving');
      setTimeout(() => { location.href = a.href; }, 380);
    });
    window.addEventListener('pageshow', (e) => { if (e.persisted) doc.body.classList.remove('is-leaving'); });
  }
})();
