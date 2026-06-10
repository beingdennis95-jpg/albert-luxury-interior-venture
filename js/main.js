/* ============================================================
   Albert Real Estate Venture — Main JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', function() {

  // Loader
  var loader = document.getElementById('loader');
  if (loader) {
    setTimeout(function() {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
    }, 1500);
  }

  // Mobile Menu
  var hamburger = document.getElementById('hamburger');
  var nav = document.getElementById('nav');
  var navLinks = document.querySelectorAll('.nav-link');

  function toggleMenu() {
    hamburger.classList.toggle('active');
    nav.classList.toggle('open');
    document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
  }

  function closeMenu() {
    hamburger.classList.remove('active');
    nav.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (hamburger) hamburger.addEventListener('click', toggleMenu);
  navLinks.forEach(function(link) { link.addEventListener('click', closeMenu); });

  // Header scroll effect
  var header = document.getElementById('header');
  function updateHeader() {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // Active nav link — set in HTML per page, no scroll override needed

  // Scroll reveal — uses IntersectionObserver so elements are never stuck invisible
  var revealEls = document.querySelectorAll(
    '.problem-card, .sol-step, .service-re-card, .pkg-card, .md-metric-card, .md-system-item'
  );

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function(el) {
      el.classList.add('pre-reveal');
      observer.observe(el);
    });
  }
  // If IntersectionObserver not supported, elements remain visible (no opacity:0 set)

  // Animate pipeline bars when dashboard scrolls into view
  var dashSection = document.getElementById('dashboard');
  var dashAnimated = false;
  if (dashSection && 'IntersectionObserver' in window) {
    var dashObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting && !dashAnimated) {
          dashAnimated = true;
          document.querySelectorAll('.md-stage-fill').forEach(function(bar) {
            var targetWidth = bar.getAttribute('data-width') || bar.style.width;
            bar.setAttribute('data-width', targetWidth);
            bar.style.width = '0';
            setTimeout(function() {
              bar.style.transition = 'width 1.2s cubic-bezier(0.25,0.46,0.45,0.94)';
              bar.style.width = targetWidth;
            }, 200);
          });
          dashObserver.disconnect();
        }
      });
    }, { threshold: 0.2 });
    dashObserver.observe(dashSection);
  }

  // Contact form handler
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      var submitBtn = contactForm.querySelector('.btn-submit');
      var originalText = submitBtn.textContent;
      submitBtn.textContent = 'Sending...';
      submitBtn.disabled = true;

      var formData = new FormData(contactForm);
      var data = {};
      formData.forEach(function(value, key) { data[key] = value; });
      console.log('Growth Audit request:', data);

      setTimeout(function() {
        submitBtn.textContent = 'Audit Request Sent ✓';
        submitBtn.style.background = '#166534';
        setTimeout(function() {
          submitBtn.textContent = originalText;
          submitBtn.style.background = '';
          submitBtn.disabled = false;
          contactForm.reset();
        }, 3500);
      }, 1500);
    });
  }

  // Smooth navigation for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') return;
      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        var headerHeight = header ? header.offsetHeight : 80;
        var targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });

  // Before / After Slider
  var viewport = document.getElementById('sliderViewport');
  var handle = document.getElementById('sliderHandle');
  var afterPanel = document.getElementById('sliderAfter');

  if (viewport && handle && afterPanel) {
    var isDragging = false;

    function getSplitPercent(clientX) {
      var rect = viewport.getBoundingClientRect();
      var pct = ((clientX - rect.left) / rect.width) * 100;
      return Math.max(5, Math.min(95, pct));
    }

    function setSplit(pct) {
      afterPanel.style.clipPath = 'inset(0 0 0 ' + pct + '%)';
      handle.style.left = pct + '%';
    }

    function onStart(e) {
      isDragging = true;
      handle.classList.add('active');
      document.body.style.cursor = 'ew-resize';
      e.preventDefault();
    }

    function onMove(e) {
      if (!isDragging) return;
      var clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
      setSplit(getSplitPercent(clientX));
      e.preventDefault();
    }

    function onEnd() {
      if (!isDragging) return;
      isDragging = false;
      handle.classList.remove('active');
      document.body.style.cursor = '';
    }

    handle.addEventListener('mousedown', onStart);
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);
    handle.addEventListener('touchstart', onStart, { passive: false });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);

    viewport.addEventListener('click', function(e) {
      if (e.target.closest('.slider-handle')) return;
      setSplit(getSplitPercent(e.clientX));
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        var rect = viewport.getBoundingClientRect();
        var curPct = parseFloat(handle.style.left) || 50;
        var delta = e.key === 'ArrowLeft' ? -2 : 2;
        setSplit(getSplitPercent(rect.left + (curPct / 100) * rect.width + delta));
      }
    });
  }

  // Mobile slider toggle
  function initMobileToggle() {
    var viewportEl = document.getElementById('sliderViewport');
    if (!viewportEl) return;
    if (viewportEl.parentElement.querySelector('.slider-mobile-toggle')) return;
    if (window.innerWidth > 768) return;

    var toggle = document.createElement('div');
    toggle.className = 'slider-mobile-toggle';
    toggle.innerHTML = '<button class="slider-mobile-btn btn-before active" id="mobileBeforeBtn">Before</button><button class="slider-mobile-btn btn-after" id="mobileAfterBtn">After</button>';
    viewportEl.parentElement.insertBefore(toggle, viewportEl);

    var bBtn = document.getElementById('mobileBeforeBtn');
    var aBtn = document.getElementById('mobileAfterBtn');
    var sBefore = document.getElementById('sliderBefore');
    var sAfter = document.getElementById('sliderAfter');

    if (bBtn && aBtn && sBefore && sAfter) {
      bBtn.addEventListener('click', function() {
        bBtn.classList.add('active'); aBtn.classList.remove('active');
        sBefore.classList.remove('hidden'); sBefore.classList.add('active');
        sAfter.classList.remove('active');
      });
      aBtn.addEventListener('click', function() {
        aBtn.classList.add('active'); bBtn.classList.remove('active');
        sAfter.classList.add('active');
        sBefore.classList.remove('active'); sBefore.classList.add('hidden');
      });
    }
  }

  initMobileToggle();
  window.addEventListener('resize', function() {
    var toggle = document.querySelector('.slider-mobile-toggle');
    if (window.innerWidth <= 768 && !toggle) initMobileToggle();
    if (window.innerWidth > 768 && toggle) {
      toggle.remove();
      var sb = document.getElementById('sliderBefore');
      var sa = document.getElementById('sliderAfter');
      if (sb) sb.classList.remove('hidden', 'active');
      if (sa) sa.classList.remove('active');
    }
  });

});
