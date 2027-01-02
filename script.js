'use strict';

// 01. Photo slots. Missing files keep their placeholder frames.
function loadPhoto(frame) {
  const image = new Image();
  image.alt = frame.dataset.alt || '';
  image.decoding = 'async';

  image.addEventListener('load', () => {
    frame.prepend(image);
    frame.classList.add('has-image');
  }, { once: true });

  image.src = frame.dataset.src;
}

const frames = [...document.querySelectorAll('.photo[data-src]')];
const cover = document.querySelector('.hero-photo[data-src]');

// Preload the cover while guests are looking at the envelope.
if (cover) loadPhoto(cover);

const otherFrames = frames.filter(frame => frame !== cover);

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      loadPhoto(entry.target);
    }
  }, { rootMargin: '200px' });

  otherFrames.forEach(frame => observer.observe(frame));
} else {
  otherFrames.forEach(loadPhoto);
}

// 02. Envelope and optional animation.
const envelopeIntro = document.querySelector('#envelope-intro');
const envelopeTrigger = document.querySelector('#envelope-trigger');
const invitationPage = document.querySelector('#invitation-page');
const flap = envelopeIntro.querySelector('.envelope-flap');
const letter = envelopeIntro.querySelector('.envelope-letter');
const hint = envelopeTrigger.querySelector('.envelope-hint');
const home = document.querySelector('#home');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let isOpening = false;

function shouldReduceMotion() {
  return reduceMotion.matches &&
    !document.documentElement.classList.contains('motion-opt-in');
}

// This button is created here, so index.html does not need another edit.
const playButton = document.createElement('button');
playButton.type = 'button';
playButton.className = 'play-opening';
playButton.textContent = 'Play opening animation';
playButton.setAttribute('aria-controls', 'invitation-page');
envelopeIntro.querySelector('.envelope-layout').append(playButton);

function updateOpeningChoice() {
  if (isOpening) return;

  playButton.hidden = !shouldReduceMotion();
  hint.textContent = shouldReduceMotion()
    ? 'Tap the seal to open without animation'
    : 'Tap the seal to open';
}

updateOpeningChoice();

if (typeof reduceMotion.addEventListener === 'function') {
  reduceMotion.addEventListener('change', updateOpeningChoice);
} else if (typeof reduceMotion.addListener === 'function') {
  reduceMotion.addListener(updateOpeningChoice);
}

function playStep(className, element, animationName, fallbackMs) {
  return new Promise(resolve => {
    const timer = window.setTimeout(finish, fallbackMs);

    function finish() {
      window.clearTimeout(timer);
      element.removeEventListener('animationend', onAnimation);
      element.removeEventListener('animationcancel', onAnimation);
      resolve();
    }

    function onAnimation(event) {
      if (event.target === element && event.animationName === animationName) {
        finish();
      }
    }

    element.addEventListener('animationend', onAnimation);
    element.addEventListener('animationcancel', onAnimation);
    envelopeIntro.classList.add(className);
  });
}

// scroll-behavior is normally smooth. Temporarily use auto for the reveal.
function scrollImmediately(callback) {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  callback();
  root.style.scrollBehavior = previous;
}

function focusInvitation() {
  const linkedSection = document.getElementById(location.hash.slice(1));

  if (
    linkedSection &&
    invitationPage.contains(linkedSection) &&
    linkedSection.matches('main section[id]')
  ) {
    linkedSection.focus({ preventScroll: true });

    if (linkedSection !== home) {
      scrollImmediately(() => linkedSection.scrollIntoView());
    }
  } else {
    home.focus({ preventScroll: true });
  }
}

async function openInvitation(playAnimation = false) {
  if (isOpening) return;
  isOpening = true;

  if (playAnimation) {
    // Explicit choice for this page visit only. No device settings change.
    document.documentElement.classList.add('motion-opt-in');
  }

  envelopeTrigger.setAttribute('aria-disabled', 'true');
  playButton.disabled = true;
  hint.textContent = 'Opening invitation';

  if (!shouldReduceMotion()) {
    await playStep('gate-unfolding', flap, 'gate-flap-unfold', 2050);

    if (!shouldReduceMotion()) {
      await playStep('gate-letter-up', letter, 'gate-letter-lift', 1350);
    }
  }

  if (shouldReduceMotion()) {
    envelopeIntro.hidden = true;
    document.body.classList.remove('envelope-active');
    invitationPage.hidden = false;
    scrollImmediately(() => window.scrollTo(0, 0));
    focusInvitation();
    return;
  }

  // The envelope remains above the cover during the crossfade.
  const transition = playStep(
    'gate-departing',
    envelopeIntro,
    'gate-scene-dissolve',
    950
  );

  invitationPage.inert = true;
  invitationPage.hidden = false;
  document.body.classList.remove('envelope-active');
  scrollImmediately(() => window.scrollTo(0, 0));
  invitationPage.classList.add('is-revealed');

  await transition;

  envelopeIntro.hidden = true;
  invitationPage.inert = false;
  focusInvitation();
}

envelopeTrigger.addEventListener('click', () => openInvitation());
playButton.addEventListener('click', () => openInvitation(true));

// 03. Guest navigation.
const menu = document.querySelector('#menu');
const openMenu = document.querySelector('#open-menu');
const closeMenu = document.querySelector('#close-menu');
let destination = null;

