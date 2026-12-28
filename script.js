'use strict';

// RIGHT-SIDE NAVIGATION. Native dialog handles keyboard focus and Escape.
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
    section.focus({preventScroll:true});
    section.scrollIntoView();
  } else {
    openMenu.focus({preventScroll:true});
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

// WEDDING DATE: January 29, 2027, 1:30 PM Philippine Standard Time (UTC+08:00).
const wedding = new Date('2027-01-29T13:30:00+08:00').getTime();
const weddingMidnight = Date.parse('2027-01-29T00:00:00+08:00');
const nextMidnight = Date.parse('2027-01-30T00:00:00+08:00');
const clock = ['days','hours','minutes','seconds'].map(id => document.getElementById(id));
const note = document.querySelector('#count-note');
function updateCountdown() {
  const now = Date.now();
  const remaining = Math.max(0, Math.ceil((wedding - now) / 1000));
  const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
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

// JANUARY 2027 CALENDAR: weeks begin on Sunday.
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

// PHOTO SLOTS: add the named file or change data-src in index.html.
// A missing photo leaves the labeled frame intact instead of a broken image.
function loadPhoto(frame) {
  const image = new Image();
  image.alt = frame.dataset.alt || '';
  image.decoding = 'async';
  image.addEventListener('load', () => {
    frame.prepend(image);
    frame.classList.add('has-image');
  }, {once:true});
  image.src = frame.dataset.src;
}
const frames = document.querySelectorAll('.photo[data-src]');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      loadPhoto(entry.target);
    });
  }, {rootMargin:'200px'});
  frames.forEach(frame => observer.observe(frame));
} else frames.forEach(loadPhoto);

// RSVP: preserve the existing site and its guest-list logic. Set only its public URL.
const rsvp = document.querySelector('#rsvp-link');
const rsvpUrl = rsvp.dataset.rsvpUrl.trim();
if (rsvpUrl) {
  try {
    const url = new URL(rsvpUrl, location.href);
    if (url.protocol === 'https:' || url.protocol === 'http:') {
      rsvp.href = url.href;
      rsvp.hidden = false;
      document.querySelector('#rsvp-placeholder').hidden = true;
    }
  } catch { /* Keep placeholder when the URL is not valid. */ }
}
