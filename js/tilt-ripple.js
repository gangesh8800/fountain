/* 3D tilt on cards, live water ripples in the dark services
   panel and the light sections, and a gentle parallax on
   the layered photos.
   Everything here is decoration only: if this file fails to
   load, or the visitor prefers reduced motion, the page works
   exactly as before. */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduceMotion.matches) return;

  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ---------------------------------------------------------
     1. 3D tilt: service cards and Our Work photos lean a
     little towards the mouse, with a soft light following
     the pointer across the card. Mouse / pen only — touch
     screens keep the normal tap behaviour.
     --------------------------------------------------------- */
  function addTilt(card, maxDeg, liftPx) {
    var shine = document.createElement('span');
    shine.className = 'tilt-shine';
    shine.setAttribute('aria-hidden', 'true');
    card.appendChild(shine);
    card.classList.add('tilt-ready');

    var leaveTimer = null;

    card.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'touch') return;
      /* Do not fight the scroll-reveal animation: while a card
         is still armed and waiting to appear, or GSAP is
         mid-animation on it, leave its transform alone. */
      if (card.classList.contains('reveal-armed') &&
          !card.classList.contains('is-visible')) return;
      if (card.style.transform && !card.classList.contains('is-tilting')) return;

      var rect = card.getBoundingClientRect();
      var px = (event.clientX - rect.left) / rect.width;   /* 0 to 1 */
      var py = (event.clientY - rect.top) / rect.height;   /* 0 to 1 */
      var rotateY = (px - 0.5) * 2 * maxDeg;
      var rotateX = (0.5 - py) * 2 * maxDeg;

      if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = null; }
      card.classList.add('is-tilting');
      card.style.transform =
        'perspective(900px) translateY(' + liftPx + 'px)' +
        ' rotateX(' + rotateX.toFixed(2) + 'deg)' +
        ' rotateY(' + rotateY.toFixed(2) + 'deg)';
      shine.style.setProperty('--shine-x', (px * 100).toFixed(1) + '%');
      shine.style.setProperty('--shine-y', (py * 100).toFixed(1) + '%');
    });

    card.addEventListener('pointerleave', function () {
      if (!card.classList.contains('is-tilting')) return;
      card.classList.remove('is-tilting');
      /* Smoothly settle back using the card's normal transition,
         then hand the transform back to the stylesheet. */
      card.style.transform = '';
      leaveTimer = setTimeout(function () { leaveTimer = null; }, 450);
    });
  }

  if (finePointer.matches) {
    document.querySelectorAll('.svc').forEach(function (card) {
      addTilt(card, 6, -6);
    });
    document.querySelectorAll('.proj').forEach(function (photo) {
      addTilt(photo, 5, -5);
    });
  }

  /* ---------------------------------------------------------
     2. Live water ripples: faint rings spread out like drops
     landing on water, in the dark Why Choose Us panel and
     now in the plain white / ice sections too (anything
     marked .ripple-zone). A drop also lands where the mouse
     moves, or where a finger taps. Each canvas sits behind
     the section content, only sections on screen animate
     (one shared loop), it pauses when the tab is hidden,
     and runs at about 30 frames a second to stay light.
     --------------------------------------------------------- */
  var rippleZones = [];

  function makeRippleZone(el, dark) {
    var canvas = document.createElement('canvas');
    canvas.className = 'ripple-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    el.insertBefore(canvas, el.firstChild);

    var zone = {
      el: el,
      canvas: canvas,
      ctx: canvas.getContext('2d'),
      dark: dark,
      drops: [],
      w: 0,
      h: 0,
      visible: false,
      /* Dark panel keeps its livelier pace; light sections
         get a slower, quieter drop so text stays calm. */
      autoEvery: dark ? 1100 : 1800,
      pointerEvery: dark ? 420 : 450,
      maxDrops: dark ? 15 : 12,
      lastAutoDrop: 0,
      lastPointerDrop: 0
    };

    zone.size = function () {
      var rect = el.getBoundingClientRect();
      /* Phones render at 1x and only the top 900px of a tall
         section gets a canvas, so stacked sections stay
         cheap to animate. */
      var dpr = rect.width < 768
        ? 1
        : Math.min(window.devicePixelRatio || 1, 1.5);
      zone.w = rect.width;
      zone.h = Math.min(rect.height, 900);
      canvas.width = Math.round(zone.w * dpr);
      canvas.height = Math.round(zone.h * dpr);
      canvas.style.height = zone.h + 'px';
      zone.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    zone.addDrop = function (x, y, gold, strong) {
      if (zone.drops.length >= zone.maxDrops) zone.drops.shift();
      zone.drops.push({ x: x, y: y, born: performance.now(),
        gold: !!gold, strong: !!strong });
    };

    zone.draw = function (now) {
      var ctx = zone.ctx;
      ctx.clearRect(0, 0, zone.w, zone.h);
      zone.drops = zone.drops.filter(function (drop) {
        /* Light sections fade slower so rings stay visible. */
        var age = (now - drop.born) / (zone.dark ? 3200 : 3800);
        if (age >= 1) return false;
        /* Three rings per drop, each starting a little later. */
        for (var ring = 0; ring < 3; ring++) {
          var t = age - ring * 0.14;
          if (t <= 0) continue;
          var radius = 6 + t * (zone.dark ? 150 : 175);
          ctx.beginPath();
          ctx.ellipse(drop.x, drop.y, radius, radius * 0.62, 0, 0, Math.PI * 2);
          if (zone.dark) {
            var darkAlpha = (1 - t) * 0.16;
            ctx.strokeStyle = drop.gold
              ? 'rgba(242, 165, 65, ' + (darkAlpha * 0.75).toFixed(3) + ')'
              : 'rgba(90, 200, 225, ' + darkAlpha.toFixed(3) + ')';
          } else {
            /* Clear teal on white so cursor drops read at a
               glance; still behind text, so reading stays easy.
               Cursor/tap drops are stronger than auto drops. */
            var lightAlpha = (1 - t) * (drop.strong ? 0.34 : 0.26);
            ctx.strokeStyle = drop.gold
              ? 'rgba(242, 165, 65, ' + (lightAlpha * 0.75).toFixed(3) + ')'
              : 'rgba(14, 126, 150, ' + lightAlpha.toFixed(3) + ')';
          }
          ctx.lineWidth = zone.dark ? 1.2 : (drop.strong ? 2.5 : 2);
          ctx.stroke();
        }
        return true;
      });
    };

    zone.clear = function () {
      zone.drops = [];
      zone.ctx.clearRect(0, 0, zone.w, zone.h);
    };

    /* Moving the mouse over a section drops a ripple in,
       like a fingertip touching the water. A tap does the
       same on touch screens; the canvas never takes the
       tap itself, so links and buttons work as normal. */
    function pointerDrop(event) {
      if (!zone.visible) return;
      var now = performance.now();
      if (now - zone.lastPointerDrop < zone.pointerEvery) return;
      var rect = el.getBoundingClientRect();
      var dropY = event.clientY - rect.top;
      if (dropY < 0 || dropY > zone.h) return; /* below canvas */
      zone.lastPointerDrop = now;
      zone.addDrop(event.clientX - rect.left, dropY,
        Math.random() < (zone.dark ? 0.2 : 0.12), true);
    }
    if (finePointer.matches) {
      el.addEventListener('pointermove', function (event) {
        if (event.pointerType !== 'touch') pointerDrop(event);
      });
    }
    el.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'touch') pointerDrop(event);
    }, { passive: true });

    zone.size();
    rippleZones.push(zone);
    return zone;
  }

  var showcasePanel = document.querySelector('.showcase-panel');
  if (showcasePanel) makeRippleZone(showcasePanel, true);
  document.querySelectorAll('.ripple-zone').forEach(function (el) {
    makeRippleZone(el, el.classList.contains('ripple-dark'));
  });

  if (rippleZones.length) {
    var ripplesRunning = false;
    var rippleRafId = null;
    var lastRippleFrame = 0;

    function rippleFrame(now) {
      if (!ripplesRunning) return;
      rippleRafId = requestAnimationFrame(rippleFrame);
      if (now - lastRippleFrame < 33) return; /* about 30fps */
      lastRippleFrame = now;
      rippleZones.forEach(function (zone) {
        if (!zone.visible) return;
        /* A quiet drop lands on its own now and then. */
        if (now - zone.lastAutoDrop > zone.autoEvery) {
          zone.lastAutoDrop = now;
          zone.addDrop(
            zone.w * (0.08 + Math.random() * 0.84),
            zone.h * (0.05 + Math.random() * (zone.dark ? 0.5 : 0.7)),
            Math.random() < (zone.dark ? 0.25 : 0.12)
          );
        }
        zone.draw(now);
      });
    }

    function startRipples() {
      if (ripplesRunning || document.hidden) return;
      if (!rippleZones.some(function (zone) { return zone.visible; })) return;
      ripplesRunning = true;
      lastRippleFrame = 0;
      rippleRafId = requestAnimationFrame(rippleFrame);
    }

    function stopRipples() {
      ripplesRunning = false;
      if (rippleRafId) cancelAnimationFrame(rippleRafId);
      rippleRafId = null;
      rippleZones.forEach(function (zone) { zone.clear(); });
    }

    var rippleResizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(rippleResizeTimer);
      rippleResizeTimer = setTimeout(function () {
        rippleZones.forEach(function (zone) { zone.size(); });
      }, 200);
    });

    if ('IntersectionObserver' in window) {
      var rippleObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          rippleZones.forEach(function (zone) {
            if (zone.el === entry.target) {
              zone.visible = entry.isIntersecting;
              if (!zone.visible) zone.clear();
            }
          });
        });
        if (rippleZones.some(function (zone) { return zone.visible; })) {
          startRipples();
        } else {
          stopRipples();
        }
      }, { threshold: 0.05 });
      rippleZones.forEach(function (zone) { rippleObserver.observe(zone.el); });
    } else {
      rippleZones.forEach(function (zone) { zone.visible = true; });
      startRipples();
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopRipples();
      else startRipples();
    });
  }

  /* ---------------------------------------------------------
     3. Gentle parallax: the layered intro and solutions
     photos drift a few pixels at different speeds while
     scrolling, so the layers feel like they have depth.
     Transform only, updated in one rAF per scroll frame.
     --------------------------------------------------------- */
  var parallaxItems = [];
  function collectParallax(selector, factor) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.classList.add('parallax-layer');
      parallaxItems.push({ el: el, factor: factor });
    });
  }
  collectParallax('.intro-photo-main', -0.025);
  collectParallax('.intro-photos figure:not(.intro-photo-main)', 0.035);
  collectParallax('.solutions-photo-main', -0.02);
  collectParallax('.solutions-photo-inset', 0.05);

  if (parallaxItems.length) {
    var ticking = false;
    function updateParallax() {
      ticking = false;
      var viewH = window.innerHeight;
      parallaxItems.forEach(function (item) {
        var rect = item.el.getBoundingClientRect();
        if (rect.bottom < -80 || rect.top > viewH + 80) return;
        var centreOffset = (rect.top + rect.height / 2) - viewH / 2;
        var shift = Math.max(-16, Math.min(16, centreOffset * item.factor));
        item.el.style.transform = 'translateY(' + shift.toFixed(1) + 'px)';
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateParallax);
      }
    }, { passive: true });
    window.addEventListener('resize', updateParallax);
    updateParallax();
  }
})();
