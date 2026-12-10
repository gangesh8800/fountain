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
})();
