(() => {
  'use strict';

  /* ---------------------------------------------------------
     CTA target — jedna akcia pre celú stránku.
     Zmeň e-mail / predmet podľa potreby.
  --------------------------------------------------------- */
  const CTA_EMAIL = 'matusbabiak.sk@gmail.com';
  const CTA_SUBJECT = 'Chcem bezplatnú konzultáciu';
  const CTA_BODY = 'Dobrý deň,\n\nmám záujem o bezplatnú konzultáciu ohľadom predajnej stránky.\n\nMoje meno:\nMôj biznis / produkt:\nAktuálny web (ak existuje):\n\nĎakujem!';
  const ctaHref = `mailto:${CTA_EMAIL}?subject=${encodeURIComponent(CTA_SUBJECT)}&body=${encodeURIComponent(CTA_BODY)}`;

  document.querySelectorAll('[data-cta]').forEach(el => {
    el.setAttribute('href', ctaHref);
  });

  /* ---------------------------------------------------------
     Scroll progress bar
  --------------------------------------------------------- */
  const progressBar = document.getElementById('progressBar');
  const updateProgress = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = pct + '%';
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------------------------------------------------------
     Scroll reveal (IntersectionObserver)
  --------------------------------------------------------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* ---------------------------------------------------------
     Animated counters (hero stats)
  --------------------------------------------------------- */
  const counters = document.querySelectorAll('[data-counter]');
  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-target'), 10) || 0;
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(el => counterObserver.observe(el));
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------------------------------------------------------
     Tabs (Benefits / Product section)
  --------------------------------------------------------- */
  const tabsRoot = document.querySelector('.tabs');
  if (tabsRoot) {
    const tabButtons = Array.from(tabsRoot.querySelectorAll('.tab-btn'));
    const tabPanels = Array.from(tabsRoot.querySelectorAll('.tab-panel'));
    const indicator = tabsRoot.querySelector('.tab-indicator');

    const moveIndicator = (btn) => {
      if (!indicator) return;
      indicator.style.width = btn.offsetWidth + 'px';
      indicator.style.transform = `translateX(${btn.offsetLeft - 6}px)`;
    };

    const activateTab = (index, { focus = false } = {}) => {
      tabButtons.forEach((btn, i) => {
        const active = i === index;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.tabIndex = active ? 0 : -1;
      });
      tabPanels.forEach((panel, i) => {
        const active = i === index;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      });
      moveIndicator(tabButtons[index]);
      if (focus) tabButtons[index].focus();
    };

    tabButtons.forEach((btn, i) => {
      btn.addEventListener('click', () => activateTab(i));
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          activateTab((i + 1) % tabButtons.length, { focus: true });
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          activateTab((i - 1 + tabButtons.length) % tabButtons.length, { focus: true });
        }
      });
    });

    // Initialise indicator position once layout is ready
    window.requestAnimationFrame(() => moveIndicator(tabsRoot.querySelector('.tab-btn.is-active')));
    window.addEventListener('resize', () => {
      const activeBtn = tabsRoot.querySelector('.tab-btn.is-active');
      if (activeBtn) moveIndicator(activeBtn);
    });
  }

  /* ---------------------------------------------------------
     Portfolio filter
  --------------------------------------------------------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioCards = document.querySelectorAll('.portfolio-card');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const filter = btn.getAttribute('data-filter');
      portfolioCards.forEach(card => {
        const match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* ---------------------------------------------------------
     FAQ Accordion
  --------------------------------------------------------- */
  const accItems = document.querySelectorAll('.acc-item');
  accItems.forEach(item => {
    const trigger = item.querySelector('.acc-trigger');
    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      accItems.forEach(other => {
        other.classList.remove('is-open');
        other.querySelector('.acc-trigger').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------------------------------------------------------
     Countdown timer — reálny odpočet do konca aktuálneho mesiaca
     (kapacita max. 4 nových projektov/mesiac sa reálne obnovuje
     každý mesiac, preto je časovač pravdivý, nie vymyslený).
  --------------------------------------------------------- */
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins = document.getElementById('cd-mins');
  const cdSecs = document.getElementById('cd-secs');

  if (cdDays && cdHours && cdMins && cdSecs) {
    const getTarget = () => {
      const now = new Date();
      return new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0);
    };
    let target = getTarget();

    const pad = (n) => String(n).padStart(2, '0');

    const tick = () => {
      const now = new Date();
      let diff = target - now;
      if (diff <= 0) {
        target = getTarget();
        diff = target - now;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      cdDays.textContent = pad(days);
      cdHours.textContent = pad(hours);
      cdMins.textContent = pad(mins);
      cdSecs.textContent = pad(secs);
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------------------------------------------------
     Sticky mobile CTA — zobrazí sa po opustení hero sekcie
  --------------------------------------------------------- */
  const stickyCta = document.getElementById('stickyCta');
  const heroEl = document.getElementById('hero');
  if (stickyCta && heroEl && 'IntersectionObserver' in window) {
    const stickyObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        stickyCta.classList.toggle('is-visible', !entry.isIntersecting);
      });
    }, { threshold: 0 });
    stickyObserver.observe(heroEl);
  }

  /* ---------------------------------------------------------
     Video play button — pripravené na vloženie reálneho videa.
     Zatiaľ len jemná vizuálna spätná väzba (pulse).
  --------------------------------------------------------- */
  const videoTrigger = document.querySelector('[data-video-trigger]');
  if (videoTrigger) {
    videoTrigger.addEventListener('click', () => {
      videoTrigger.style.transform = 'scale(0.92)';
      setTimeout(() => { videoTrigger.style.transform = ''; }, 150);
      // TODO: po natočení videa nahraď tento button <iframe>/<video> embedom.
    });
  }
})();
