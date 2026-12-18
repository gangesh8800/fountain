// main.js — nav, header, hero slider, scroll effects, videos, photo viewer.

(function () {
  'use strict';

  // Mobile nav toggle (the button is only shown on small screens).
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.nav-links');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      toggle.classList.toggle('is-open', open);
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        nav.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
        toggle.classList.remove('is-open');
      }
    });
  }

  // Header: transparent over the home hero, solid navy after 80px.
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 80);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Reveal on scroll: each block fades up once, 120ms apart from its
  // siblings. Without the observer, or for reduced motion, everything
  // stays visible.
  document.documentElement.classList.add('js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Videos stay silent until the visitor unmutes one. They pause
  // off-screen and never autoplay for reduced-motion visitors.
  // The video file itself only loads when a visitor scrolls to it
  // (or taps its sound button), so the page does not download
  // all three videos up front.
  var videoCards = document.querySelectorAll('.video-card');
  for (var i = 0; i < videoCards.length; i++) {
    (function (card) {
      var video = card.querySelector('video');
      var soundBtn = card.querySelector('.sound-btn');
      if (!video || !soundBtn) { return; }
      function loadVideo() {
        if (video.getAttribute('data-src') && !video.getAttribute('src')) {
          video.setAttribute('src', video.getAttribute('data-src'));
          video.load();
        }
      }
      soundBtn.addEventListener('click', function () {
        loadVideo();
        video.muted = !video.muted;
        var on = !video.muted;
        soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        soundBtn.setAttribute('aria-label', on ? 'Mute video sound' : 'Unmute video sound');
        if (on) { video.play(); }
      });
      if (reduceMotion) {
        video.removeAttribute('autoplay');
        video.pause();
      } else if ('IntersectionObserver' in window) {
        var videoObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) { loadVideo(); video.play(); }
            else { video.pause(); }
          });
        }, { threshold: 0.2 });
        videoObserver.observe(video);
      }
    })(videoCards[i]);
  }

  // Headlines and paragraphs present themselves word by word
  // when they scroll into view: words flow in one after another,
  // keeping their original styling (highlighted words stay
  // highlighted). Paragraphs with links are left as plain text,
  // and without the observer — or for reduced motion — every
  // word simply shows as normal.
  // Elements marked .split-text belong to the scattered-text
  // animation in js/scatter.js, so they are left out here to
  // avoid animating the same words twice.
  var titleEls = Array.prototype.filter.call(document.querySelectorAll(
    '.sec-head h2, .intro-copy h2, .solutions-title, .closing h2, ' +
    '.cta-band h2, .where h2, .page-hero h1'
  ), function (el) { return !el.classList.contains('split-text'); });
  var flowParaEls = [];
  document.querySelectorAll(
    'main .sec-head p, main .intro-copy p, main .solutions-intro > p, ' +
    'main .detail-copy p, main .narrow p, main .where-lede, main .step p, ' +
    'main .check-item p, main .closing p, main .cta-band p, main .page-hero .lede'
  ).forEach(function (el) {
    if (el.classList.contains('eyebrow')) { return; }
    if (el.classList.contains('split-text')) { return; }
    if (el.querySelector('a, button')) { return; }
    if (!el.textContent.trim()) { return; }
    flowParaEls.push(el);
  });

  if (!reduceMotion && 'IntersectionObserver' in window &&
      (titleEls.length || flowParaEls.length)) {
    var pendingFlow = [];

    // Wrap each word in a span. The gap between words shrinks
    // for long text, so the whole flow never takes too long:
    // headlines finish within ~0.7s of stagger, paragraphs ~1.2s.
    function splitWords(el, maxStagger, maxStep) {
      var words = el.textContent.trim().split(/\s+/).length;
      var step = words > 1 ? Math.min(maxStep, maxStagger / (words - 1)) : 0;
      var counter = { n: 0 };
      function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (child) {
          if (child.nodeType === 3) {
            var frag = document.createDocumentFragment();
            child.textContent.split(/(\s+)/).forEach(function (part) {
              if (!part) { return; }
              if (/^\s+$/.test(part)) {
                frag.appendChild(document.createTextNode(' '));
              } else {
                var span = document.createElement('span');
                span.className = 'word';
                span.textContent = part;
                span.style.transitionDelay = Math.round(counter.n * step) + 'ms';
                counter.n += 1;
                frag.appendChild(span);
              }
            });
            node.replaceChild(frag, child);
          } else if (child.nodeType === 1 && child.tagName !== 'BR') {
            walk(child);
          }
        });
      }
      // Keep the plain text available to screen readers.
      el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
      walk(el);
      el.querySelectorAll('.word').forEach(function (w) {
        w.setAttribute('aria-hidden', 'true');
      });
    }

    function showFlow(el) {
      var at = pendingFlow.indexOf(el);
      if (at === -1) { return; }
      pendingFlow.splice(at, 1);
      el.classList.add('words-in');
      // Fail-safe: once the words have had time to arrive, drop
      // the armed state so nothing can stay hidden.
      setTimeout(function () {
        el.classList.remove('words-armed');
        el.querySelectorAll('.word').forEach(function (w) {
          w.style.transitionDelay = '';
        });
      }, 2200);
    }

    var flowObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          flowObserver.unobserve(entry.target);
          showFlow(entry.target);
        }
      });
    }, { threshold: 0.25, rootMargin: '0px 0px 5% 0px' });

    titleEls.forEach(function (el) {
      splitWords(el, 700, 70);
      el.classList.add('words-armed');
      pendingFlow.push(el);
      flowObserver.observe(el);
    });
    flowParaEls.forEach(function (el) {
      splitWords(el, 1200, 45);
      el.classList.add('flow-text');
      el.classList.add('words-armed');
      pendingFlow.push(el);
      flowObserver.observe(el);
    });

    // Backstop, same idea as the reveal one: text already in
    // view shows even if the observer never fires.
    function flowInView() {
      pendingFlow.slice().forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.02 && rect.bottom > 0) {
          flowObserver.unobserve(el);
          showFlow(el);
        }
      });
    }
    window.addEventListener('scroll', flowInView, { passive: true });
    window.addEventListener('load', flowInView);
    flowInView();
  }

  // Blocks handled by js/scatter.js (.split-text, .reveal-card,
  // .reveal-img) are left out of this reveal, both the blocks
  // themselves and containers holding them, so nothing animates
  // twice. If the GSAP CDN fails, those blocks simply stay
  // visible, which is the safe outcome.
  var revealEls = Array.prototype.filter.call(
    document.querySelectorAll('.reveal'),
    function (el) {
      return !el.classList.contains('reveal-card') &&
        !el.querySelector('.split-text, .reveal-card, .reveal-img');
    });
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var pendingReveal = [];
    var revealObserver = null;

    // Show one element (with a small stagger among its siblings),
    // then disarm it so no animation state can keep it hidden and
    // hover effects work normally afterwards.
    function revealEl(el) {
      var at = pendingReveal.indexOf(el);
      if (at === -1) { return; }
      pendingReveal.splice(at, 1);
      if (revealObserver) { revealObserver.unobserve(el); }
      var siblings = Array.prototype.filter.call(el.parentNode.children, function (child) {
        return child.classList && child.classList.contains('reveal');
      });
      var index = Math.min(siblings.indexOf(el), 5);
      var delay = index > 0 ? index * 120 : 0;
      // Project photos arrange themselves top to bottom: photos
      // drop in row by row, left to right, like a cascade.
      if (el.classList.contains('proj')) {
        var pos = siblings.indexOf(el);
        var cols = 1;
        var gridStyle = window.getComputedStyle(el.parentNode);
        if (gridStyle.display === 'grid' && gridStyle.gridTemplateColumns) {
          cols = Math.max(1, gridStyle.gridTemplateColumns.split(' ').length);
        }
        var row = Math.floor(pos / cols);
        var col = pos % cols;
        delay = Math.min(row * 170 + col * 110, 1100);
      }
      if (delay) { el.style.transitionDelay = delay + 'ms'; }
      el.classList.add('is-visible');
      // Fail-safe final state: after the animation has had time to
      // finish, remove the armed (hiding) class entirely. Even if
      // the wipe/fade transition glitched, the element ends up
      // fully visible with no clip-path.
      setTimeout(function () {
        el.style.transitionDelay = '';
        el.classList.add('reveal-done');
        el.classList.remove('reveal-armed');
      }, delay + 1400);
    }

    // Backstop: anything already in (or near) the viewport gets
    // revealed even if the observer never fires for it.
    function revealInView() {
      pendingReveal.slice().forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.05 && rect.bottom > 0) {
          revealEl(el);
        }
      });
    }

    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { revealEl(entry.target); }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 10% 0px' });

    revealEls.forEach(function (el) {
      // Arm (hide) only now, immediately before observing, so a
      // failure anywhere earlier leaves content visible.
      el.classList.add('reveal-armed');
      pendingReveal.push(el);
      revealObserver.observe(el);
    });

    // Observer backstops: check on scroll/resize/load, plus a
    // short interval until everything has been revealed.
    window.addEventListener('scroll', revealInView, { passive: true });
    window.addEventListener('resize', revealInView);
    window.addEventListener('load', revealInView);
    revealInView();
    var revealChecks = 0;
    var revealTimer = setInterval(function () {
      revealInView();
      revealChecks += 1;
      // The scroll/resize listeners stay as the long-term backstop.
      if (!pendingReveal.length || revealChecks > 40) { clearInterval(revealTimer); }
    }, 700);
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
      el.classList.add('reveal-done');
    });
  }

  // Photo viewer: clicking a work photo opens it big on screen,
  // with its caption and arrows (or a swipe) to browse the gallery.
  var galleryFigures = document.querySelectorAll('.proj, .detail-photo');
  if (galleryFigures.length) {
    var gallery = [];
    galleryFigures.forEach(function (figure) {
      var img = figure.querySelector('img');
      if (!img) { return; }
      var caption = figure.querySelector('figcaption');
      var title = '';
      var place = '';
      if (caption) {
        var small = caption.querySelector('small');
        place = small ? small.textContent.trim() : '';
        for (var n = 0; n < caption.childNodes.length; n++) {
          if (caption.childNodes[n].nodeType === 3) {
            title += caption.childNodes[n].textContent;
          }
        }
        title = title.trim();
      }
      if (!title) { title = img.getAttribute('alt') || ''; }
      gallery.push({
        src: img.currentSrc || img.src,
        alt: img.getAttribute('alt') || '',
        title: title,
        place: place,
        figure: figure
      });
    });

    // Build the viewer once; it stays hidden until a photo is clicked.
    var viewer = document.createElement('div');
    viewer.className = 'photo-viewer';
    viewer.setAttribute('role', 'dialog');
    viewer.setAttribute('aria-modal', 'true');
    viewer.setAttribute('aria-label', 'Photo viewer');
    viewer.hidden = true;
    viewer.innerHTML =
      '<button type="button" class="photo-viewer-close" aria-label="Close photo viewer">' +
        '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '</button>' +
      '<button type="button" class="photo-viewer-prev" aria-label="Previous photo">' +
        '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</button>' +
      '<figure class="photo-viewer-figure">' +
        '<img class="photo-viewer-img" alt="">' +
        '<figcaption class="photo-viewer-caption"></figcaption>' +
      '</figure>' +
      '<button type="button" class="photo-viewer-next" aria-label="Next photo">' +
        '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</button>';
    document.body.appendChild(viewer);

    var viewerImg = viewer.querySelector('.photo-viewer-img');
    var viewerCaption = viewer.querySelector('.photo-viewer-caption');
    var closeBtn = viewer.querySelector('.photo-viewer-close');
    var prevBtn = viewer.querySelector('.photo-viewer-prev');
    var nextBtn = viewer.querySelector('.photo-viewer-next');
    var currentIndex = 0;
    var lastFocused = null;

    function showPhoto(index) {
      currentIndex = (index + gallery.length) % gallery.length;
      var item = gallery[currentIndex];
      viewerImg.src = item.src;
      viewerImg.alt = item.alt;
      var captionHtml = item.title;
      if (item.place) { captionHtml += '<small>' + item.place + '</small>'; }
      if (gallery.length > 1) {
        captionHtml += '<span class="photo-viewer-count">' + (currentIndex + 1) + ' / ' + gallery.length + '</span>';
      }
      viewerCaption.innerHTML = captionHtml;
      var showNav = gallery.length > 1;
      prevBtn.style.display = showNav ? '' : 'none';
      nextBtn.style.display = showNav ? '' : 'none';
      // Warm the cache for the neighbours so the arrows feel instant.
      [currentIndex - 1, currentIndex + 1].forEach(function (i) {
        var neighbour = gallery[(i + gallery.length) % gallery.length];
        if (neighbour) { var pre = new Image(); pre.src = neighbour.src; }
      });
    }

    function openViewer(index) {
      lastFocused = document.activeElement;
      showPhoto(index);
      viewer.hidden = false;
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeViewer() {
      viewer.hidden = true;
      document.body.style.overflow = '';
      if (lastFocused && lastFocused.focus) { lastFocused.focus(); }
    }

    gallery.forEach(function (item, index) {
      var figure = item.figure;
      figure.setAttribute('tabindex', '0');
      figure.setAttribute('role', 'button');
      figure.setAttribute('aria-label', 'View larger photo: ' + item.title);
      figure.addEventListener('click', function () { openViewer(index); });
      figure.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openViewer(index);
        }
      });
    });

    closeBtn.addEventListener('click', closeViewer);
    prevBtn.addEventListener('click', function () { showPhoto(currentIndex - 1); });
    nextBtn.addEventListener('click', function () { showPhoto(currentIndex + 1); });
    // Clicking the dark area around the photo closes the viewer.
    viewer.addEventListener('click', function (event) {
      if (event.target === viewer) { closeViewer(); }
    });
    document.addEventListener('keydown', function (event) {
      if (viewer.hidden) { return; }
      if (event.key === 'Escape') { closeViewer(); }
      else if (event.key === 'ArrowLeft') { showPhoto(currentIndex - 1); }
      else if (event.key === 'ArrowRight') { showPhoto(currentIndex + 1); }
    });

    // Swipe left or right on touch screens to browse.
    var touchStartX = null;
    viewer.addEventListener('touchstart', function (event) {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    viewer.addEventListener('touchend', function (event) {
      if (touchStartX === null) { return; }
      var dx = event.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) < 40) { return; }
      if (dx < 0) { showPhoto(currentIndex + 1); }
      else { showPhoto(currentIndex - 1); }
    }, { passive: true });
  }

  // ---------- Hero slider (home page) ----------
  // Photos shift on their own every 4.5 seconds, with a gold
  // progress fill in the active dot counting down to the change.
  // Keeps shifting even while the mouse rests on it. It only
  // pauses while the tab is hidden or keyboard focus is on the
  // slider controls, and never auto-plays for reduced-motion
  // visitors. Dots, arrows and swipe all work, and auto-play
  // carries on after any of them is used.
  var hero = document.querySelector('.hero-slider');
  if (hero) {
    var slides = hero.querySelectorAll('.hero-slide');
    var dotsWrap = hero.querySelector('.hero-dots');
    var heroPrevBtn = hero.querySelector('.hero-arrow-prev');
    var heroNextBtn = hero.querySelector('.hero-arrow-next');
    var current = 0;
    var timer = null;
    var paused = false;
    var dots = [];

    // Build one dot per slide.
    slides.forEach(function (slide, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hero-dot';
      dot.setAttribute('aria-label', 'Show slide ' + (i + 1) + ' of ' + slides.length);
      var fill = document.createElement('span');
      fill.className = 'hero-dot-fill';
      fill.setAttribute('aria-hidden', 'true');
      dot.appendChild(fill);
      dot.addEventListener('click', function () { goTo(i); restart(); });
      dotsWrap.appendChild(dot);
      dots.push(dot);
    });

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        var active = i === current;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
        // Keep keyboard focus out of slides that are not showing.
        slide.querySelectorAll('a').forEach(function (link) {
          if (active) { link.removeAttribute('tabindex'); }
          else { link.setAttribute('tabindex', '-1'); }
        });
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === current);
        dot.setAttribute('aria-current', i === current ? 'true' : 'false');
      });
      resetFill();
    }

    // Restart the progress fill from empty, in step with the timer.
    function resetFill() {
      var activeFill = dots[current] && dots[current].querySelector('.hero-dot-fill');
      if (activeFill) {
        activeFill.style.animation = 'none';
        void activeFill.offsetWidth; // reflow, so the animation restarts
        activeFill.style.animation = '';
      }
    }

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
    }
    function start() {
      stop();
      if (reduceMotion || paused || slides.length < 2) { return; }
      resetFill();
      timer = setInterval(function () { goTo(current + 1); }, 4500);
    }
    function restart() { start(); }

    if (heroPrevBtn) { heroPrevBtn.addEventListener('click', function () { goTo(current - 1); restart(); }); }
    if (heroNextBtn) { heroNextBtn.addEventListener('click', function () { goTo(current + 1); restart(); }); }

    // Pause only for keyboard focus on the slider controls.
    // A mouse resting on the hero, or clicking an arrow or dot,
    // must not stop the photos shifting on their own.
    function setPaused(value) {
      paused = value;
      hero.classList.toggle('is-paused', value);
    }
    hero.addEventListener('focusin', function (event) {
      var target = event.target;
      var keyboardFocus = target && target.matches && target.matches(':focus-visible');
      if (keyboardFocus) { setPaused(true); stop(); }
    });
    hero.addEventListener('focusout', function (event) {
      // Moving between controls inside the hero keeps the pause;
      // focus leaving the hero altogether resumes auto-play.
      if (event.relatedTarget && hero.contains(event.relatedTarget)) { return; }
      if (paused) { setPaused(false); start(); }
    });

    // Swipe left or right to change slide.
    var heroTouchX = null;
    hero.addEventListener('touchstart', function (event) {
      heroTouchX = event.changedTouches[0].clientX;
    }, { passive: true });
    hero.addEventListener('touchend', function (event) {
      if (heroTouchX === null) { return; }
      var dx = event.changedTouches[0].clientX - heroTouchX;
      heroTouchX = null;
      if (Math.abs(dx) < 45) { return; }
      goTo(dx < 0 ? current + 1 : current - 1);
      restart();
    }, { passive: true });

    // Pause when the tab is hidden, resume when it is back.
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { hero.classList.add('is-paused'); stop(); }
      else { hero.classList.toggle('is-paused', paused); start(); }
    });

    goTo(0);
    start();
  }

  // ---------- Stats count up when the bar scrolls into view ----------
  var statNumbers = document.querySelectorAll('.stat [data-count]');
  if (statNumbers.length && 'IntersectionObserver' in window) {
    var statObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        statObserver.unobserve(entry.target);
        var el = entry.target;
        var target = parseInt(el.getAttribute('data-count'), 10);
        if (reduceMotion || isNaN(target)) { el.textContent = target; return; }
        var startTime = null;
        var duration = 2000;
        function tick(now) {
          if (!startTime) { startTime = now; }
          var progress = Math.min((now - startTime) / duration, 1);
          // Ease out so the number settles gently.
          var eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(target * eased);
          if (progress < 1) { requestAnimationFrame(tick); }
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });
    statNumbers.forEach(function (el) { statObserver.observe(el); });
  }

  // ---------- Process line draws between the steps ----------
  var stepsBlocks = document.querySelectorAll('.steps');
  if (stepsBlocks.length && 'IntersectionObserver' in window) {
    var stepsObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('line-drawn');
          stepsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    stepsBlocks.forEach(function (el) { stepsObserver.observe(el); });
  } else {
    stepsBlocks.forEach(function (el) { el.classList.add('line-drawn'); });
  }

  // ---------- Photo strip: pause the leftward shift on touch ----------
  var photoStrip = document.querySelector('.photo-strip');
  if (photoStrip) {
    photoStrip.addEventListener('touchstart', function () {
      photoStrip.classList.add('is-paused');
    }, { passive: true });
    photoStrip.addEventListener('touchend', function () {
      setTimeout(function () { photoStrip.classList.remove('is-paused'); }, 2500);
    }, { passive: true });
  }

  // ---------- Customer reviews carousel (home page) ----------
  // One large review card at a time, sliding on its own every
  // 5 seconds and wrapping back to the first. Pauses on hover,
  // touch and keyboard focus; arrows and dots jump to a review.
  // Never auto-plays for reduced-motion visitors.
  var reviewsCarousel = document.querySelector('.reviews-carousel');
  if (reviewsCarousel) {
    var reviewsTrack = reviewsCarousel.querySelector('.reviews-track');
    var reviewCards = reviewsCarousel.querySelectorAll('.review-card');
    var reviewsDotsWrap = reviewsCarousel.querySelector('.reviews-dots');
    var reviewsPrevBtn = reviewsCarousel.querySelector('.reviews-prev');
    var reviewsNextBtn = reviewsCarousel.querySelector('.reviews-next');
    var reviewIndex = 0;
    var reviewsTimer = null;
    var reviewsPaused = false;
    var reviewsDots = [];

    function showReview(index) {
      reviewIndex = (index + reviewCards.length) % reviewCards.length;
      var viewport = reviewsCarousel.querySelector('.reviews-viewport');
      var step = viewport ? viewport.offsetWidth : 0;
      reviewsTrack.style.transform = 'translateX(' + (-reviewIndex * step) + 'px)';
      reviewCards.forEach(function (card, i) {
        card.setAttribute('aria-hidden', i === reviewIndex ? 'false' : 'true');
      });
      reviewsDots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === reviewIndex);
        dot.setAttribute('aria-current', i === reviewIndex ? 'true' : 'false');
      });
    }
    function buildReviewsDots() {
      reviewsDotsWrap.innerHTML = '';
      reviewsDots = [];
      reviewCards.forEach(function (card, i) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'reviews-dot';
        dot.setAttribute('aria-label', 'Show review ' + (i + 1) + ' of ' + reviewCards.length);
        dot.addEventListener('click', function () { showReview(i); restartReviews(); });
        reviewsDotsWrap.appendChild(dot);
        reviewsDots.push(dot);
      });
    }
    function stopReviews() {
      if (reviewsTimer) { clearInterval(reviewsTimer); reviewsTimer = null; }
    }
    function startReviews() {
      stopReviews();
      if (reduceMotion || reviewsPaused || reviewCards.length < 2) { return; }
      reviewsTimer = setInterval(function () {
        showReview(reviewIndex + 1);
      }, 5000);
    }
    function restartReviews() { startReviews(); }

    if (reviewsPrevBtn) {
      reviewsPrevBtn.addEventListener('click', function () {
        showReview(reviewIndex - 1); restartReviews();
      });
    }
    if (reviewsNextBtn) {
      reviewsNextBtn.addEventListener('click', function () {
        showReview(reviewIndex + 1); restartReviews();
      });
    }

    reviewsCarousel.addEventListener('mouseenter', function () { reviewsPaused = true; stopReviews(); });
    reviewsCarousel.addEventListener('mouseleave', function () { reviewsPaused = false; startReviews(); });
    reviewsCarousel.addEventListener('focusin', function () { reviewsPaused = true; stopReviews(); });
    reviewsCarousel.addEventListener('focusout', function () { reviewsPaused = false; startReviews(); });
    reviewsCarousel.addEventListener('touchstart', function () { reviewsPaused = true; stopReviews(); }, { passive: true });
    reviewsCarousel.addEventListener('touchend', function () {
      reviewsPaused = false;
      setTimeout(startReviews, 4000);
    }, { passive: true });

    // Swipe left or right to move between reviews.
    var reviewsTouchX = null;
    reviewsCarousel.addEventListener('touchstart', function (event) {
      reviewsTouchX = event.changedTouches[0].clientX;
    }, { passive: true });
    reviewsCarousel.addEventListener('touchend', function (event) {
      if (reviewsTouchX === null) { return; }
      var dx = event.changedTouches[0].clientX - reviewsTouchX;
      reviewsTouchX = null;
      if (Math.abs(dx) < 45) { return; }
      showReview(dx < 0 ? reviewIndex + 1 : reviewIndex - 1);
    }, { passive: true });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stopReviews(); } else { startReviews(); }
    });

    var reviewsResizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(reviewsResizeTimer);
      reviewsResizeTimer = setTimeout(function () { showReview(reviewIndex); }, 200);
    });

    buildReviewsDots();
    showReview(0);
    startReviews();
  }

  // ---------- Scroll progress bar, floating buttons, back to top ----------
  // Added here so every page gets them without repeating markup.
  var logoImg = document.querySelector('.brand-logo');
  var assetBase = '';
  if (logoImg) {
    assetBase = (logoImg.getAttribute('src') || '').replace('assets/images/logo.jpg', '');
  }

  var progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);

  var floatActions = document.createElement('div');
  floatActions.className = 'float-actions';
  floatActions.innerHTML =
    '<a class="float-btn float-call" href="tel:+919711427227" aria-label="Call Global Water Fountains">' +
      '<img src="' + assetBase + 'assets/icons/call.svg" alt="" width="26" height="26">' +
    '</a>' +
    '<a class="float-btn float-wa" href="https://wa.me/919711427227?text=Hello%2C%20I%20want%20to%20enquire%20about%20a%20water%20fountain%20for%20my%20place." target="_blank" rel="noopener" aria-label="Chat on WhatsApp">' +
      '<img src="' + assetBase + 'assets/icons/whatsapp.svg" alt="" width="26" height="26">' +
    '</a>';
  document.body.appendChild(floatActions);

  var backToTop = document.createElement('button');
  backToTop.type = 'button';
  backToTop.className = 'back-to-top';
  backToTop.setAttribute('aria-label', 'Back to top');
  backToTop.innerHTML =
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' +
    '<path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
  document.body.appendChild(backToTop);

  var ticking = false;
  function onScrollEffects() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.scrollY / max : 0;
    progress.style.width = (ratio * 100) + '%';
    backToTop.classList.toggle('show', window.scrollY > 600);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScrollEffects);
    }
  }, { passive: true });
  onScrollEffects();
})();
