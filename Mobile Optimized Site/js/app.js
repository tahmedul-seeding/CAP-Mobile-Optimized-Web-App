/* ============================================================
   CAP — Community Action Portal  ·  Shared App JS
   ============================================================ */

/* === SLIDE-UP BENTO NAV ===
   Injects a peeking bento drawer into every page (except the home
   dashboard). Colored bento tops poke out so it reads as clickable;
   tapping the CAP circle slides the full nav up. */
(function injectNav() {
  const wrapper = document.querySelector('.app-wrapper');
  if (!wrapper) return;

  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  // The home dashboard IS the bento landing — no peeking nav needed there.
  if (currentPage === 'index.html' || currentPage === '') return;

  // cls = staggered grid placement class
  const pages = [
    { href: 'action-map.html',        label: 'Action Map', emoji: '🗺️', color: 'navy',   cls: 'cnav--actionmap' },
    { href: 'community-ballot.html',  label: 'Ballot',     emoji: '🗳️', color: 'purple', cls: 'cnav--ballot'    },
    { href: 'district-champion.html', label: 'Champion',   emoji: '⭐', color: 'teal',   cls: 'cnav--champion'  },
    { href: 'resources.html',         label: 'Resources',  emoji: '📋', color: 'green',  cls: 'cnav--resources' },
    { href: 'webinars.html',          label: 'Webinars',   emoji: '🎙️', color: 'orange', cls: 'cnav--webinars'  },
    { href: 'dream-your-city.html',   label: 'Dream City', emoji: '✨', color: 'olive',  cls: 'cnav--dream'     },
    { href: 'game.html',              label: 'Game',       emoji: '🎮', color: 'pink',   cls: 'cnav--game'      },
    { href: 'how-to.html',            label: 'How To',     emoji: '📖', color: 'yellow', cls: 'cnav--howto'     },
  ];

  /* ── Backdrop (transparent, click-to-close) ── */
  const backdrop = document.createElement('div');
  backdrop.className = 'cap-nav-backdrop';
  backdrop.id = 'cap-nav-backdrop';

  /* ── Drawer (wrapper) → circle + scrollable sheet ── */
  const drawer = document.createElement('div');
  drawer.className = 'cap-nav-drawer';
  drawer.id = 'cap-nav-drawer';

  const navCards = pages.map(p => {
    const isActive = p.href === currentPage;
    return `
      <a href="${p.href}"
         class="cap-nav-card cap-nav-card--${p.color} ${p.cls}${isActive ? ' active-page' : ''}">
        <span class="cap-nav-card-emoji">${p.emoji}</span>
        <span class="cap-nav-card-label">${p.label}</span>
      </a>
    `;
  }).join('');

  drawer.innerHTML = `
    <button class="cap-nav-circle" id="cap-nav-circle" aria-label="Open navigation">
      <img src="assets/images/cap-logo-badge.png" alt="CAP"
           onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
      <span class="cap-circle-fallback">CAP</span>
    </button>
    <div class="cap-nav-sheet">
      <div class="cap-nav-grid">${navCards}</div>
      <div class="cap-nav-footer">
        <a href="district-champion.html" class="btn btn--black btn--sm">Join Us →</a>
      </div>
    </div>
  `;

  wrapper.appendChild(backdrop);
  wrapper.appendChild(drawer);

  const circle = document.getElementById('cap-nav-circle');

  /* ── Toggle logic ── */
  let isOpen = false;

  function openNav() {
    isOpen = true;
    drawer.classList.add('open');
    backdrop.classList.add('visible');
    wrapper.classList.add('cap-nav-open');
    circle.setAttribute('aria-label', 'Close navigation');
  }

  function closeNav() {
    isOpen = false;
    drawer.classList.remove('open');
    backdrop.classList.remove('visible');
    wrapper.classList.remove('cap-nav-open');
    circle.setAttribute('aria-label', 'Open navigation');
  }

  circle.addEventListener('click',  () => isOpen ? closeNav() : openNav());
  backdrop.addEventListener('click', closeNav);

  drawer.querySelectorAll('.cap-nav-card').forEach(card => {
    card.addEventListener('click', closeNav);
  });
})();

/* === TOAST === */
function showToast(msg, duration = 2800) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

/* === FIX VTC MARSHA MISSING CHARS ===
   VTC Marsha maps certain characters to a custom "PRIDE" glyph.
   This scans all display-font elements and wraps those characters
   in a Syne Bold span so they render correctly. */
window.capFixGlyphs = function fixVTCChars(root) {
  root = root || document;
  const BAD_CHARS = /([&?!'"'""''""—–éèàù#@%\^*+=()\[\]{}|\\/<>~`])/g;

  const SELECTORS = [
    '.section-headline',
    '.card-title',
    '.webinar-title',
    '.resource-card-title',
    '.archetype-name',
    '.game-intro-title',
    '.ballot-q-text',
    '.form-section-title',
    '.champion-hero-title',
    '.howto-hero-title',
    '.cap-nav-drawer-title',
    '.step-q-title',
    '.dream-bubble-name',
    '.district-name',
    '.action-hero-title',
    '.past-title',
    '.scenario-title',
    '.game-strip-title',
    '.org-name',
    '.pod-step-title',
    '.howto-card-title',
    '.book-label',
    '.activity-title',
    'h1', 'h2.display',
  ].join(',');

  root.querySelectorAll(SELECTORS).forEach(el => {
    Array.from(el.childNodes).forEach(node => {
      if (node.nodeType !== Node.TEXT_NODE) return;
      const text = node.textContent;
      if (!BAD_CHARS.test(text)) return;
      BAD_CHARS.lastIndex = 0;
      const html = text.replace(BAD_CHARS, '<span class="syne-char">$1</span>');
      const frag = document.createRange().createContextualFragment(html);
      el.replaceChild(frag, node);
    });
  });
};
document.addEventListener('DOMContentLoaded', function () { window.capFixGlyphs(document); });

/* === TAP FEEDBACK === */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.feature-card, .district-card, .resource-card').forEach(el => {
    el.addEventListener('touchstart', () => { el.style.opacity = '0.82'; }, { passive: true });
    el.addEventListener('touchend',   () => { el.style.opacity = ''; });
    el.addEventListener('touchcancel',() => { el.style.opacity = ''; });
  });
});
