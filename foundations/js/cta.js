/* Reveals the end-of-program coaching CTA only when FOUNDATIONS_CONFIG.monthlyTrainingUrl is a real URL (not empty, not #, not a {{placeholder}}). */
(function () {
  'use strict';
  var cfg = window.FOUNDATIONS_CONFIG || {};
  var u = String(cfg.monthlyTrainingUrl || '').trim();
  var box = document.getElementById('fd-next');
  var a = document.getElementById('fd-next-link');
  if (!box || !a) return;
  if (!u || u === '#' || /\{\{/.test(u) || /MONTHLY_TRAINING_URL/i.test(u)) {
    box.hidden = true;
    a.setAttribute('href', '#');
    return;
  }
  a.setAttribute('href', u);
  box.hidden = false;
})();
