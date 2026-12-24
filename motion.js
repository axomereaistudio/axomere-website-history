/* ==========================================================================
   AXOMERE AI STUDIO — Modular Motion, Theme & Pipeline Engine (motion.js v5)
   ========================================================================== */
(() => {
  'use strict';
  const prefersReduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function initThemeToggle() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    const applyTheme = (mode, animate) => {
      const root = document.documentElement;
      if (animate && !prefersReduced) {
        root.classList.add('theme-switching');
        setTimeout(() => root.classList.remove('theme-switching'), 260);
      }
      root.setAttribute('data-theme', mode);
      btn.setAttribute('aria-pressed', String(mode === 'light'));
      btn.setAttribute('aria-label', mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
      btn.title = mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
      if (metaTheme) metaTheme.setAttribute('content', mode === 'light' ? '#f4f7fc' : '#071126');
    };
    applyTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark', false);
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next, true);
      try { localStorage.setItem('axomere-theme', next); } catch (_) {}
    });
  }

  function initScrollChrome() {
    const bar = document.createElement('div');
    bar.className = 'ax-scroll-bar';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    const header = document.querySelector('.site-header');
    const topBtn = document.createElement('button');
    topBtn.type = 'button';
    topBtn.className = 'ax-top-btn';
    topBtn.setAttribute('aria-label', 'Back to top');
    const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ring.setAttribute('viewBox', '0 0 44 44');
    ring.setAttribute('class', 'ax-top-ring');
    ring.setAttribute('aria-hidden', 'true');
    const tr = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    tr.setAttribute('cx', '22'); tr.setAttribute('cy', '22'); tr.setAttribute('r', '19'); tr.setAttribute('class', 'ax-top-track');
    const pg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    pg.setAttribute('cx', '22'); pg.setAttribute('cy', '22'); pg.setAttribute('r', '19'); pg.setAttribute('class', 'ax-top-prog');
    ring.appendChild(tr); ring.appendChild(pg);
    const arrow = document.createElement('span');
    arrow.className = 'ax-top-arrow'; arrow.textContent = '↑';
    topBtn.appendChild(ring); topBtn.appendChild(arrow);
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' }));
    document.body.appendChild(topBtn);

    const CIRC = 2 * Math.PI * 19;
    let rafId = null;
    const sync = () => {
      rafId = null;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const frac = Math.max(0, Math.min(1, y / max));
      document.documentElement.style.setProperty('--page-scroll', frac.toFixed(4));
      pg.style.strokeDashoffset = (CIRC * (1 - frac)).toFixed(2);
      if (header) header.classList.toggle('is-scrolled', y > 36);
      topBtn.classList.toggle('is-visible', y > 360);
    };
    const queue = () => { if (rafId === null) rafId = requestAnimationFrame(sync); };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue, { passive: true });
    sync();

    const spyLinks = Array.from(document.querySelectorAll('#main-nav a[href^="#"]'));
    if (spyLinks.length && 'IntersectionObserver' in window) {
      const linkMap = new Map();
      spyLinks.forEach((a) => {
        const id = a.getAttribute('href').slice(1);
        const sec = id ? document.getElementById(id) : null;
        if (sec) linkMap.set(sec, a);
      });
      const spyObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            spyLinks.forEach((l) => l.classList.remove('is-spy-active'));
            const hit = linkMap.get(entry.target);
            if (hit && !hit.classList.contains('nav-cta')) hit.classList.add('is-spy-active');
          }
        });
      }, { rootMargin: '-32% 0px -56% 0px', threshold: 0 });
      linkMap.forEach((_, sec) => spyObs.observe(sec));
    }
  }

  function initHeroAtmosphere() {
    const hero = document.querySelector('.hero');
    if (hero && finePointer && !prefersReduced) {
      let rafId = null, nextX = 50, nextY = 40;
      hero.addEventListener('pointermove', (e) => {
        const rect = hero.getBoundingClientRect();
        nextX = ((e.clientX - rect.left) / rect.width) * 100;
        nextY = ((e.clientY - rect.top) / rect.height) * 100;
        if (rafId === null) {
          rafId = requestAnimationFrame(() => {
            hero.style.setProperty('--hx', nextX.toFixed(1) + '%');
            hero.style.setProperty('--hy', nextY.toFixed(1) + '%');
            rafId = null;
          });
        }
      }, { passive: true });
    }
    if (finePointer && !prefersReduced) {
      document.querySelectorAll('#hero-flow-card, .price-featured').forEach((el) => {
        el.classList.add('ax-tilt');
        let rafId = null;
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          if (rafId === null) {
            rafId = requestAnimationFrame(() => {
              el.style.setProperty('--ry', (px * 6.5).toFixed(2) + 'deg');
              el.style.setProperty('--rx', (-py * 6.5).toFixed(2) + 'deg');
              rafId = null;
            });
          }
        }, { passive: true });
        el.addEventListener('pointerleave', () => {
          el.style.setProperty('--ry', '0deg');
          el.style.setProperty('--rx', '0deg');
        });
      });
      document.querySelectorAll('.button-primary, .nav-cta').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) * 0.1;
          const dy = (e.clientY - (r.top + r.height / 2)) * 0.12;
          btn.style.setProperty('--mag-x', Math.max(-4, Math.min(4, dx)).toFixed(1) + 'px');
          btn.style.setProperty('--mag-y', Math.max(-3, Math.min(3, dy)).toFixed(1) + 'px');
        }, { passive: true });
        btn.addEventListener('pointerleave', () => {
          btn.style.setProperty('--mag-x', '0px');
          btn.style.setProperty('--mag-y', '0px');
        });
      });
    }
    const heroCard = document.getElementById('hero-flow-card');
    if (heroCard && !prefersReduced) {
      const rows = Array.from(heroCard.querySelectorAll('[data-hero-row]'));
      if (rows.length) {
        let activeIdx = 0;
        const paint = (idx) => rows.forEach((row, i) => {
          const badge = row.querySelector('em');
          const active = i === idx;
          row.classList.toggle('is-active', active);
          if (badge) badge.textContent = active ? (badge.dataset.active || badge.textContent) : (badge.dataset.idle || badge.textContent);
        });
        paint(0);
        setInterval(() => { if (!document.hidden) { activeIdx = (activeIdx + 1) % rows.length; paint(activeIdx); } }, 2100);
      }
    }
    document.querySelectorAll('[data-count-to]').forEach((el) => {
      const target = Number(el.dataset.countTo);
      const suffix = el.dataset.countSuffix || '';
      if (!Number.isFinite(target) || prefersReduced) return;
      const start = performance.now(), dur = 850;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / dur);
        el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target).toLocaleString() + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function initSpotlightCards() {
    const cards = document.querySelectorAll('.service-card, .industry-item, .price-card, .care-card, .faq-item, .svc-detail-card, .cs-flow-step, .cs-meta-card, .cs-check-item, .pipeline-showcase, .hero-metric');
    if (!cards.length) return;
    cards.forEach((c) => c.classList.add('ax-spot-card'));
    if (!finePointer || prefersReduced) return;
    cards.forEach((card) => {
      let rafId = null, x = 0, y = 0;
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        x = e.clientX - rect.left; y = e.clientY - rect.top;
        if (rafId === null) {
          rafId = requestAnimationFrame(() => {
            card.style.setProperty('--mx', x.toFixed(1) + 'px');
            card.style.setProperty('--my', y.toFixed(1) + 'px');
            rafId = null;
          });
        }
      }, { passive: true });
    });
  }

  function initScrollReveals() {
    if (prefersReduced || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('js-ax-motion');
    const targets = document.querySelectorAll('.section-heading, .service-card, .industry-item, .price-card, .care-card, .faq-item, .svc-detail-card, .cs-flow-step, .cs-check-item, .cs-meta-card, .pipeline-showcase, .cs-cta-box');
    if (!targets.length) return;
    targets.forEach((el, idx) => { el.classList.add('ax-reveal'); const d = idx % 4; if (d > 0) el.classList.add('ax-d' + d); });
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -28px 0px' });
    targets.forEach((el) => obs.observe(el));
    setTimeout(() => targets.forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight + 80) el.classList.add('is-visible'); }), 1200);
  }

  function initProcessTimeline() {
    const timeline = document.querySelector('.process-timeline');
    if (!timeline) return;
    const steps = Array.from(timeline.querySelectorAll('.process-step'));
    if (!steps.length) return;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      timeline.style.setProperty('--process-progress', '1');
      steps.forEach((s) => s.classList.add('is-reached'));
      return;
    }
    const markReached = (idx) => steps.forEach((s, i) => { if (i <= idx) s.classList.add('is-reached'); s.classList.toggle('is-current', i === idx); });
    let rafId = null;
    const update = () => {
      rafId = null;
      const rect = timeline.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const progress = Math.max(0, Math.min(1, (vh * 0.86 - rect.top) / (vh * 0.58 + rect.height * 0.55)));
      timeline.style.setProperty('--process-progress', progress.toFixed(3));
      if (progress > 0.04) markReached(Math.min(steps.length - 1, Math.max(0, Math.floor(progress * steps.length))));
    };
    const q = () => { if (rafId === null) rafId = requestAnimationFrame(update); };
    window.addEventListener('scroll', q, { passive: true });
    window.addEventListener('resize', q, { passive: true });
    new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) q(); }, { threshold: 0.05 }).observe(timeline);
    update();
  }

  function initLivePipeline() {
    const root = document.getElementById('axomere-pipeline');
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll('.axp-node'));
    const connectors = Array.from(root.querySelectorAll('.axp-connector'));
    const logLines = Array.from(root.querySelectorAll('.axp-log-line'));
    const runBtn = root.querySelector('#axp-run-btn');
    const angryBtn = root.querySelector('#axp-angry-btn');
    const pauseBtn = root.querySelector('#axp-pause-btn');
    const stateBadge = root.querySelector('#axp-run-state');
    const stateLabel = root.querySelector('#axp-run-state-label');
    const safeguardBox = root.querySelector('#axp-safeguard');
    const safeguardLabel = root.querySelector('#axp-safeguard-label');
    const safeguardText = root.querySelector('#axp-safeguard-text');
    const safeguardHint = root.querySelector('#axp-safeguard-hint');
    const jsonFields = {
      turnstile: root.querySelector('[data-jf="turnstile"]'), db: root.querySelector('[data-jf="db"]'),
      intent: root.querySelector('[data-jf="intent"]'), gate: root.querySelector('[data-jf="gate"]'),
      crm: root.querySelector('[data-jf="crm"]'), email: root.querySelector('[data-jf="email"]'),
    };
    const SCENARIOS = {
      lead: [
        { title: '01 · Incoming Trigger Safeguards', log: '[01] Turnstile token verified', safeguard: 'Server-side Turnstile verification checks token validity, hostname, and action alongside a hidden honeypot, payload byte cap, and strict CORS allow-list before downstream logic executes.', rJ: { turnstile: '"checking..."' }, dJ: { turnstile: '"verified"' }, warn: false },
        { title: '02 · Validation & Logging Safeguards', log: '[02] Payload stored in DB', safeguard: 'Strict schema checks, header/line-break sanitization, and encrypted D1 database backup run first so temporary CRM or email outages never silently drop an enquiry.', rJ: { db: '"writing..."' }, dJ: { db: '"stored"' }, warn: false },
        { title: '03 · AI Classification Safeguards', log: '[03] Intent classified: High-Priority Lead', safeguard: 'Structured JSON output rules, explicit prompt boundaries, and deterministic fallback routing keep malformed model responses from breaking APIs or leaking instructions.', rJ: { intent: '"classifying..."' }, dJ: { intent: '"high_priority_lead"' }, warn: false },
        { title: '04 · Human-in-Control Gate', log: '[04] Human approval gate: Passed', safeguard: 'Quotes, sensitive requests, and binding customer replies pause for explicit human review with a logged approval trail—never unchecked autonomous sending.', rJ: { gate: '"awaiting_review"' }, dJ: { gate: '"passed"' }, warn: false },
        { title: '05 · System Execution Safeguards', log: '[05] CRM synced & confirmation queued', safeguard: 'OAuth 2.0 token caching with single refresh retry, SHA-256 daily email idempotency keys, and 15-minute Cron recovery handle transient failures without duplicates.', rJ: { crm: '"syncing..."', email: '"dispatching..."' }, dJ: { crm: '"synced"', email: '"queued"' }, warn: false },
      ],
      angry: [
        { title: '01 · Incoming Trigger Safeguards', log: '[01] Customer message received & sanitized', safeguard: 'Message passes rate checks, byte limits, and XSS-safe escaping so urgent complaints never break the chat UI or flood internal logs.', rJ: { turnstile: '"verified"' }, dJ: { turnstile: '"verified"' }, warn: false },
        { title: '02 · Validation & Logging Safeguards', log: '[02] Full context logged safely in DB', safeguard: 'The original inquiry and timestamp are stored before classification so nothing is lost if follow-up routing needs manual inspection.', rJ: { db: '"logging..."' }, dJ: { db: '"stored"' }, warn: false },
        { title: '03 · Tone & Urgency Detection', log: '[03] Frustrated tone detected → priority care', safeguard: 'Instead of firing a robotic sales reply, tone rules switch to calm, respectful de-escalation wording and raise a priority escalation flag.', rJ: { intent: '"analyzing_tone..."' }, dJ: { intent: '"priority_care"' }, warn: true },
        { title: '04 · Human-in-Control Gate', log: '[04] Auto-send blocked → Owner WhatsApp alerted', safeguard: 'Angry complaints, refunds, and sensitive disputes pause automatically for direct human review by Shankol—zero defensive or unchecked AI responses.', rJ: { gate: '"paused_for_owner"' }, dJ: { gate: '"human_escalated"' }, warn: true },
        { title: '05 · Calm Resolution & Handoff', log: '[05] Decent reply sent + WhatsApp handoff ready', safeguard: 'Visitor receives a calm, empathetic reply with direct one-click WhatsApp access to the owner (+92 340 131 3333) and CRM ticket logged.', rJ: { crm: '"flagged_urgent"', email: '"handoff_ready"' }, dJ: { crm: '"escalated"', email: '"calm_reply_sent"' }, warn: false },
      ],
    };
    const DEFAULT_SG = 'Hover, focus, or click any node above to pause the live run and inspect the exact reliability safeguards engineered into that stage.';
    const STEP_MS = 740, FLOW_MS = 220;
    let mode = 'lead', currentStep = -1, phase = 'idle', timerId = null, remainingMs = STEP_MS, startedAt = 0;
    let pinnedIdx = null, hoverPaused = false, userPaused = false, hasAutoRun = false;

    const getStages = () => SCENARIOS[mode];
    const setBadge = (st, tx) => { if (stateBadge) stateBadge.dataset.state = st; if (stateLabel) stateLabel.textContent = tx; };
    const setJson = (u, cls) => Object.entries(u).forEach(([k, v]) => { const el = jsonFields[k]; if (el) { el.textContent = v; el.classList.remove('is-ok', 'is-run'); if (cls) el.classList.add(cls); } });
    const resetJson = () => setJson({ turnstile: '"idle"', db: '"standby"', intent: '"pending"', gate: '"waiting"', crm: '"standby"', email: '"standby"' }, '');
    const updateSg = (idx, pin) => {
      const stages = getStages();
      if (idx === null || idx < 0 || idx >= stages.length) {
        safeguardBox.classList.remove('is-pinned'); safeguardLabel.textContent = 'Engineering Safeguards';
        safeguardText.textContent = DEFAULT_SG; safeguardHint.textContent = 'Hover or click a node'; return;
      }
      safeguardBox.classList.toggle('is-pinned', Boolean(pin));
      safeguardLabel.textContent = stages[idx].title; safeguardText.textContent = stages[idx].safeguard;
      safeguardHint.textContent = pin ? 'Pinned · Esc or click again to resume' : 'Paused on inspect';
    };
    const clearT = () => { if (timerId !== null) { clearTimeout(timerId); timerId = null; } };
    const markNode = (i, s) => {
      const n = nodes[i]; if (!n) return; n.classList.remove('is-running', 'is-complete', 'is-warn');
      const p = n.querySelector('.axp-pill');
      if (s === 'running') { n.classList.add('is-running'); if (p) p.textContent = 'Running'; }
      else if (s === 'warn') { n.classList.add('is-warn'); if (p) p.textContent = 'Escalated'; }
      else if (s === 'complete') { n.classList.add('is-complete'); if (p) p.textContent = 'Complete ✓'; }
      else if (p) p.textContent = 'Idle';
    };
    const markLog = (i, s) => {
      const l = logLines[i]; if (!l) return;
      if (l.children[1]) l.children[1].textContent = getStages()[i].log;
      const t = l.querySelector('.axp-log-tag'); l.classList.remove('is-active', 'is-done', 'is-warn');
      if (s === 'running') { l.classList.add('is-active'); if (t) t.textContent = 'running'; }
      else if (s === 'warn') { l.classList.add('is-warn'); if (t) t.textContent = 'gate ⚠'; }
      else if (s === 'complete') { l.classList.add('is-done'); if (t) t.textContent = 'ok ✓'; }
      else if (t) t.textContent = 'idle';
    };
    const markConn = (i, s) => { const c = connectors[i]; if (!c) return; c.classList.remove('is-flowing', 'is-done'); if (s === 'flowing') { void c.offsetWidth; c.classList.add('is-flowing'); } else if (s === 'done') c.classList.add('is-done'); };
    const syncPause = () => { if (!pauseBtn) return; if (phase === 'paused') { pauseBtn.textContent = 'Resume'; pauseBtn.disabled = false; } else if (phase === 'running') { pauseBtn.textContent = 'Pause'; pauseBtn.disabled = false; } else { pauseBtn.textContent = 'Pause'; pauseBtn.disabled = true; } };
    const staticDone = () => { clearT(); const st = getStages(); phase = 'complete'; currentStep = st.length - 1; nodes.forEach((_, i) => markNode(i, st[i].warn ? 'warn' : 'complete')); connectors.forEach((_, i) => markConn(i, 'done')); logLines.forEach((_, i) => { markLog(i, st[i].warn ? 'warn' : 'complete'); setJson(st[i].dJ, 'is-ok'); }); setBadge('complete', mode === 'angry' ? 'Escalated ✓' : 'Complete ✓'); syncPause(); };
    const resetAll = () => { clearT(); nodes.forEach((n, i) => { markNode(i, 'idle'); n.classList.remove('is-inspected'); n.setAttribute('aria-pressed', 'false'); }); connectors.forEach((_, i) => markConn(i, 'idle')); logLines.forEach((_, i) => markLog(i, 'idle')); resetJson(); pinnedIdx = null; hoverPaused = false; userPaused = false; updateSg(null, false); };
    const finishStep = (i) => { const st = getStages()[i]; markNode(i, st.warn ? 'warn' : 'complete'); markLog(i, st.warn ? 'warn' : 'complete'); setJson(st.dJ, 'is-ok'); if (i < connectors.length) markConn(i, 'flowing'); };
    const runStep = (i) => {
      const stages = getStages(); currentStep = i; phase = 'running';
      setBadge('running', (mode === 'angry' ? 'Care ' : 'Step ') + '0' + (i + 1) + ' / 05');
      markNode(i, 'running'); markLog(i, 'running'); setJson(stages[i].rJ, 'is-run');
      if (i > 0) markConn(i - 1, 'done');
      remainingMs = STEP_MS; startedAt = performance.now(); syncPause();
      timerId = setTimeout(() => {
        finishStep(i);
        if (i === stages.length - 1) { phase = 'complete'; setBadge('complete', mode === 'angry' ? 'Escalated ✓' : 'Complete ✓'); syncPause(); timerId = null; return; }
        timerId = setTimeout(() => runStep(i + 1), FLOW_MS);
      }, remainingMs);
    };
    const pauseRun = () => { if (phase !== 'running') return; clearT(); remainingMs = Math.max(120, remainingMs - (performance.now() - startedAt)); phase = 'paused'; setBadge('paused', 'Paused'); syncPause(); };
    const resumeRun = () => {
      if (phase !== 'paused' || userPaused || hoverPaused || pinnedIdx !== null) return;
      const stages = getStages(); if (currentStep < 0 || currentStep >= stages.length) return;
      phase = 'running'; setBadge('running', 'Step 0' + (currentStep + 1) + ' / 05'); startedAt = performance.now(); syncPause();
      timerId = setTimeout(() => {
        finishStep(currentStep);
        if (currentStep === stages.length - 1) { phase = 'complete'; setBadge('complete', mode === 'angry' ? 'Escalated ✓' : 'Complete ✓'); syncPause(); timerId = null; return; }
        timerId = setTimeout(() => runStep(currentStep + 1), FLOW_MS);
      }, remainingMs);
    };
    const launch = (m) => { mode = m || 'lead'; if (prefersReduced) { resetAll(); staticDone(); return; } resetAll(); runStep(0); };

    if (runBtn) runBtn.addEventListener('click', () => launch('lead'));
    if (angryBtn) angryBtn.addEventListener('click', () => launch('angry'));
    if (pauseBtn) pauseBtn.addEventListener('click', () => {
      if (phase === 'running') { userPaused = true; pauseRun(); }
      else if (phase === 'paused') { userPaused = false; pinnedIdx = null; hoverPaused = false; nodes.forEach((n) => { n.classList.remove('is-inspected'); n.setAttribute('aria-pressed', 'false'); }); resumeRun(); }
    });
    nodes.forEach((n, idx) => {
      n.addEventListener('pointerenter', () => { if (pinnedIdx !== null) return; hoverPaused = true; updateSg(idx, false); if (phase === 'running') pauseRun(); });
      n.addEventListener('pointerleave', () => { if (pinnedIdx !== null) return; hoverPaused = false; updateSg(null, false); if (phase === 'paused' && !userPaused) resumeRun(); });
      n.addEventListener('focus', () => { if (pinnedIdx !== null) return; updateSg(idx, false); if (phase === 'running') { hoverPaused = true; pauseRun(); } });
      n.addEventListener('blur', () => { if (pinnedIdx !== null) return; hoverPaused = false; updateSg(null, false); if (phase === 'paused' && !userPaused) resumeRun(); });
      n.addEventListener('click', () => {
        const unpin = pinnedIdx === idx;
        nodes.forEach((x) => { x.classList.remove('is-inspected'); x.setAttribute('aria-pressed', 'false'); });
        if (unpin) { pinnedIdx = null; hoverPaused = false; updateSg(null, false); if (phase === 'paused' && !userPaused) resumeRun(); }
        else { pinnedIdx = idx; n.classList.add('is-inspected'); n.setAttribute('aria-pressed', 'true'); updateSg(idx, true); if (phase === 'running') pauseRun(); }
      });
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && pinnedIdx !== null) {
        nodes.forEach((x) => { x.classList.remove('is-inspected'); x.setAttribute('aria-pressed', 'false'); });
        pinnedIdx = null; hoverPaused = false; updateSg(null, false); if (phase === 'paused' && !userPaused) resumeRun();
      }
    });
    if (prefersReduced) staticDone();
    else if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting) && !hasAutoRun) { hasAutoRun = true; obs.disconnect(); launch('lead'); } }, { threshold: 0.18 });
      obs.observe(root);
    } else staticDone();
  }

  function initCaseStudyDiagram() {
    const svg = document.getElementById('cs-diagram-svg');
    const packetLayer = document.getElementById('svg-packet-layer');
    if (!svg || !packetLayer) return;
    const runBtn = document.getElementById('cs-sim-run');
    const retryBtn = document.getElementById('cs-sim-retry');
    const logBox = document.getElementById('cs-sim-log');
    const logText = document.getElementById('cs-sim-log-text');
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const animatePacket = (id, color, dur) => {
      if (prefersReduced) return;
      const edge = document.getElementById(id); if (!edge || typeof edge.getTotalLength !== 'function') return;
      const total = edge.getTotalLength();
      const dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('r', '4.6'); dot.setAttribute('fill', color || '#e0ffff'); dot.setAttribute('class', 'svg-packet');
      packetLayer.appendChild(dot);
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const pt = edge.getPointAtLength((p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2) * total);
        dot.setAttribute('cx', pt.x.toFixed(1)); dot.setAttribute('cy', pt.y.toFixed(1));
        if (p < 1) requestAnimationFrame(tick); else dot.remove();
      };
      requestAnimationFrame(tick);
    };
    const nodeIds = ['intake','turnstile','worker','d1','email','zoho','pipeline'];
    const edgeIds = ['edge-form-ts','edge-ts-worker','edge-worker-d1','edge-worker-email','edge-worker-zoho','edge-zoho-pipe','edge-d1-retry'];
    const defaults = { intake:'Ready', turnstile:'Idle', worker:'Idle', d1:'Standby', email:'Standby', zoho:'Standby', pipeline:'Awaiting lead' };
    const setNode = (k, cls, label) => { const g = document.getElementById('node-' + k); const t = document.getElementById('st-' + k); if (g) { g.classList.remove('is-running','is-done','is-warn'); if (cls) g.classList.add(cls); } if (t && label) t.textContent = label; };
    const setEdge = (id, cls) => { const el = document.getElementById(id); if (el) { el.classList.remove('is-lit','is-warn'); if (cls) el.classList.add(cls); } };
    let timers = [];
    const reset = () => { timers.forEach(clearTimeout); timers = []; nodeIds.forEach((k) => setNode(k,'',defaults[k])); edgeIds.forEach((id) => setEdge(id,'')); packetLayer.innerHTML = ''; if (logBox) logBox.classList.remove('is-done','is-warn'); };
    const setLog = (html, cls) => { if (logText) logText.innerHTML = html; if (logBox) { logBox.classList.remove('is-done','is-warn'); if (cls) logBox.classList.add(cls); } };
    const lock = (b) => { if (runBtn) runBtn.disabled = b; if (retryBtn) retryBtn.disabled = b; };
    if (runBtn) runBtn.addEventListener('click', () => {
      reset(); lock(true);
      const s = (ms, fn) => timers.push(setTimeout(fn, ms));
      setNode('intake','is-running','Submitting…'); setLog('<strong>[0.0s]</strong> Validating sample enquiry &amp; honeypot…');
      s(450, () => { setNode('intake','is-done','Valid input'); setEdge('edge-form-ts','is-lit'); animatePacket('edge-form-ts','#16d7e8',480); setNode('turnstile','is-running','Checking…'); setLog('<strong>[0.5s]</strong> Turnstile verifying token, hostname &amp; action…'); });
      s(1080, () => { setNode('turnstile','is-done','Verified'); setEdge('edge-ts-worker','is-lit'); animatePacket('edge-ts-worker','#16d7e8',480); setNode('worker','is-running','Validating…'); setLog('<strong>[1.1s]</strong> Edge Worker checking origin, size cap, rate limit &amp; escaping…'); });
      s(1750, () => { setNode('worker','is-done','Dispatched'); setEdge('edge-worker-d1','is-lit'); setEdge('edge-worker-email','is-lit'); setEdge('edge-worker-zoho','is-lit'); animatePacket('edge-worker-d1','#63e7cb',560); animatePacket('edge-worker-email','#16d7e8',560); animatePacket('edge-worker-zoho','#7aa6ff',560); setNode('d1','is-running','Writing…'); setNode('email','is-running','Sending…'); setNode('zoho','is-running','OAuth POST…'); setLog('<strong>[1.8s]</strong> Backing up to D1, sending dual emails &amp; calling Zoho CRM v8…'); });
      s(2450, () => { setNode('d1','is-done','Backed up'); setNode('email','is-done','Emails sent'); setNode('zoho','is-done','CRM synced'); setEdge('edge-zoho-pipe','is-lit'); animatePacket('edge-zoho-pipe','#63e7cb',500); setNode('pipeline','is-running','Creating…'); setLog('<strong>[2.5s]</strong> D1 saved · Resend emails accepted · Zoho lead created…'); });
      s(3050, () => { setNode('pipeline','is-done','New Lead ✓'); setLog('<strong>[3.1s] Complete (demo)</strong> — Lead safe in D1, emails sent &amp; visible as <strong>New Lead</strong>.', 'is-done'); lock(false); });
    });
    if (retryBtn) retryBtn.addEventListener('click', () => {
      reset(); lock(true);
      const s = (ms, fn) => timers.push(setTimeout(fn, ms));
      setNode('intake','is-done','Valid input'); setNode('turnstile','is-done','Verified'); setNode('worker','is-done','Dispatched');
      setEdge('edge-form-ts','is-lit'); setEdge('edge-ts-worker','is-lit'); setEdge('edge-worker-d1','is-lit'); setEdge('edge-worker-email','is-lit'); setEdge('edge-worker-zoho','is-warn');
      animatePacket('edge-worker-d1','#63e7cb',500); animatePacket('edge-worker-email','#16d7e8',500); animatePacket('edge-worker-zoho','#fbbf24',500);
      setLog('<strong>[0.0s]</strong> Simulating temporary Zoho outage while D1 &amp; email succeed…', 'is-warn');
      s(650, () => { setNode('d1','is-done','Queued retry'); setNode('email','is-done','Emails sent'); setNode('zoho','is-warn','Timeout → retry'); setNode('pipeline','is-warn','Pending sync'); setLog('<strong>[0.7s]</strong> Zoho timed out — lead is <strong>safe in D1</strong> (retry #1 queued).', 'is-warn'); });
      s(1900, () => { setEdge('edge-d1-retry','is-lit'); animatePacket('edge-d1-retry','#63e7cb',1100); setNode('d1','is-running','Cron retrying…'); setLog('<strong>[+15m simulated]</strong> Cloudflare Cron Trigger retries unsynced row from D1…'); });
      s(3100, () => { setEdge('edge-worker-zoho','is-lit'); setNode('d1','is-done','Synced ✓'); setNode('zoho','is-done','Recovered'); setNode('pipeline','is-done','New Lead ✓'); setLog('<strong>Complete (demo)</strong> — Zero lost leads; D1 + Cron recovered automatically.', 'is-done'); lock(false); });
    });
  }

  function boot() {
    initThemeToggle();
    initScrollChrome();
    initHeroAtmosphere();
    initSpotlightCards();
    initScrollReveals();
    initProcessTimeline();
    initLivePipeline();
    initCaseStudyDiagram();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
