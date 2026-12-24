/* I-DIME 2027 — site interactions (no dependencies) */
(function () {
  'use strict';

  var root = document.documentElement;
  var body = document.body;
  var header = document.querySelector('.site-header');
  var desktopMenu = document.getElementById('menu');

  /* ---------- Mobile navigation ---------- */
  var mobileNav = document.getElementById('mobile-nav');
  var mobileMenu = mobileNav.querySelector('.mobile-menu');
  var toggleBtn = document.querySelector('.menu-toggle');
  var closeBtn = mobileNav.querySelector('.menu-close');

  // Reuse the desktop menu so both stay in sync.
  mobileMenu.innerHTML = desktopMenu.innerHTML;
  var desktopCallMenu = desktopMenu.querySelector('.nav-group');
  var mobileCallMenu = mobileMenu.querySelector('.nav-group');

  [desktopCallMenu, mobileCallMenu].forEach(function (menu) {
    menu.querySelector('summary').addEventListener('click', function () {
      if (!menu.open) window.location.hash = 'call-for-papers';
    });
  });

  var backdrop = document.createElement('div');
  backdrop.className = 'nav-backdrop';
  body.appendChild(backdrop);

  function openNav() {
    mobileNav.classList.add('open');
    backdrop.classList.add('open');
    body.classList.add('nav-open');
    mobileNav.setAttribute('aria-hidden', 'false');
    toggleBtn.setAttribute('aria-expanded', 'true');
    closeBtn.focus();
  }

  function closeNav(returnFocus) {
    if (!mobileNav.classList.contains('open')) return;
    mobileNav.classList.remove('open');
    backdrop.classList.remove('open');
    body.classList.remove('nav-open');
    mobileNav.setAttribute('aria-hidden', 'true');
    toggleBtn.setAttribute('aria-expanded', 'false');
    mobileCallMenu.open = false;
    if (returnFocus) toggleBtn.focus();
  }

  toggleBtn.addEventListener('click', openNav);
  closeBtn.addEventListener('click', function () { closeNav(true); });
  backdrop.addEventListener('click', function () { closeNav(true); });
  mobileMenu.addEventListener('click', function (e) {
    if (e.target.closest('a')) closeNav(false);
  });
  document.addEventListener('click', function (e) {
    if (!desktopCallMenu.contains(e.target) || e.target.closest('a')) {
      desktopCallMenu.open = false;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (desktopCallMenu.open) {
      var focusInCallMenu = desktopCallMenu.contains(document.activeElement);
      desktopCallMenu.open = false;
      if (focusInCallMenu) desktopCallMenu.querySelector('summary').focus();
    }
    closeNav(true);
  });
  var desktopLayout = window.matchMedia('(min-width: 1280px)');
  desktopLayout.addEventListener('change', function (e) {
    if (e.matches) closeNav(false);
    else desktopCallMenu.open = false;
  });

  /* ---------- Light / dark theme ---------- */
  var themeBtn = document.querySelector('.theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme) {
    var light = theme === 'light';
    if (light) root.setAttribute('data-theme', 'light');
    else root.removeAttribute('data-theme');
    themeBtn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    if (themeMeta) themeMeta.setAttribute('content', light ? '#ffffff' : '#232531');
  }
  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('idime-theme', next); } catch (e) {}
  });

  /* ---------- Header state & back-to-top ---------- */
  var toTop = document.querySelector('.to-top');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Hero theme and artwork alignment ---------- */
  var hero = document.querySelector('.hero');
  var innovation = document.querySelector('.hero-title-innovation');
  var conferenceThemeText = document.querySelector('.conference-theme-text');
  var wideHero = window.matchMedia('(min-width: 960px)');

  function alignHero() {
    var themeStyle = window.getComputedStyle(conferenceThemeText);
    var themeBounds = conferenceThemeText.getBoundingClientRect();
    var innovationBounds = innovation.getBoundingClientRect();
    if (wideHero.matches) {
      var heroBounds = hero.getBoundingClientRect();
      // The first tower starts 57.5% across the 2400 × 1340 artwork.
      var artworkWidth = Math.max(heroBounds.width, heroBounds.height * 2400 / 1340);
      var artworkLeft = innovationBounds.right - heroBounds.left + 20 - artworkWidth * .575;
      hero.style.setProperty('--hero-art-left', artworkLeft + 'px');
    } else {
      hero.style.removeProperty('--hero-art-left');
    }

    if (!wideHero.matches || innovationBounds.left <= themeBounds.left ||
        themeBounds.height > parseFloat(themeStyle.lineHeight) * 1.5) {
      conferenceThemeText.style.removeProperty('--theme-scale');
      return;
    }

    var targetWidth = innovationBounds.right - themeBounds.left;
    var naturalWidth = parseFloat(themeStyle.width);
    conferenceThemeText.style.setProperty('--theme-scale', targetWidth / naturalWidth);
  }

  if (innovation && conferenceThemeText) {
    alignHero();
    window.addEventListener('resize', alignHero);
    if (document.fonts) document.fonts.ready.then(alignHero);
  }

  /* ---------- Diagram gaps ---------- */
  var diagramRings = document.querySelector('.diagram-rings');
  if (diagramRings) {
    var upperRings = diagramRings.querySelector('.diagram-upper-rings');
    var overlapLabels = diagramRings.parentElement.querySelectorAll('.diagram-overlap');
    var integratedLabel = diagramRings.parentElement.querySelector('.diagram-label-integrated');
    var labelTextRange = document.createRange();

    function clearDiagramLabels() {
      var frame = diagramRings.getBoundingClientRect();
      var path = 'M0 0H' + frame.width + 'V' + frame.height + 'H0Z';
      var upperPath = path;

      overlapLabels.forEach(function (label) {
        labelTextRange.selectNodeContents(label);
        var bounds = labelTextRange.getBoundingClientRect();
        var left = bounds.left - frame.left - 3;
        var top = bounds.top - frame.top - 1;
        var right = bounds.right - frame.left + 3;
        var bottom = bounds.bottom - frame.top + 1;
        var radius = 4;

        // Cut only the nearby dotted strokes, with rounded ends around the text.
        var gap = 'M' + (left + radius) + ' ' + top +
          'H' + (right - radius) + 'Q' + right + ' ' + top + ' ' + right + ' ' + (top + radius) +
          'V' + (bottom - radius) + 'Q' + right + ' ' + bottom + ' ' + (right - radius) + ' ' + bottom +
          'H' + (left + radius) + 'Q' + left + ' ' + bottom + ' ' + left + ' ' + (bottom - radius) +
          'V' + (top + radius) + 'Q' + left + ' ' + top + ' ' + (left + radius) + ' ' + top + 'Z';

        if (label === integratedLabel) upperPath += gap;
        else path += gap;
      });

      diagramRings.style.clipPath = 'path(evenodd, "' + path + '")';
      upperRings.style.clipPath = 'path(evenodd, "' + upperPath + '")';
    }

    clearDiagramLabels();
    if (window.ResizeObserver) {
      var diagramObserver = new ResizeObserver(clearDiagramLabels);
      diagramObserver.observe(diagramRings);
      overlapLabels.forEach(function (label) { diagramObserver.observe(label); });
    } else {
      window.addEventListener('resize', clearDiagramLabels);
    }
  }

  /* ---------- Active menu item on scroll ---------- */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.menu a[href^="#"], .mobile-menu a[href^="#"]')
  );
  var sectionIds = new Set(navLinks.map(function (link) {
    return link.hash.slice(1);
  }));
  var sections = Array.prototype.filter.call(
    document.querySelectorAll('main section[id]:not([hidden])'),
    function (section) { return sectionIds.has(section.id); }
  );

  function setActive(id) {
    navLinks.forEach(function (link) {
      var active = link.hash === '#' + id;
      link.parentElement.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function updateActive() {
    // A section counts as current once its top passes just below the fixed header.
    var probe = Math.min(window.innerHeight * 0.35, 160);
    var current = 'top';
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= probe) current = section.id;
    });
    // At the very bottom of the page, highlight the last section.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = sections[sections.length - 1].id;
    }
    setActive(current);
  }
  window.addEventListener('scroll', updateActive, { passive: true });
  window.addEventListener('resize', updateActive);
  updateActive();

  /* ---------- Stream popup ---------- */
  var modal = document.getElementById('stream-modal');
  if (modal) {
    var panel = modal.querySelector('.stream-modal-panel');
    var modalTitle = modal.querySelector('.stream-modal-title');
    var modalBody = modal.querySelector('.stream-modal-body');
    var modalClose = modal.querySelector('.stream-modal-close');
    var lastTrigger = null;
    var closeTimer = null;

    Array.prototype.forEach.call(document.querySelectorAll('.stream'), function (stream) {
      var trigger = stream.querySelector('.stream-trigger');
      var list = stream.querySelector('.topic-grid');
      if (!trigger || !list) return;
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-controls', 'stream-modal');

      trigger.addEventListener('click', function () { openModal(stream, trigger); });
    });

    function focusables() {
      return Array.prototype.filter.call(
        panel.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])'),
        function (el) { return !el.disabled && el.offsetParent !== null; }
      );
    }

    function openModal(stream, trigger) {
      clearTimeout(closeTimer);
      lastTrigger = trigger;
      modalTitle.textContent = stream.querySelector('.stream-name').textContent;

      var grid = stream.querySelector('.topic-grid').cloneNode(true);
      grid.className = 'glass-grid';
      Array.prototype.forEach.call(grid.children, function (li, i) {
        li.className = 'glass-card';
        li.style.setProperty('--i', i);
      });
      modalBody.innerHTML = '';
      modalBody.appendChild(grid);
      modalBody.scrollTop = 0;

      // Keep the page from jumping when its scrollbar disappears.
      root.style.setProperty('--sbw', (window.innerWidth - root.clientWidth) + 'px');
      body.classList.add('modal-open');
      modal.hidden = false;
      void modal.offsetWidth; // let the browser paint the closed state before animating
      modal.classList.add('is-open');
      modalClose.focus({ preventScroll: true });
    }

    function closeModal() {
      if (modal.hidden || !modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      closeTimer = setTimeout(function () {
        modal.hidden = true;
        modalBody.innerHTML = '';
        body.classList.remove('modal-open');
        root.style.removeProperty('--sbw');
      }, 450);
      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    }

    modal.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) closeModal();
    });
    // Clicks in the empty space around the panel also close it.
    modal.addEventListener('mousedown', function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
      if (e.key === 'Tab') {
        var items = focusables();
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- Scroll reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  reveals.forEach(function (el) {
    var delay = parseInt(el.getAttribute('data-delay'), 10);
    if (delay) el.style.transitionDelay = delay + 'ms';
  });

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { observer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  root.classList.add('js-ready');
})();
