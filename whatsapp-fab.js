(() => {
  'use strict';
  function initWaFab() {
    if (document.querySelector('.ax-fab-wa')) return;
    const stack = document.createElement('div');
    stack.className = 'ax-fab-stack';
    const wa = document.createElement('a');
    wa.className = 'ax-fab-wa';
    wa.href = 'https://wa.me/923401313333';
    wa.target = '_blank';
    wa.rel = 'noopener noreferrer';
    wa.setAttribute('aria-label', 'Direct WhatsApp customer support with owner Shankol Ayyan');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M12.04 2a9.94 9.94 0 0 0-8.6 14.92L2 22l5.25-1.38A9.94 9.94 0 1 0 12.04 2zm5.79 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.18-4.95-4.38-.15-.2-1.18-1.57-1.18-3s.75-2.12 1.02-2.42c.27-.29.59-.37.78-.37h.56c.18 0 .42-.07.66.5.24.59.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.29.15.47.12.64-.07.17-.2.73-.85.93-1.14.2-.3.39-.25.66-.15.27.1 1.71.8 2 .95.29.15.49.22.56.34.07.12.07.7-.17 1.38z');
    svg.appendChild(path);
    const label = document.createElement('span');
    label.textContent = 'WhatsApp Owner';
    wa.appendChild(svg);
    wa.appendChild(label);
    stack.appendChild(wa);
    document.body.appendChild(stack);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWaFab, { once: true });
  } else {
    initWaFab();
  }
})();