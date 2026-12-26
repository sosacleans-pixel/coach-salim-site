/* coachsalimheyaime.com: GA4 event tracking. The GA tag itself (measurement ID) stays in each page's <head>. */
(function () {
  'use strict';
  /* ---- GA4 events (same names and params on every Coach Salim site) ----
     amazon_click  : link to amazon.com / a.co / amzn.to -> link_url, link_text, asin, page_location
     buy_app_click : link to buy.stripe.com              -> link_url, product
     checkout_click: Trainerize checkout link (trainerize.me/checkout/) -> plan
                     plan is one of: text, balanced_monthly, balanced_6_month
     book_intro_call: intro-call or booking CTA click -> link_url, page_path
     generate_lead : confirmed lead form success only (contact form or Foundations signup)
     No names, emails or other personal data are ever sent. Links keep working as normal:
     we never call preventDefault, and transport_type 'beacon' lets the hit survive navigation. */
  function send(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params); } catch (e) {}
  }
  window.gaEvent = send;

  function label(a) {
    var img = a.querySelector('img[alt]');
    var t = a.getAttribute('aria-label') || (a.textContent || '').trim() || (img && img.alt) || a.title || '';
    return t.replace(/\s+/g, ' ').trim().slice(0, 100);
  }
  function isIntroCallCta(a, u) {
    var text = label(a);
    if (/intro call|llamada de introducci[o\u00f3]n|book a free intro/i.test(text)) return true;
    if ((u.hash === '#contact') && /request|book|intro|llamada/i.test(text)) return true;
    return false;
  }
  var AMAZON = /(^|\.)(amazon\.com|a\.co|amzn\.to)$/i;
  // Trainerize checkout planGUID -> plan name (public product ids, not personal data).
  var PLANS = {
    '115363d7b23a421e9434ab622904847c': 'text',
    '5783b85b350c4e2783c4def7b51e727a': 'balanced_monthly',
    '1edf21c5c6e642bbaf0367440eb95eb7': 'balanced_6_month'
  };

  // One delegated listener (capture phase, so other handlers can't swallow it).
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var u;
    try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (AMAZON.test(u.hostname)) {
      var m = u.pathname.match(/\/dp\/([A-Z0-9]{10})(?:[/?]|$)/i);
      send('amazon_click', {
        link_url: u.href,
        link_text: label(a),
        asin: m ? m[1].toUpperCase() : (a.getAttribute('data-asin') || '(none)'),
        page_location: location.href,
        transport_type: 'beacon'
      });
    } else if (u.hostname === 'buy.stripe.com') {
      send('buy_app_click', {
        link_url: u.href,
        product: a.getAttribute('data-product') || label(a),
        transport_type: 'beacon'
      });
    }
    if (/(^|\.)trainerize\.me$/i.test(u.hostname) && /\/checkout\//.test(u.pathname)) {
      var plan = PLANS[u.searchParams.get('planGUID') || ''];
      if (plan) send('checkout_click', { plan: plan, transport_type: 'beacon' });
    }
    if (isIntroCallCta(a, u)) {
      send('book_intro_call', {
        link_url: u.href,
        page_path: location.pathname,
        transport_type: 'beacon'
      });
    }
  }, true);
})();
