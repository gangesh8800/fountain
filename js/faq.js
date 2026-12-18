// faq.js — FAQ accordion, one question open at a time,
// with the answer expanding smoothly.

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.faq button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq');
      var answer = item.querySelector('.ans');
      var wasOpen = item.classList.contains('open');

      // Close whichever question is open now.
      document.querySelectorAll('.faq.open').forEach(function (openItem) {
        openItem.classList.remove('open');
        openItem.querySelector('button').setAttribute('aria-expanded', 'false');
        var openAnswer = openItem.querySelector('.ans');
        if (reduceMotion) {
          openAnswer.style.height = '0px';
        } else {
          // Set the current height first so the closing can animate.
          openAnswer.style.height = openAnswer.scrollHeight + 'px';
          requestAnimationFrame(function () {
            openAnswer.style.height = '0px';
          });
        }
      });

      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        if (reduceMotion) {
          answer.style.height = 'auto';
        } else {
          answer.style.height = answer.scrollHeight + 'px';
          // Once open, let the height be natural so text can reflow.
          setTimeout(function () {
            if (item.classList.contains('open')) { answer.style.height = 'auto'; }
          }, 480);
        }
      }
    });
  });
})();
