// Clear Choice Window Cleaning: hero glass wipe + quote form
(function () {
  'use strict';

  /* ---- Hero: frosted glass that wipes clean ---- */
  var hero = document.querySelector('.hero');
  var canvas = document.getElementById('glass');
  var hint = document.querySelector('.hint');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (hero && canvas) {
    if (reduce) {
      canvas.remove();
      if (hint) hint.remove();
    } else {
      var ctx = canvas.getContext('2d');
      var w = 0, h = 0, last = null, lastWidth = 0;

      var size = function (paintDust) {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = hero.clientWidth;
        h = hero.clientHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        if (!paintDust) return;
        ctx.fillStyle = 'rgba(196,204,204,0.72)';
        ctx.fillRect(0, 0, w, h);
        var specks = Math.round((w * h) / 700), i;
        for (i = 0; i < specks; i++) {
          ctx.fillStyle = 'rgba(' + (110 + Math.random() * 50) + ',' + (118 + Math.random() * 50) + ',' + (120 + Math.random() * 40) + ',' + (0.06 + Math.random() * 0.16) + ')';
          ctx.beginPath();
          ctx.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 2.4, 0, 6.283);
          ctx.fill();
        }
        for (i = 0; i < 46; i++) { // water-run streaks
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.05 + Math.random() * 0.1) + ')';
          ctx.lineWidth = 1 + Math.random() * 3;
          var x = Math.random() * w;
          ctx.beginPath();
          ctx.moveTo(x, Math.random() * h * 0.4);
          ctx.lineTo(x + (Math.random() - 0.5) * 20, h * (0.5 + Math.random() * 0.5));
          ctx.stroke();
        }
      };

      var sweep = function () { // one slanted squeegee pass over the headline side
        var edge = Math.max(60, w * 0.07), to = w * 0.62, dur = 1500, start = null, prev = -edge * 2;
        var step = function (t) {
          if (start === null) start = t;
          var p = Math.min((t - start) / dur, 1);
          var x = -edge + (to + edge) * (1 - Math.pow(1 - p, 3));
          ctx.globalCompositeOperation = 'destination-out';
          ctx.fillStyle = '#000';
          ctx.beginPath();
          ctx.moveTo(prev - 1, 0);
          ctx.lineTo(x, 0);
          ctx.lineTo(x - edge, h);
          ctx.lineTo(prev - edge - 1, h);
          ctx.closePath();
          ctx.fill();
          prev = x;
          if (p < 1) requestAnimationFrame(step);
        };
        setTimeout(function () { requestAnimationFrame(step); }, 450);
      };

      var wipe = function (e) {
        var r = canvas.getBoundingClientRect();
        var x = e.clientX - r.left, y = e.clientY - r.top;
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(70, w * 0.07);
        ctx.beginPath();
        ctx.moveTo(last ? last.x : x, last ? last.y : y);
        ctx.lineTo(x, y);
        ctx.stroke();
        last = { x: x, y: y };
        if (hint) hint.classList.add('gone');
      };

      size(true);
      lastWidth = w;
      sweep();
      canvas.addEventListener('pointermove', wipe);
      canvas.addEventListener('pointerleave', function () { last = null; });
      canvas.addEventListener('pointerup', function () { last = null; });

      window.addEventListener('resize', function () {
        if (hero.clientWidth === lastWidth) return; // ignore mobile address-bar resizes
        lastWidth = hero.clientWidth;
        size(false); // resizing leaves the glass clean
        if (hint) hint.classList.add('gone');
      });
    }
  }

  /* ---- Quote form: sends to Netlify Forms ---- */
  var form = document.getElementById('quote');
  var status = document.getElementById('status');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      Array.prototype.forEach.call(form.querySelectorAll('[required]'), function (el) {
        var empty = !el.value.trim();
        el.classList.toggle('invalid', empty);
        if (empty && !bad) bad = el;
      });
      var email = form.elements.email;
      var badEmail = email.value && !email.checkValidity();
      email.classList.toggle('invalid', badEmail);
      if (bad || badEmail) {
        status.textContent = 'Please fill in the highlighted fields.';
        (bad || email).focus();
        return;
      }
      status.textContent = 'Sending…';
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      }).then(function (res) {
        if (!res.ok) throw new Error('failed');
        form.reset();
        status.textContent = 'Thanks! We got your request and will be in touch soon.';
      }).catch(function () {
        status.textContent = 'Something went wrong. Please call (352) 585-9858.';
      });
    });
  }
})();