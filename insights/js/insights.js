/* Insights hub: filter pills, accessible detail dialog, and hash deep links. */
(function () {
  'use strict';

  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-insight]'));
  var filters = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var dialog = document.getElementById('ins-dialog');
  var closeBtn = document.getElementById('ins-close');
  var lastFocus = null;
  var openId = null;

  function cardById(id) {
    return cards.filter(function (card) { return card.getAttribute('data-insight') === id; })[0] || null;
  }

  function setFilter(name) {
    filters.forEach(function (btn) {
      var on = btn.getAttribute('data-filter') === name;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    cards.forEach(function (card) {
      var show = name === 'all' || card.getAttribute('data-kind') === name;
      card.hidden = !show;
    });
  }

  function fillDialog(card) {
    var kind = card.getAttribute('data-kind');
    document.getElementById('ins-dialog-kicker').textContent = kind === 'research' ? 'Research' : 'Mindset';
    document.getElementById('ins-dialog-title').textContent = kind === 'mindset'
      ? '"' + (card.getAttribute('data-quote') || '') + '"'
      : card.getAttribute('data-title');
    dialog.classList.toggle('is-mindset', kind === 'mindset');
    document.getElementById('ins-dialog-quote').hidden = true;
    document.getElementById('ins-dialog-attr').hidden = kind !== 'mindset';
    document.getElementById('ins-dialog-attr').textContent = card.getAttribute('data-attr') || '';
    document.getElementById('ins-dialog-takeaway').hidden = kind !== 'research';
    document.getElementById('ins-dialog-takeaway').textContent = card.getAttribute('data-takeaway') || '';
    document.getElementById('ins-dialog-body').textContent = card.getAttribute('data-body') || '';
    var source = document.getElementById('ins-dialog-source');
    var sourceWrap = document.getElementById('ins-source-wrap');
    var cta = document.getElementById('ins-dialog-cta');
    if (kind === 'research') {
      source.hidden = false;
      sourceWrap.hidden = false;
      source.href = card.getAttribute('data-source');
      source.textContent = card.getAttribute('data-source-label');
      cta.hidden = true;
    } else {
      source.hidden = true;
      sourceWrap.hidden = true;
      cta.hidden = false;
    }
  }

  function openCard(id, updateHash) {
    var card = cardById(id);
    if (!card || !dialog) return;
    lastFocus = document.activeElement;
    openId = id;
    fillDialog(card);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    if (updateHash !== false) {
      if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    }
    closeBtn.focus();
  }

  function closeCard(updateHash) {
    if (!dialog) return;
    if (dialog.open) dialog.close();
    else dialog.removeAttribute('open');
    openId = null;
    if (updateHash !== false && location.hash) history.pushState(null, '', location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () { setFilter(btn.getAttribute('data-filter')); });
  });

  cards.forEach(function (card) {
    card.addEventListener('click', function () { openCard(card.getAttribute('data-insight')); });
  });

  if (closeBtn) closeBtn.addEventListener('click', function () { closeCard(); });
  if (dialog) {
    dialog.addEventListener('cancel', function (e) {
      e.preventDefault();
      closeCard();
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) closeCard();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openId) closeCard();
  });
  window.addEventListener('popstate', function () {
    var id = (location.hash || '').replace(/^#/, '');
    if (id && cardById(id)) openCard(id, false);
    else if (openId) closeCard(false);
  });

  setFilter('all');
  var initial = (location.hash || '').replace(/^#/, '');
  if (initial && cardById(initial)) openCard(initial, false);
})();
