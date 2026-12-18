// scatter.js — scattered text assembly, card and image reveals.
//
// Headings, labels and paragraphs marked .split-text break into
// words; each word flies in from a random direction and settles
// into place when the text scrolls into view. Cards marked
// .reveal-card fade up with a stagger, and photos marked
// .reveal-img scale down inside a clip-path reveal.
//
// Safety first: nothing is hidden in CSS. Text is only split and
// hidden here, after GSAP has loaded successfully, so if the CDN
// is unreachable or anything errors, the page simply shows as
// normal. Reduced-motion visitors get no animation at all.

(function () {
  'use strict';

  function init() {
    var reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) { return; }

    // No GSAP, no animation — and nothing was hidden, so the
    // page is already complete.
    if (!window.gsap || !window.ScrollTrigger) { return; }

    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);
    if (window.SplitText) { gsap.registerPlugin(window.SplitText); }

    // Smaller scatter on phones, so words stay near their home.
    var range = window.innerWidth < 768 ? 0.5 : 1;

    // Tweens waiting for their scroll trigger, kept for the
    // backstop check at the bottom.
    var waiting = [];

    // Wrap each word in a span. SplitText does it when available;
    // otherwise the same job is done by hand, keeping nested
    // styling (highlighted words stay highlighted).
    function splitWords(el) {
      el.setAttribute('aria-label',
        el.textContent.replace(/\s+/g, ' ').trim());
      var words = [];
      if (window.SplitText) {
        try {
          var split = window.SplitText.create(el, {
            type: 'words',
            tag: 'span',
            wordsClass: 'scatter-word'
          });
          words = split.words || [];
        } catch (err) {
          words = [];
        }
      }
      if (!words.length) {
        (function walk(node) {
          Array.prototype.slice.call(node.childNodes).forEach(function (child) {
            if (child.nodeType === 3) {
              var frag = document.createDocumentFragment();
              child.textContent.split(/(\s+)/).forEach(function (part) {
                if (!part) { return; }
                if (/^\s+$/.test(part)) {
                  frag.appendChild(document.createTextNode(' '));
                } else {
                  var span = document.createElement('span');
                  span.className = 'scatter-word';
                  span.textContent = part;
                  frag.appendChild(span);
                  words.push(span);
                }
              });
              node.replaceChild(frag, child);
            } else if (child.nodeType === 1 && child.tagName !== 'BR') {
              walk(child);
            }
          });
        })(el);
      }
      words.forEach(function (word) {
        word.setAttribute('aria-hidden', 'true');
      });
      return words;
    }

    // --- Scattered text assembly ---
    document.querySelectorAll('.split-text').forEach(function (el) {
      if (!el.textContent.trim()) { return; }
      var words = splitWords(el);
      if (!words.length) { return; }
      var tween = gsap.fromTo(words,
        {
          opacity: 0,
          x: function () { return gsap.utils.random(-150, 150) * range; },
          y: function () { return gsap.utils.random(-100, 100) * range; },
          rotation: function () { return gsap.utils.random(-15, 15); },
          filter: 'blur(4px)'
        },
        {
          opacity: 1,
          x: 0,
          y: 0,
          rotation: 0,
          filter: 'blur(0px)',
          duration: 0.9,
          ease: 'power3.out',
          stagger: { each: 0.04, from: 'random' },
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true
          },
          onComplete: function () {
            // Leave no inline styles behind, so hover effects and
            // layout behave exactly as before.
            gsap.set(words, { clearProps: 'all' });
          }
        });
      waiting.push({ el: el, tween: tween });
    });

    // --- Cards fade up, staggered within each group ---
    var cards = gsap.utils.toArray('.reveal-card');
    if (cards.length) {
      // Hidden only now, with GSAP confirmed working.
      gsap.set(cards, { opacity: 0, y: 60 });
      window.ScrollTrigger.batch(cards, {
        start: 'top 85%',
        once: true,
        onEnter: function (batch) {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out',
            stagger: 0.12,
            overwrite: true,
            onComplete: function () {
              gsap.set(batch, { clearProps: 'all' });
            }
          });
        }
      });
      cards.forEach(function (card) {
        waiting.push({ el: card, card: true });
      });
    }

    // --- Photos scale down inside a clip reveal ---
    document.querySelectorAll('.reveal-img').forEach(function (img) {
      var tween = gsap.fromTo(img,
        { scale: 1.1, clipPath: 'inset(0 0 100% 0)' },
        {
          scale: 1,
          clipPath: 'inset(0 0 0% 0)',
          duration: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: img,
            start: 'top 85%',
            once: true
          },
          onComplete: function () {
            gsap.set(img, { clearProps: 'all' });
          }
        });
      waiting.push({ el: img, tween: tween });
    });

    // Positions shift as photos load, so recalculate then.
    window.addEventListener('load', function () {
      window.ScrollTrigger.refresh();
    });

    // Backstop: if a trigger somehow never fires for something
    // already on screen, play it (or simply show it) rather than
    // leaving content hidden.
    var checks = 0;
    var backstop = setInterval(function () {
      checks += 1;
      waiting = waiting.filter(function (item) {
        var rect = item.el.getBoundingClientRect();
        var onScreen = rect.top < window.innerHeight * 0.9 &&
          rect.bottom > 0;
        if (!onScreen) { return true; }
        if (item.card) {
          if (Number(gsap.getProperty(item.el, 'opacity')) < 1 &&
              !gsap.isTweening(item.el)) {
            gsap.to(item.el, {
              opacity: 1, y: 0, duration: 0.8, ease: 'power2.out',
              overwrite: true,
              onComplete: function () {
                gsap.set(item.el, { clearProps: 'all' });
              }
            });
          }
          return false;
        }
        if (item.tween && item.tween.progress() === 0 &&
            !item.tween.isActive()) {
          item.tween.play();
        }
        return false;
      });
      if (!waiting.length || checks > 20) { clearInterval(backstop); }
    }, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
