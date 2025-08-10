/* FILE: script.js
   Theme toggle (single source of truth), cross-tab sync, lightweight form handling (Formspree),
   hero image progressive reveal, and footer year setter.
*/

/* Immediately-executed module */
(function () {
  // CONFIG
  const THEME_KEY = 'site-theme'; // localStorage key
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');

  // Respect user's OS preference on first visit
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

  function readStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (e) {
      return null;
    }
  }

  function writeStoredTheme(value) {
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch (e) { /* ignore storage errors */ }
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.setAttribute('data-theme', 'light');
    }
    // update accessible button state
    if (toggle) {
      toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      // set role if not present
      if (!toggle.hasAttribute('role')) toggle.setAttribute('role', 'switch');
      toggle.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false');
    }
  }

  // Initialize theme on page load
  (function initTheme() {
    const stored = readStoredTheme();
    const initial = stored || (prefersDark ? 'dark' : 'light');
    applyTheme(initial);
  })();

  // Toggle handler
  if (toggle) {
    toggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      writeStoredTheme(next);
    });

    // Keyboard support (space / enter)
    toggle.addEventListener('keydown', (ev) => {
      if (ev.key === ' ' || ev.key === 'Enter') {
        ev.preventDefault();
        toggle.click();
      }
    });
  }

  // Cross-tab sync: listen for storage changes and update theme
  window.addEventListener('storage', (e) => {
    if (e.key === THEME_KEY) {
      const val = e.newValue || (prefersDark ? 'dark' : 'light');
      applyTheme(val);
    }
  });

  // Hero image: remove blur placeholder when image loads
  (function heroImageHandler() {
    const img = document.getElementById('hero-photo');
    if (!img) return;
    if (img.complete) {
      img.classList.add('loaded');
    } else {
      img.addEventListener('load', () => img.classList.add('loaded'));
      img.addEventListener('error', () => img.classList.add('loaded'));
    }
  })();

  // Contact form enhancement: use fetch to post to form.action (Formspree)
  (function contactForm() {
    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('contact-feedback');

    function showFeedback(msg, isError) {
      if (feedback) {
        feedback.classList.remove('sr-only');
        feedback.textContent = msg;
        feedback.style.color = isError ? '#ff6b6b' : '';
      } else {
        // fallback
        console.warn(msg);
      }
    }

    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      // basic validation
      const name = fd.get('name') || '';
      const email = fd.get('email') || '';
      const message = fd.get('message') || '';
      if (!name.trim() || !message.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFeedback('Please complete the required fields and use a valid email address.', true);
        return;
      }

      if (!form.action) {
        showFeedback('Contact endpoint is not configured. Please configure Formspree or another provider.', true);
        return;
      }

      try {
        showFeedback('Sending…', false);
        const resp = await fetch(form.action, {
          method: form.method || 'POST',
          body: fd,
          headers: { 'Accept': 'application/json' }
        });
        if (resp.ok) {
          form.reset();
          showFeedback('Thank you — message sent. I will reply within 48 hours.', false);
        } else {
          showFeedback('There was a problem sending your message. Please try again or email via the form provider dashboard.', true);
        }
      } catch (err) {
        console.error(err);
        showFeedback('Network error — unable to send. Please try again later.', true);
      }
    });
  })();

  // Footer year
  (function setYear() {
    const el = document.getElementById('yr');
    if (el) el.textContent = new Date().getFullYear();
  })();

})();
