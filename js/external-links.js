/* Links that should open in a new tab (fallback for links added by JavaScript or missed in the HTML).
   - Any http(s) link whose hostname differs from this page's
   - mailto: links (so the inbox or mail app opens without leaving the site)
   Each external link gets target="_blank" rel="noopener noreferrer".
   Same-site links stay in the same tab, including links to another page on this site.
   Same-page links stay in the same tab: #anchor jumps, ?service=...#contact card links,
   skip-to-content links, hash routes such as #/, and links back to the current page.
   tel:, sms: and javascript: links are never touched.
   Doesn't cancel clicks, so the GA4 click events (beacon transport) fire exactly as before. */
(function () {
  'use strict';
  function addRel(a) {
    var rel = (a.getAttribute('rel') || '').split(/\s+/).filter(Boolean);
    if (rel.indexOf('noopener') === -1) rel.push('noopener');
    if (rel.indexOf('noreferrer') === -1) rel.push('noreferrer');
    a.setAttribute('rel', rel.join(' '));
  }
  function normPath(p) {
    p = p || '/';
    p = p.replace(/\/index\.html?$/i, '/');
    if (p.charAt(p.length - 1) !== '/' && !/\.[a-z0-9]+$/i.test(p.split('/').pop())) p += '/';
    return p;
  }
  function shouldOpenNewTab(href) {
    if (/^mailto:/i.test(href)) return true;
    if (/^(#|\?)/.test(href)) return false;
    var u;
    try { u = new URL(href, location.href); } catch (e) { return false; }
    if (!/^https?:$/.test(u.protocol)) return false;
    return u.hostname !== location.hostname;
  }
  function isSameSite(href) {
    if (/^(#|\?|mailto:|tel:|sms:|javascript:)/i.test(href)) return false;
    var u;
    try { u = new URL(href, location.href); } catch (e) { return false; }
    return /^https?:$/.test(u.protocol) && u.hostname === location.hostname;
  }
  function fix(a) {
    if (!a || !a.getAttribute) return;
    var href = a.getAttribute('href');
    if (href === null) return;
    if (isSameSite(href)) {
      // Same-site links stay in this tab, even if older markup asked for a new tab.
      if ((a.getAttribute('target') || '').toLowerCase() === '_blank') a.removeAttribute('target');
      return;
    }
    if (a.hasAttribute('target')) {
      // Leave an explicit target alone, but complete rel on links that already open a new tab.
      if ((a.getAttribute('target') || '').toLowerCase() === '_blank' && shouldOpenNewTab(href)) addRel(a);
      return;
    }
    if (!shouldOpenNewTab(href)) return;
    a.setAttribute('target', '_blank');
    addRel(a);
  }
  function scan(root) {
    if (root.nodeName === 'A') fix(root);
    if (root.querySelectorAll) Array.prototype.forEach.call(root.querySelectorAll('a[href]'), fix);
  }
  scan(document);
  if (window.MutationObserver) {
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === 'attributes') fix(m.target);
        else Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) scan(n); });
      });
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
  }
  // Last check at click time (capture phase), for anything the observer hasn't processed yet.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (a) fix(a);
  }, true);
})();
