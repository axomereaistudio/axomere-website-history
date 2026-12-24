const AXOMERE_LEAD_ENDPOINT = 'https://axomere-email-api.shankolayyan005.workers.dev/lead';
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
menuToggle?.addEventListener('click', () => {
const open = navLinks.classList.toggle('open');
menuToggle.setAttribute('aria-expanded', String(open));
menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
navLinks?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
navLinks.classList.remove('open');
menuToggle?.setAttribute('aria-expanded', 'false');
}));
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
const form = document.getElementById('lead-form');
const status = document.getElementById('form-status');
let turnstileWidgetId = null;
window.axomereTurnstileReady = () => {
const container = document.getElementById('axomere-turnstile');
if (!container || !window.turnstile) return;
turnstileWidgetId = window.turnstile.render(container, {
sitekey: container.dataset.sitekey,
action: 'lead',
theme: 'dark',
size: container.clientWidth < 300 ? 'compact' : 'flexible',
'response-field': true,
'response-field-name': 'cf-turnstile-response',
});
};
form?.addEventListener('submit', async (event) => {
event.preventDefault();
if (!form.reportValidity()) return;
const payload = Object.fromEntries(new FormData(form).entries());
if (!payload['cf-turnstile-response']) {
status.textContent = 'Please complete the security verification before submitting.';
status.classList.remove('status-success');
status.classList.add('status-warning');
return;
}
const submit = form.querySelector('button[type="submit"]');
const original = submit.innerHTML;
submit.disabled = true;
submit.textContent = 'Sending…';
status.textContent = 'Sending your enquiry securely…';
status.classList.remove('status-warning', 'status-success');
payload.consent = form.elements.consent.checked ? 'yes' : '';
payload.source = 'Axomere AI Studio website';
payload.submittedAt = new Date().toISOString();
try {
const response = await fetch(AXOMERE_LEAD_ENDPOINT, {
method: 'POST',
headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
body: new URLSearchParams(payload).toString(),
});
const result = await response.json().catch(() => ({}));
if (!response.ok || !result.ok) {
const reason = result.error || `http_${response.status}`;
throw new Error(reason);
}
form.reset();
status.textContent = 'Thank you. Your enquiry has been received. Our team will be in touch.';
status.classList.add('status-success');
} catch (error) {
console.error('AXOMERE enquiry submission failed:', error.message);
if (error.message === 'email_service_not_configured') {
status.textContent = 'Our enquiry service is being configured. Please try again shortly.';
} else if (['turnstile_required', 'turnstile_verification_failed'].includes(error.message)) {
status.textContent = 'Security verification expired or failed. Please verify again.';
} else if (error.message === 'turnstile_service_unavailable') {
status.textContent = 'Security verification is temporarily unavailable. Please try again shortly.';
} else if (error.message === 'rate_limited') {
status.textContent = 'Too many attempts. Please wait a minute and try again.';
} else if (['required_fields_missing', 'please_check_required_fields'].includes(error.message)) {
status.textContent = 'Please complete all required fields and try again.';
} else {
status.textContent = 'We could not send your enquiry just now. Please try again in a few minutes.';
}
status.classList.add('status-warning');
} finally {
if (turnstileWidgetId !== null && window.turnstile) {
try { window.turnstile.reset(turnstileWidgetId); } catch (_) {}
}
submit.disabled = false;
submit.innerHTML = original;
}
});
function fallbackCopyText(text) {
const area = document.createElement('textarea');
area.value = text;
area.setAttribute('readonly', '');
area.style.position = 'fixed';
area.style.left = '-9999px';
document.body.appendChild(area);
area.select();
let ok = false;
try { ok = document.execCommand('copy'); } catch (_) {}
document.body.removeChild(area);
return ok;
}
document.querySelectorAll('.copy-email-btn').forEach((btn) => {
btn.addEventListener('click', async () => {
const value = btn.dataset.copyEmail || '';
if (!value) return;
let copied = false;
if (navigator.clipboard && window.isSecureContext) {
try {
await navigator.clipboard.writeText(value);
copied = true;
} catch (_) {
copied = fallbackCopyText(value);
}
} else {
copied = fallbackCopyText(value);
}
const row = btn.closest('.email-action-row');
const feedback = row?.querySelector('.copy-feedback');
if (copied) {
btn.textContent = 'Copied';
btn.classList.add('is-copied');
if (feedback) feedback.textContent = 'Email copied';
} else {
btn.textContent = 'Copy manually';
if (feedback) feedback.textContent = value;
}
clearTimeout(btn._copyTimer);
btn._copyTimer = setTimeout(() => {
btn.textContent = 'Copy';
btn.classList.remove('is-copied');
if (feedback) feedback.textContent = '';
}, 2400);
});
});
document.querySelectorAll('.price-cta[data-plan]').forEach((cta) => {
cta.addEventListener('click', () => {
const leadForm = document.getElementById('lead-form');
if (!leadForm) return;
const serviceField = leadForm.elements.service;
const challengeField = leadForm.elements.challenge;
const chosenService = cta.dataset.service || '';
const chosenPlan = cta.dataset.plan || '';
if (serviceField && chosenService) {
serviceField.value = chosenService;
}
if (challengeField && chosenPlan) {
const current = challengeField.value.trim();
const prefix = `Interested in: ${chosenPlan}. `;
if (!current) {
challengeField.value = prefix;
} else if (/^Interested in: [^.]+\.\s*/.test(current)) {
challengeField.value = current.replace(/^Interested in: [^.]+\.\s*/, prefix);
}
}
});
});
(function prefillFromUrl() {
const leadForm = document.getElementById('lead-form');
if (!leadForm) return;
const params = new URLSearchParams(window.location.search);
const serviceParam = params.get('service');
const planParam = params.get('plan');
if (serviceParam && leadForm.elements.service) {
leadForm.elements.service.value = serviceParam;
}
if (planParam && leadForm.elements.challenge && !leadForm.elements.challenge.value.trim()) {
leadForm.elements.challenge.value = `Interested in: ${planParam}. `;
}
})();