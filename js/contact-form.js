/* Contact form: service prefill, validation, and sending to the Supabase Edge Function
   coach-site-contact, which stores the message and emails Coach Salim (same pattern as salimheyaime.com). */
(function () {
  'use strict';

  var form = document.querySelector('.cform');
  if (!form) return;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var GENERAL_LABEL = 'General question';
  var GENERAL_SLUG = '__general__';

  /** @type {{slug:string,title:string}[]} */
  var services = $$('.card[data-service-slug], .plan[data-service-slug], .svc[data-service-slug]').map(function (card) {
    var h3 = card.querySelector('h3');
    return {
      slug: card.dataset.serviceSlug,
      title: h3 ? h3.textContent.trim() : ''
    };
  }).filter(function (s) { return s.slug && s.title; });

  var slugToTitle = {};
  services.forEach(function (s) { slugToTitle[s.slug] = s.title; });

  $$('.card[data-service-slug] .card-link').forEach(function (link) {
    var card = link.closest('.card');
    if (!card || !card.dataset.serviceSlug) return;
    link.href = '?service=' + encodeURIComponent(card.dataset.serviceSlug) + '#contact';
    link.dataset.serviceSlug = card.dataset.serviceSlug;
  });

  var nameInput = $('#cf-name', form);
  var emailInput = $('#cf-email', form);
  var phoneInput = $('#cf-phone', form);
  var msgInput = $('#cf-msg', form);
  var serviceReadonly = $('#cf-service-readonly', form);
  var serviceHidden = $('#cf-service-hidden', form);
  var serviceSelect = $('#cf-service-select', form);
  var serviceLabel = form.querySelector('#cf-service-wrap label');

  var EMAIL_PATTERN = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

  function populateServiceSelect() {
    if (!serviceSelect) return;
    serviceSelect.innerHTML = '';
    var placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Choose a service…';
    placeholder.disabled = true;
    placeholder.selected = true;
    serviceSelect.appendChild(placeholder);
    services.forEach(function (s) {
      var opt = document.createElement('option');
      opt.value = s.slug;
      opt.textContent = s.title;
      serviceSelect.appendChild(opt);
    });
    var general = document.createElement('option');
    general.value = GENERAL_SLUG;
    general.textContent = GENERAL_LABEL;
    serviceSelect.appendChild(general);
  }

  populateServiceSelect();

  function serviceTitleFromSlug(slug) {
    if (slug === GENERAL_SLUG) return GENERAL_LABEL;
    return slugToTitle[slug] || '';
  }

  function currentServiceTitle() {
    if (serviceReadonly && !serviceReadonly.hidden) {
      return serviceReadonly.value.trim();
    }
    if (serviceSelect && !serviceSelect.hidden && serviceSelect.value) {
      return serviceTitleFromSlug(serviceSelect.value);
    }
    return '';
  }

  function showPrefilledService(title) {
    if (!serviceReadonly || !serviceHidden || !serviceSelect) return;
    if (serviceLabel) serviceLabel.setAttribute('for', 'cf-service-readonly');
    serviceReadonly.value = title;
    serviceReadonly.hidden = false;
    serviceHidden.value = title;
    serviceHidden.name = 'service';
    serviceHidden.disabled = false;
    serviceSelect.hidden = true;
    serviceSelect.removeAttribute('required');
    serviceSelect.disabled = true;
    serviceSelect.removeAttribute('name');
  }

  function showServiceDropdown() {
    if (!serviceReadonly || !serviceHidden || !serviceSelect) return;
    if (serviceLabel) serviceLabel.setAttribute('for', 'cf-service-select');
    serviceReadonly.hidden = true;
    serviceReadonly.value = '';
    serviceHidden.value = '';
    serviceHidden.disabled = true;
    serviceHidden.removeAttribute('name');
    serviceSelect.hidden = false;
    serviceSelect.disabled = false;
    serviceSelect.name = 'service';
    serviceSelect.removeAttribute('required');
  }

  function applyServiceFromUrl() {
    var slug = new URLSearchParams(window.location.search).get('service');
    if (slug) {
      var title = serviceTitleFromSlug(slug);
      if (title) {
        showPrefilledService(title);
        return;
      }
    }
    showServiceDropdown();
  }

  function digitsOnlyPhone(raw) {
    return (raw || '').replace(/\D/g, '');
  }

  function formatUsPhone(digits) {
    if (digits.length !== 10) return digits;
    return '(' + digits.slice(0, 3) + ') ' + digits.slice(3, 6) + '-' + digits.slice(6);
  }

  function clearFieldError(fieldEl) {
    var wrap = fieldEl.closest('.cf-field');
    if (!wrap) return;
    wrap.classList.remove('is-invalid');
    var err = wrap.querySelector('.cf-error');
    if (err) err.textContent = '';
  }

  function setFieldError(fieldEl, message) {
    var wrap = fieldEl.closest('.cf-field');
    if (!wrap) return;
    wrap.classList.add('is-invalid');
    var err = wrap.querySelector('.cf-error');
    if (err) err.textContent = message;
  }

  function validateName() {
    var v = (nameInput.value || '').trim();
    if (v.length < 2) {
      setFieldError(nameInput, 'Enter your name (at least 2 characters).');
      return false;
    }
    clearFieldError(nameInput);
    return true;
  }

  function validateEmail() {
    var v = (emailInput.value || '').trim();
    if (!v) {
      setFieldError(emailInput, 'Enter your email address.');
      return false;
    }
    if (!EMAIL_PATTERN.test(v)) {
      setFieldError(emailInput, 'Enter a valid email address (e.g. you@example.com).');
      return false;
    }
    clearFieldError(emailInput);
    return true;
  }

  function validatePhone() {
    var raw = (phoneInput.value || '').trim();
    if (!raw) {
      clearFieldError(phoneInput);
      return true;
    }
    var d = digitsOnlyPhone(raw);
    if (d.length < 7 || d.length > 15) {
      setFieldError(phoneInput, 'Enter a phone number with 7 to 15 digits, or leave this blank.');
      return false;
    }
    clearFieldError(phoneInput);
    return true;
  }

  function formatPhoneForSubmit(raw) {
    var trimmed = (raw || '').trim();
    if (!trimmed) return '';
    var d = digitsOnlyPhone(trimmed);
    if (d.length === 10) return formatUsPhone(d);
    if (d.length === 11 && d.charAt(0) === '1') return '+1 ' + formatUsPhone(d.slice(1));
    if (d.charAt(0) === '0' && d.charAt(1) === '0') d = d.slice(2);
    return '+' + d;
  }

  function validateService() {
    if (serviceSelect && !serviceSelect.hidden) {
      clearFieldError(serviceSelect);
    }
    return true;
  }

  function validateMessage() {
    var v = (msgInput.value || '').trim();
    if (!v) {
      setFieldError(msgInput, 'Please include a short message.');
      return false;
    }
    clearFieldError(msgInput);
    return true;
  }

  function validateForm() {
    var okName = validateName();
    var okEmail = validateEmail();
    var okPhone = validatePhone();
    var okService = validateService();
    var okMsg = validateMessage();
    return okName && okEmail && okPhone && okService && okMsg;
  }

  function prepareServiceForSubmit() {
    if (serviceSelect && !serviceSelect.hidden) {
      var title = serviceTitleFromSlug(serviceSelect.value);
      serviceHidden.value = title;
      serviceHidden.name = 'service';
      serviceHidden.disabled = false;
      serviceSelect.disabled = true;
      serviceSelect.removeAttribute('name');
      return;
    }
    if (serviceReadonly && !serviceReadonly.hidden) {
      serviceHidden.value = serviceReadonly.value.trim();
    }
  }

  [nameInput, emailInput, phoneInput, msgInput].forEach(function (el) {
    el.addEventListener('input', function () { clearFieldError(el); });
    el.addEventListener('blur', function () {
      if (el === nameInput) validateName();
      if (el === emailInput) validateEmail();
      if (el === phoneInput) validatePhone();
      if (el === msgInput) validateMessage();
    });
  });

  if (serviceSelect) {
    serviceSelect.addEventListener('change', function () {
      clearFieldError(serviceSelect);
    });
  }

  form.setAttribute('novalidate', 'novalidate');

  var t0 = Date.now();
  var statusEl = document.getElementById('cf-status');
  var submitBtn = form.querySelector('button[type="submit"]');
  var honey = form.querySelector('.hp');
  var thanks = document.getElementById('thanks');
  var sending = false;
  var CONTACT_COOLDOWN_MS = 20000;
  var CONTACT_COOLDOWN_KEY = 'cs_contact_last';

  function showStatus(msg) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.hidden = !msg;
  }

  function restoreService() {
    if (serviceSelect && !serviceSelect.hidden) {
      serviceSelect.disabled = false;
      serviceSelect.name = 'service';
      serviceHidden.removeAttribute('name');
      serviceHidden.disabled = true;
    } else if (serviceReadonly && !serviceReadonly.hidden && serviceHidden) {
      serviceHidden.name = 'service';
      serviceHidden.disabled = false;
      serviceHidden.value = serviceReadonly.value.trim();
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    showStatus('');
    try {
      var last = Number(sessionStorage.getItem(CONTACT_COOLDOWN_KEY) || 0);
      if (last && Date.now() - last < CONTACT_COOLDOWN_MS) {
        showStatus('Please wait a few seconds and try again, or email coachsalimheyaime@gmail.com.');
        return;
      }
    } catch (err) {}
    prepareServiceForSubmit();
    if (!validateForm()) {
      restoreService();
      var firstInvalid = form.querySelector('.cf-field.is-invalid input, .cf-field.is-invalid select, .cf-field.is-invalid textarea');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    phoneInput.value = formatPhoneForSubmit(phoneInput.value);

    var payload = {
      name: (nameInput.value || '').trim(),
      email: (emailInput.value || '').trim(),
      phone: (phoneInput.value || '').trim(),
      service: (serviceHidden && serviceHidden.name === 'service') ? (serviceHidden.value || '').trim() : currentServiceTitle(),
      message: (msgInput.value || '').trim(),
      company: honey ? honey.value : '',
      elapsed_ms: Date.now() - t0
    };

    sending = true;
    if (submitBtn) submitBtn.disabled = true;
    fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok === true, status: r.status, j: j }; });
    }).then(function (res) {
      if (res.ok) {
        form.reset();
        restoreService();
        applyServiceFromUrl();
        if (thanks) {
          thanks.classList.add('is-shown');
          thanks.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        try { sessionStorage.setItem(CONTACT_COOLDOWN_KEY, String(Date.now())); } catch (err) {}
        try {
          var leadParams = {
            form_name: form.getAttribute('data-ga-lead') || 'coach_contact',
            service: payload.service || '',
            transport_type: 'beacon'
          };
          if (typeof window.gaEvent === 'function') window.gaEvent('generate_lead', leadParams);
          else if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', leadParams);
        } catch (err) {}
      } else if (res.j && res.j.error && /wait a few minutes/i.test(res.j.error)) {
        showStatus('Please wait a few minutes and try again, or email coachsalimheyaime@gmail.com.');
      } else {
        showStatus('Your message was not sent. Please try again, or email coachsalimheyaime@gmail.com.');
      }
    }).catch(function () {
      showStatus('Your message was not sent. Please check your connection and try again, or email coachsalimheyaime@gmail.com.');
    }).then(function () {
      sending = false;
      if (submitBtn) submitBtn.disabled = false;
    });
  });

  applyServiceFromUrl();
})();
