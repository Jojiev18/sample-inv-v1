'use strict';

// ENVELOPE INTRO. The invitation stays available if JavaScript is blocked.
const envelopeIntro = document.querySelector('#envelope-intro');
const envelopeTrigger = document.querySelector('#envelope-trigger');
const invitationPage = document.querySelector('#invitation-page');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let opening = false;
let revealTimer;

function revealInvitation() {
  if (envelopeIntro.hidden) return;
  clearTimeout(revealTimer);
  envelopeIntro.hidden = true;
  document.body.classList.remove('envelope-active');
  invitationPage.hidden = false;
  invitationPage.classList.add('is-revealed');
  const hashTarget = document.getElementById(location.hash.slice(1));
  const home = document.querySelector('#home');
  window.scrollTo({top: 0, behavior: 'instant'});
  if (hashTarget && invitationPage.contains(hashTarget) && hashTarget.matches('main section[id]')) {
    hashTarget.focus({preventScroll: true});
    hashTarget.scrollIntoView({behavior: 'instant'});
  } else {
    home.focus({preventScroll: true});
  }
}

envelopeIntro.addEventListener('animationend', event => {
  if (event.target === envelopeIntro && event.animationName === 'envelope-scene-out') revealInvitation();
});
envelopeTrigger.addEventListener('click', () => {
  if (opening) return;
  opening = true;
  envelopeTrigger.setAttribute('aria-disabled', 'true');
  envelopeTrigger.querySelector('.envelope-hint').textContent = 'Opening invitation';
  if (motion.matches) {
    revealInvitation();
    return;
  }
  const rawDuration = getComputedStyle(envelopeIntro).getPropertyValue('--open-duration').trim();
  const amount = Number.parseFloat(rawDuration);
  const milliseconds = Number.isFinite(amount) ? amount * (rawDuration.endsWith('ms') ? 1 : 1000) : 3300;
  envelopeIntro.classList.add('is-opening');
  revealTimer = setTimeout(revealInvitation, Math.max(0, milliseconds) + 200);
});

// Guest navigation: menu links and sticky header are unchanged, except RSVP is gone.
const menu = document.querySelector('#menu');
const openMenu = document.querySelector('#open-menu');
openMenu.addEventListener('click', () => {
  if (menu.open) return;
  menu.showModal();
  openMenu.setAttribute('aria-expanded', 'true');
  document.body.classList.add('menu-open');
});
document.querySelector('#close-menu').addEventListener('click', () => menu.close());
let destination = null;
menu.addEventListener('close', () => {
  openMenu.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
  if (destination) {
    const section = destination;
    destination = null;
    history.pushState(null, '', '#' + section.id);
    section.focus({preventScroll: true});
    section.scrollIntoView();
  } else {
    openMenu.focus({preventScroll: true});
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
  if (event.target === menu && (event.clientX < bounds.left || event.clientX > bounds.right)) menu.close();
});

// Wedding countdown: Friday, January 29, 2027, 1:30 PM Philippine time (UTC+08:00).
const wedding = Date.parse('2027-01-29T13:30:00+08:00');
const weddingMidnight = Date.parse('2027-01-29T00:00:00+08:00');
const nextMidnight = Date.parse('2027-01-30T00:00:00+08:00');
const clock = ['days', 'hours', 'minutes', 'seconds'].map(id => document.getElementById(id));
const note = document.querySelector('#count-note');
function updateCountdown() {
  const now = Date.now();
  const left = Math.max(0, Math.ceil((wedding - now) / 1000));
  const values = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
  values.forEach((value, index) => {
    const text = String(value).padStart(2, '0');
    if (clock[index].textContent !== text) clock[index].textContent = text;
  });
  note.hidden = now < weddingMidnight;
  note.textContent = now >= nextMidnight ? 'Thank you for celebrating with us!' : 'Today is our wedding day!';
  return now < nextMidnight;
}
if (updateCountdown()) {
  const timer = setInterval(() => {
    if (!updateCountdown()) clearInterval(timer);
  }, 1000);
}

// January calendar. Weeks begin on Sunday.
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
    } else cell.textContent = day;
  }
}

// Photo slots. Keep the frame if its file has not been uploaded yet.
function loadPhoto(frame) {
  const image = new Image();
  image.alt = frame.dataset.alt || '';
  image.decoding = 'async';
  image.addEventListener('load', () => {
    frame.prepend(image);
    frame.classList.add('has-image');
  }, {once: true});
  image.src = frame.dataset.src;
}
const frames = document.querySelectorAll('.photo[data-src]');
const cover = document.querySelector('.hero-photo[data-src]');
if (cover) loadPhoto(cover); // Preload the cover during the envelope intro.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      loadPhoto(entry.target);
    });
  }, {rootMargin: '200px'});
  frames.forEach(frame => { if (frame !== cover) observer.observe(frame); });
} else frames.forEach(frame => { if (frame !== cover) loadPhoto(frame); });

// Show the first screen only when its controls are ready.
invitationPage.hidden = true;
document.body.classList.add('envelope-active');
envelopeIntro.hidden = false;
