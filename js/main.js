// main.js — nav toggle, header, video sound, scroll reveals.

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

  // Header: transparent over the home hero, solid once scrolled.
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Reveal on scroll: each block fades up once, 80ms apart from its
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

  var revealEls = document.querySelectorAll('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var siblings = Array.prototype.filter.call(el.parentNode.children, function (child) {
            return child.classList && child.classList.contains('reveal');
          });
          var index = siblings.indexOf(el);
          if (index > 0) {
            el.style.transitionDelay = (index * 80) + 'ms';
            setTimeout(function () { el.style.transitionDelay = ''; }, 700 + index * 80);
          }
          el.classList.add('is-visible');
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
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
})();
