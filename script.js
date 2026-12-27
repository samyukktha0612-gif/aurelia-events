/* ==========================================================================
   AURELIA EVENTS & DECOR ATELIER — Interactive Scripts
   Zero dependencies, accessible, smooth animations
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Smooth page fade-in
  requestAnimationFrame(() => document.body.classList.add('loaded'));

  // 1. Scroll progress bar, sticky header & back-to-top
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.scroll-progress');
  const backToTop = document.querySelector('.back-to-top');

  const handleScroll = () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, (scrollY / docHeight) * 100)}%`;
    }
    if (header) {
      header.classList.toggle('scrolled', scrollY > 40);
    }
    if (backToTop) {
      backToTop.classList.toggle('visible', scrollY > 480);
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 2. Mobile navigation drawer
  const navToggle = document.querySelector('.nav-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');

  if (navToggle && mobileDrawer) {
    const drawerLinks = mobileDrawer.querySelectorAll('a');
    drawerLinks.forEach((link, i) => {
      link.style.transitionDelay = `${0.06 * (i + 1)}s`;
    });

    const toggleDrawer = (force) => {
      const isOpen = typeof force === 'boolean' ? force : !mobileDrawer.classList.contains('open');
      mobileDrawer.classList.toggle('open', isOpen);
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    navToggle.addEventListener('click', () => toggleDrawer());
    drawerLinks.forEach((link) => link.addEventListener('click', () => toggleDrawer(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) toggleDrawer(false);
    });
  }

  // 3. Scroll reveal observer
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  // 4. Animated counters
  const counters = document.querySelectorAll('[data-count]');
  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1600;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target + suffix;
      }
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  // 5. Gallery filtering & Lightbox
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));

  if (filterBtns.length && galleryItems.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        galleryItems.forEach((item) => {
          const category = item.getAttribute('data-category');
          const matches = filter === 'all' || category === filter;
          item.classList.toggle('hidden', !matches);
          if (matches) {
            item.style.opacity = '0';
            item.style.transform = 'scale(0.96)';
            requestAnimationFrame(() => {
              item.style.opacity = '1';
              item.style.transform = 'scale(1)';
            });
          }
        });
      });
    });
  }

  const lightbox = document.querySelector('.lightbox');
  if (lightbox && galleryItems.length) {
    const lbImg = lightbox.querySelector('.lightbox-img');
    const lbTitle = lightbox.querySelector('.lightbox-title');
    const lbCat = lightbox.querySelector('.lightbox-cat');
    const lbClose = lightbox.querySelector('.lightbox-close');
    const lbPrev = lightbox.querySelector('.lightbox-prev');
    const lbNext = lightbox.querySelector('.lightbox-next');

    let currentIndex = 0;

    const getVisibleItems = () => galleryItems.filter((item) => !item.classList.contains('hidden'));

    const openLightbox = (item) => {
      const visible = getVisibleItems();
      currentIndex = visible.indexOf(item);
      if (currentIndex === -1) return;
      renderLightbox(visible[currentIndex]);
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    };

    const renderLightbox = (item) => {
      const img = item.querySelector('img');
      const title = item.querySelector('.gallery-title');
      const cat = item.querySelector('.gallery-cat');
      if (img) {
        lbImg.src = img.src;
        lbImg.alt = img.alt;
      }
      if (lbTitle && title) lbTitle.textContent = title.textContent;
      if (lbCat && cat) lbCat.textContent = cat.textContent;
    };

    const closeLightbox = () => {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    };

    const stepLightbox = (dir) => {
      const visible = getVisibleItems();
      if (!visible.length) return;
      currentIndex = (currentIndex + dir + visible.length) % visible.length;
      renderLightbox(visible[currentIndex]);
    };

    galleryItems.forEach((item) => {
      item.addEventListener('click', () => openLightbox(item));
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(item);
        }
      });
    });

    lbClose?.addEventListener('click', closeLightbox);
    lbPrev?.addEventListener('click', () => stepLightbox(-1));
    lbNext?.addEventListener('click', () => stepLightbox(1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    });
  }

  // 6. FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const question = item.querySelector('.faq-question');
    if (!question) return;
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach((other) => {
        other.classList.remove('open');
        const btn = other.querySelector('.faq-question');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 7. Contact / Enquiry Form Handling (No WhatsApp — direct email/callback enquiry)
  const enquiryForm = document.getElementById('enquiry-form');
  const formStatus = document.getElementById('form-status');

  // Pre-select package or event type from URL query string
  if (enquiryForm) {
    const params = new URLSearchParams(window.location.search);
    const pkg = params.get('package');
    const svc = params.get('service');
    if (pkg) {
      const pkgField = enquiryForm.querySelector('#package');
      if (pkgField) pkgField.value = pkg;
    }
    if (svc) {
      const svcField = enquiryForm.querySelector('#event-type');
      if (svcField) svcField.value = svc;
    }

    enquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!enquiryForm.checkValidity()) {
        enquiryForm.reportValidity();
        return;
      }

      const nameInput = enquiryForm.querySelector('#full-name');
      const eventInput = enquiryForm.querySelector('#event-type');
      const dateInput = enquiryForm.querySelector('#event-date');
      const name = nameInput ? nameInput.value.trim() : 'Guest';
      const eventType = eventInput ? eventInput.value : 'celebration';
      const dateText = dateInput && dateInput.value ? ` for ${dateInput.value}` : '';

      if (formStatus) {
        formStatus.innerHTML = `<strong>Thank you, ${escapeHtml(name)}.</strong> Your enquiry for a <em>${escapeHtml(eventType)}</em>${escapeHtml(dateText)} has been received. Our senior event planner will reach out to you by phone or email within 24 hours.`;
        formStatus.classList.add('visible');
        formStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      enquiryForm.reset();
    });
  }

  // 8. Smooth copyright year
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