openMenu.addEventListener('click', () => {
  if (menu.open) return;
  menu.showModal();
  openMenu.setAttribute('aria-expanded', 'true');
  document.body.classList.add('menu-open');
});

closeMenu.addEventListener('click', () => menu.close());

menu.addEventListener('close', () => {
  openMenu.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');

  if (!destination) {
    openMenu.focus({ preventScroll: true });
    return;
  }

  const section = destination;
  destination = null;
  history.pushState(null, '', '#' + section.id);
  section.focus({ preventScroll: true });

  if (section === home) {
    window.scrollTo({ top: 0 });
  } else {
    section.scrollIntoView();
  }
});

menu.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');

  if (link) {
    destination = document.getElementById(link.hash.slice(1));

    if (destination) {
      event.preventDefault();
      menu.close();
    }
    return;
  }

  const bounds = menu.getBoundingClientRect();
  const outside = event.clientX < bounds.left || event.clientX > bounds.right;

  if (event.target === menu && outside) menu.close();
});

// 04. Countdown: January 29, 2027 at 1:30 PM Philippine time.
const wedding = Date.parse('2027-01-29T13:30:00+08:00');
const weddingMidnight = Date.parse('2027-01-29T00:00:00+08:00');
const nextMidnight = Date.parse('2027-01-30T00:00:00+08:00');
const clock = ['days', 'hours', 'minutes', 'seconds'].map(id => document.getElementById(id));
const note = document.querySelector('#count-note');

function updateCountdown() {
  const now = Date.now();
  const left = Math.max(0, Math.ceil((wedding - now) / 1000));

  const values = [
    Math.floor(left / 86400),
    Math.floor(left / 3600) % 24,
    Math.floor(left / 60) % 60,
    left % 60
  ];

  values.forEach((value, index) => {
    const text = String(value).padStart(2, '0');
    if (clock[index].textContent !== text) clock[index].textContent = text;
  });

  note.hidden = now < weddingMidnight;
  note.textContent = now >= nextMidnight
    ? 'Thank you for celebrating with us!'
    : 'Today is our wedding day!';

  return now < nextMidnight;
}

if (updateCountdown()) {
  const timer = window.setInterval(() => {
    if (!updateCountdown()) window.clearInterval(timer);
  }, 1000);
}

// 05. January calendar. Weeks begin on Sunday.
const calendar = document.querySelector('#calendar-days');
const firstWeekday = new Date(Date.UTC(2027, 0, 1)).getUTCDay();

for (let day = 1 - firstWeekday; day <= 31;) {
  const row = calendar.insertRow();

  for (let column = 0; column < 7; column++, day++) {
    const cell = row.insertCell();
    if (day < 1 || day > 31) continue;

    if (day === 29) {
      const mark = document.createElement('mark');
      mark.textContent = '29';
      mark.setAttribute('aria-label', '29, wedding day');
      cell.append(mark);
    } else {
      cell.textContent = day;
    }
  }
}

// Show the intro only after its controls are ready.
invitationPage.hidden = true;
document.body.classList.add('envelope-active');
envelopeIntro.hidden = false;


// 06. Wedding music: start on the envelope tap, pause when guests leave.
(() => {
  const intro = document.querySelector('#envelope-intro');
  const bar = document.querySelector('#invitation-page .bar');
  if (!intro || !bar) return;

  const audio = document.createElement('audio');
  audio.preload = 'none';
  audio.src = 'wedding-song.mp3'; // Exact filename, beside index.html.
  document.body.append(audio);

  const musicButton = document.createElement('button');
  musicButton.type = 'button';
  musicButton.className = 'music-toggle';
  musicButton.textContent = 'Play music';
  bar.prepend(musicButton);

  let openingMusicRequested = false;
  let starting = false;
  let requestId = 0;

  function syncMusicButton() {
    musicButton.textContent = !audio.paused && !audio.ended
      ? 'Pause music'
      : 'Play music';
  }

  function startMusic() {
    if (starting || document.hidden) return;

    musicButton.textContent = 'Starting music…';
    starting = true;
    const id = ++requestId;

    // Call play() directly during the tap. Do not wait for the animation.
    Promise.resolve(audio.play())
      .then(() => {
        if (id !== requestId) return;
        starting = false;
        if (document.hidden) audio.pause();
        syncMusicButton();
      })
      .catch(error => {
        if (id !== requestId) return;
        starting = false;
        musicButton.textContent = error.name === 'NotSupportedError' || audio.error
          ? 'Music unavailable'
          : 'Play music';
      });
  }

  function stopMusic() {
    requestId++;
    starting = false;
    audio.pause();
    syncMusicButton();
  }

  // Capture the real tap before the existing envelope animation handler.
  intro.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    if (!event.target.closest('#envelope-trigger, .play-opening')) return;
    if (openingMusicRequested) return;

    openingMusicRequested = true;
    startMusic();
  }, true);

  musicButton.addEventListener('click', () => {
    if (starting || !audio.paused) {
      stopMusic();
    } else {
      if (audio.error) audio.load();
      startMusic();
    }
  });

  audio.addEventListener('playing', syncMusicButton);
  audio.addEventListener('pause', syncMusicButton);
  audio.addEventListener('ended', syncMusicButton);

  // Stop when navigating away, closing the tab, or switching apps/tabs.
  window.addEventListener('pagehide', stopMusic);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopMusic();
  });
})();
