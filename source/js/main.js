(function () {
  'use strict';

  /* ─── Mobile Menu ──────────────────────────────────── */
  var menuToggle = document.getElementById('menu-toggle');
  var menuClose = document.getElementById('menu-close');
  var mobileMenu = document.getElementById('mobile-menu');

  function openMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.add('active');
    document.body.classList.add('menu-open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('active');
    document.body.classList.remove('menu-open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle) menuToggle.addEventListener('click', openMenu);
  if (menuClose) menuClose.addEventListener('click', closeMenu);
  if (mobileMenu) {
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('active')) {
      closeMenu();
    }
  });

  /* ─── Header Scroll Effect ─────────────────────────── */
  var header = document.querySelector('.site-header');
  if (header) {
    var lastScroll = 0;
    window.addEventListener('scroll', function () {
      header.classList.toggle('scrolled', window.scrollY > 30);
      lastScroll = window.scrollY;
    }, { passive: true });
  }

  /* ─── Scroll Spy for Nav ───────────────────────────── */
  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.desktop-nav a, .mobile-menu a:not(.mobile-cta)');

  function updateActiveNav() {
    var scrollY = window.scrollY + 140;
    var found = false;
    for (var i = sections.length - 1; i >= 0; i--) {
      var section = sections[i];
      if (scrollY >= section.offsetTop) {
        var id = section.getAttribute('id');
        navLinks.forEach(function (link) {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('active');
          }
        });
        found = true;
        break;
      }
    }
    if (!found) {
      navLinks.forEach(function (link) { link.classList.remove('active'); });
    }
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  /* ─── Scroll Reveal Animation ──────────────────────── */
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.fade-up').forEach(function (el) {
    observer.observe(el);
  });

  /* ─── FAQ Accordion ────────────────────────────────── */
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = this.closest('.faq-item');
      var answer = item.querySelector('.faq-answer');
      var isOpen = item.classList.contains('open');

      document.querySelectorAll('.faq-item.open').forEach(function (openItem) {
        openItem.classList.remove('open');
        openItem.querySelector('.faq-answer').style.maxHeight = '0';
        openItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
        this.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ─── Audio Players ────────────────────────────────── */
  var currentAudio = null;
  var currentPlayer = null;

  document.querySelectorAll('.audio-player').forEach(function (player) {
    var src = player.getAttribute('data-src');
    var playBtn = player.querySelector('.play-btn');
    var iconPlay = player.querySelector('.icon-play');
    var iconPause = player.querySelector('.icon-pause');
    var fill = player.querySelector('.audio-fill');
    var timeEl = player.querySelector('.audio-time');
    var track = player.querySelector('.audio-track');
    var waveform = player.querySelector('.audio-waveform');
    var audio = new Audio();
    audio.preload = 'metadata';

    var bars = [];
    var barCount = 40;
    var barHeights = [];
    for (var i = 0; i < barCount; i++) {
      barHeights.push(4 + Math.random() * 20);
    }
    for (var j = 0; j < barCount; j++) {
      var bar = document.createElement('div');
      bar.className = 'bar';
      bar.style.height = barHeights[j] + 'px';
      waveform.appendChild(bar);
      bars.push(bar);
    }

    function formatTime(s) {
      if (isNaN(s)) return '0:00';
      var m = Math.floor(s / 60);
      var sec = Math.floor(s % 60);
      return m + ':' + (sec < 10 ? '0' : '') + sec;
    }

    function showPlay() {
      iconPlay.style.display = '';
      iconPause.style.display = 'none';
      player.classList.remove('playing');
    }

    function showPause() {
      iconPlay.style.display = 'none';
      iconPause.style.display = '';
      player.classList.add('playing');
    }

    function updateProgress() {
      if (!audio.duration) return;
      var pct = (audio.currentTime / audio.duration) * 100;
      fill.style.width = pct + '%';
      timeEl.textContent = formatTime(audio.currentTime);

      var activeCount = Math.floor((pct / 100) * bars.length);
      bars.forEach(function (b, idx) {
        b.classList.toggle('active', idx < activeCount);
      });
    }

    audio.addEventListener('loadedmetadata', function () {
      timeEl.textContent = formatTime(audio.duration);
    });

    audio.addEventListener('timeupdate', updateProgress);

    audio.addEventListener('ended', function () {
      showPlay();
      fill.style.width = '0';
      bars.forEach(function (b) { b.classList.remove('active'); });
      timeEl.textContent = formatTime(audio.duration);
      currentAudio = null;
      currentPlayer = null;
    });

    playBtn.addEventListener('click', function () {
      if (!audio.src) {
        audio.src = src;
      }

      if (currentAudio && currentAudio !== audio) {
        currentAudio.pause();
        if (currentPlayer) {
          currentPlayer.querySelector('.icon-play').style.display = '';
          currentPlayer.querySelector('.icon-pause').style.display = 'none';
          currentPlayer.classList.remove('playing');
        }
      }

      if (audio.paused) {
        audio.play();
        showPause();
        currentAudio = audio;
        currentPlayer = player;
      } else {
        audio.pause();
        showPlay();
        currentAudio = null;
        currentPlayer = null;
      }
    });

    track.addEventListener('click', function (e) {
      if (!audio.duration) return;
      var rect = track.getBoundingClientRect();
      var pct = (e.clientX - rect.left) / rect.width;
      audio.currentTime = pct * audio.duration;
      updateProgress();
    });
  });

  /* ─── Contact Form → n8n Webhook ───────────────────── */
  var N8N_WEBHOOK = 'https://qazdev-n8n.kz/webhook/contact-form';

  var submitBtn = document.getElementById('submit-btn');
  var formSuccess = document.getElementById('form-success');
  var formError = document.getElementById('form-error');

  function showFieldErr(id, show) {
    var el = document.getElementById(id);
    if (el) el.classList.toggle('visible', show);
  }

  if (submitBtn) {
    submitBtn.addEventListener('click', async function () {
      ['err-name', 'err-contact'].forEach(function (id) { showFieldErr(id, false); });
      if (formSuccess) formSuccess.className = 'form-alert';
      if (formError) formError.className = 'form-alert';

      var nameVal = document.getElementById('field-name').value.trim();
      var contactVal = document.getElementById('field-contact').value.trim();
      var messageVal = document.getElementById('field-message').value.trim();

      var valid = true;
      if (nameVal.length < 2) { showFieldErr('err-name', true); valid = false; }
      if (contactVal.length < 3) { showFieldErr('err-contact', true); valid = false; }
      if (!valid) return;

      submitBtn.disabled = true;
      submitBtn.classList.add('loading');
      var label = submitBtn.querySelector('.btn-label');
      if (label) label.textContent = 'Отправляю...';

      try {
        var res = await fetch(N8N_WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: nameVal, contact: contactVal, message: messageVal }),
        });
        var data = await res.json();

        if (res.ok && data.success) {
          formSuccess.className = 'form-alert success';
          document.getElementById('field-name').value = '';
          document.getElementById('field-contact').value = '';
          document.getElementById('field-message').value = '';
        } else {
          formError.className = 'form-alert error';
        }
      } catch (e) {
        formError.className = 'form-alert error';
      } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
        if (label) label.textContent = 'Отправить заявку';
      }
    });
  }

  /* ─── Smooth scroll for anchor links ───────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = this.getAttribute('href');
      if (href === '#') return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  document.addEventListener('DOMContentLoaded', () => {
    const track = document.getElementById('hero-track');
    const slides = document.querySelectorAll('.hero-slide');

    if (track && slides.length > 0) {
      let currentSlide = 0;
      const totalSlides = slides.length;

      function goToSlide(index) {
        track.style.transform = `translateX(-${index * 100}%)`;
        currentSlide = index;
      }

      function nextSlide() {
        let nextIndex = (currentSlide + 1) % totalSlides;
        goToSlide(nextIndex);
      }

      // Автоплей: меняем каждые 3000мс (3 секунды)
      setInterval(nextSlide, 3000);
    }
  });

})();
