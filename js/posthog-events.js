// Eventos do PostHog para cliques e FAQ em todas as páginas.
// Nas páginas com js/main.js, cta_click e calculator_interaction saem do trackEvent de js/main.src.js.
(() => {
  const capture = (eventName, properties) => window.posthog?.capture(eventName, properties);
  const hasMainBundle = Boolean(document.querySelector('script[src*="js/main.js"]'));
  const log = (level, message, properties = {}) => {
    if (typeof window.__rcLog === 'function') {
      window.__rcLog(level, message, {
        page_language: document.documentElement.lang,
        page_path: window.location.pathname,
        ...properties,
      });
    }
  };

  window.addEventListener('rc:subscribed', () => log('info', 'newsletter subscription confirmed'));

  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href]');
    if (link) {
      const href = link.getAttribute('href');
      if (href.includes('descomplica-dev-na-gringa-checkout')) {
        log('info', 'checkout link clicked', { destination: 'checkout' });
      }
      if (href.includes('/notebook/')) {
        capture('playbook_link_clicked', { href });
      } else if (href.includes('resultados-reais') || href.includes('docs.google.com/document')) {
        capture('proof_link_clicked', { href });
      } else if (!hasMainBundle && href.includes('descomplica-dev-na-gringa-checkout')) {
        capture('cta_click', { button_text: link.innerText.trim(), href });
      }
      return;
    }

    const summary = event.target.closest?.('summary');
    // No clique o <details> ainda está no estado anterior: fechado significa que vai abrir.
    if (summary && !summary.parentElement.open) {
      const questionKey = summary.querySelector('[data-i18n^="faq-q"]')?.getAttribute('data-i18n');
      if (questionKey) capture('faq_opened', { question_key: questionKey });
    }
  }, true);

  if (!hasMainBundle) {
    ['clt-input', 'usd-target-input', 'exchange-rate-input'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => {
        capture('calculator_interaction', { input: id });
      }, { once: true });
    });
  }
})();
