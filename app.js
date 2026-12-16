/* HARTWELL & CO — Soft Motion, Scroll Highlighter & Matter Scope Planner */
(function () {
  'use strict';

  var THEMES = ['oatmeal', 'walnut', 'sage'];
  var THEME_NAMES = { oatmeal: 'Oatmeal', walnut: 'Walnut', sage: 'Sage' };
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Soft Entrance */
  requestAnimationFrame(function () {
    document.body.classList.add('is-ready');
  });

  /* 2. Theme Switching & Persistence */
  function setTheme(theme) {
    if (THEMES.indexOf(theme) === -1) theme = 'oatmeal';
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('hartwell_theme', theme); } catch (e) {}

    document.querySelectorAll('[data-theme-pick]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-theme-pick') === theme ? 'true' : 'false');
    });
    var mobCycle = document.getElementById('mobThemeBtn');
    if (mobCycle) mobCycle.textContent = THEME_NAMES[theme] || 'Oatmeal';
  }

  setTheme(document.documentElement.getAttribute('data-theme') || 'oatmeal');

  document.querySelectorAll('[data-theme-pick]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTheme(btn.getAttribute('data-theme-pick'));
    });
  });

  var mobThemeBtn = document.getElementById('mobThemeBtn');
  if (mobThemeBtn) {
    mobThemeBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || 'oatmeal';
      var next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
      setTheme(next);
    });
  }

  /* 3. Mobile Sheet Navigation */
  var mobMenuBtn = document.getElementById('mobMenuBtn');
  var mobSheet = document.getElementById('mobSheet');
  if (mobMenuBtn && mobSheet) {
    mobMenuBtn.addEventListener('click', function () {
      var open = !mobSheet.classList.contains('is-open');
      mobSheet.classList.toggle('is-open', open);
      mobMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobMenuBtn.textContent = open ? 'Close' : 'Menu';
    });
    mobSheet.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobSheet.classList.remove('is-open');
        mobMenuBtn.setAttribute('aria-expanded', 'false');
        mobMenuBtn.textContent = 'Menu';
      });
    });
  }

  /* 4. Scroll-Driven Hero Frame Expansion + Warm Highlighter Sweep + Soft Reveal */
  var heroStage = document.getElementById('heroPhotoStage');
  var ethosSection = document.getElementById('counselEthos');
  var hlPhrases = Array.prototype.slice.call(document.querySelectorAll('.hl-phrase'));
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.soft-reveal'));

  var rafPending = false;
  function updateScroll() {
    rafPending = false;
    var vh = window.innerHeight || 900;

    if (heroStage && !reducedMotion) {
      var r = heroStage.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.85)));
      var sc = 0.965 + p * 0.035;
      heroStage.style.transform = 'scale(' + sc.toFixed(4) + ')';
    }

    if (ethosSection && hlPhrases.length && !reducedMotion) {
      var er = ethosSection.getBoundingClientRect();
      var prog = Math.max(0, Math.min(1, (vh * 0.84 - er.top) / (vh * 0.68)));
      hlPhrases.forEach(function (el, idx) {
        var start = idx * 0.24;
        var local = Math.max(0, Math.min(1, (prog - start) / 0.36));
        el.style.backgroundSize = (local * 100).toFixed(1) + '% 82%';
      });
    }

    revealItems.forEach(function (item, idx) {
      if (item.getBoundingClientRect().top < vh * 0.90) {
        item.style.transitionDelay = ((idx % 2) * 80) + 'ms';
        item.classList.add('is-shown');
      }
    });
  }

  function onScroll() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(updateScroll);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScroll();

  /* 5. Interactive Practice Folio Accordion + Soft Photo Cross-Fade */
  var accCards = Array.prototype.slice.call(document.querySelectorAll('.acc-card'));
  var folioImgs = Array.prototype.slice.call(document.querySelectorAll('.folio-img-wrap img'));
  var folioCap = document.getElementById('folioCaption');

  accCards.forEach(function (card) {
    var btn = card.querySelector('.acc-trigger');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var photoKey = card.getAttribute('data-photo');
      var capText = card.getAttribute('data-caption') || '';
      accCards.forEach(function (other) {
        var open = other === card;
        other.classList.toggle('is-open', open);
        var b = other.querySelector('.acc-trigger');
        if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      folioImgs.forEach(function (img) {
        img.classList.toggle('is-active', img.getAttribute('data-photo-key') === photoKey);
      });
      if (folioCap && capText) folioCap.textContent = capText;
    });
  });

  /* 6. Matter Scope, Retainer & Timeline Planner + Synced Inquiry Form */
  var PRACTICE_BASE = {
    wealth: { label: 'Private Wealth & Trusts', base: 14500, weeks: '3–5 weeks', lead: 'Senior Trust Partner + Tax Counsel' },
    ma: { label: 'Cross-Border M&A', base: 28000, weeks: '6–10 weeks', lead: 'Corporate Managing Partner + 2 Associates' },
    property: { label: 'Commercial Real Estate', base: 16800, weeks: '4–6 weeks', lead: 'Real Estate Partner + Title Specialist' },
    heritage: { label: 'Art & Heritage Law', base: 11200, weeks: '2–4 weeks', lead: 'Heritage Counsel + Provenance Advisor' }
  };

  var COMPLEXITY_MULT = { advisory: 0.75, transaction: 1.0, crossborder: 1.45 };
  var activeComplexity = 'transaction';

  var practiceSel = document.getElementById('matterPractice');
  var feeModeSel = document.getElementById('matterFeeMode');
  var urgentCb = document.getElementById('optUrgent');
  var taxCb = document.getElementById('optTax');
  var compBtns = Array.prototype.slice.call(document.querySelectorAll('[data-complexity]'));

  function fmt(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }

  function recalcMatter() {
    if (!practiceSel) return;
    var p = PRACTICE_BASE[practiceSel.value] || PRACTICE_BASE.wealth;
    var mult = COMPLEXITY_MULT[activeComplexity] || 1.0;
    var mode = feeModeSel ? feeModeSel.value : 'fixed';
    var extras = (urgentCb && urgentCb.checked ? 2400 : 0) + (taxCb && taxCb.checked ? 3600 : 0);

    var low = p.base * mult + extras;
    var high = low * 1.28;
    var feeText = mode === 'retainer'
      ? fmt(low / 3) + ' / mo'
      : fmt(low) + ' – ' + fmt(high);

    var elFee = document.getElementById('estFeeRange');
    var elTime = document.getElementById('estTimeline');
    var elLead = document.getElementById('estTeam');
    var elMode = document.getElementById('estModeLabel');
    if (elFee) elFee.textContent = feeText;
    if (elTime) elTime.textContent = p.weeks;
    if (elLead) elLead.textContent = p.lead;
    if (elMode) elMode.textContent = mode === 'retainer' ? 'Monthly Retainer' : (mode === 'blended' ? 'Blended Partner Cap' : 'Fixed Milestone Fee');

    var syncInput = document.getElementById('syncedMatterInput');
    if (syncInput) {
      syncInput.value = p.label + ' (' + activeComplexity + ') · ' + feeText;
    }
  }

  compBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      activeComplexity = b.getAttribute('data-complexity');
      compBtns.forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      recalcMatter();
    });
  });

  [practiceSel, feeModeSel, urgentCb, taxCb].forEach(function (el) {
    if (el) el.addEventListener('change', recalcMatter);
  });
  recalcMatter();

  var inquiryForm = document.getElementById('inquiryForm');
  if (inquiryForm) {
    inquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('clientName') || {}).value || '';
      var email = (document.getElementById('clientEmail') || {}).value || '';
      var office = (document.getElementById('clientOffice') || {}).value || 'London — Lincoln’s Inn';
      var brief = (document.getElementById('syncedMatterInput') || {}).value || 'Private Consultation';
      var msg = document.getElementById('inquiryStatus');
      if (!name.trim() || !email.trim()) {
        if (msg) msg.textContent = 'Please provide your name and email so our partners can reply privately.';
        return;
      }
      if (msg) {
        msg.textContent = 'Confidential inquiry logged for ' + name.trim() + ' via ' + office + ' — ' + brief + ' (demo confirmation).';
      }
    });
  }
})();
