/* ==========================================================================
   CV Atelier — store: state, persistence, helpers
   ========================================================================== */

const CVStore = (() => {
  let state = null;
  const listeners = new Set();

  const clone = (o) => JSON.parse(JSON.stringify(o));

  const blank = () => ({
    version: APP_VERSION,
    updatedAt: '',
    isSample: false,
    identity: { firstName: '', lastName: '', headline: '', photo: '' },
    contact: { email: '', phone: '', city: '', country: '', address: '', website: '', linkedin: '' },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    languages: [],
    projects: [],
    interests: [],
    visible: { summary: true, experience: true, education: true, skills: true, languages: true, projects: true, interests: true },
    settings: clone(SAMPLE_CV.settings)
  });

  /** Fill in anything a stored payload is missing so old saves never break a page. */
  function normalise(raw) {
    const base = blank();
    if (!raw || typeof raw !== 'object') return clone(SAMPLE_CV);
    const out = Object.assign(base, raw);
    out.identity = Object.assign(base.identity, raw.identity || {});
    out.contact = Object.assign(base.contact, raw.contact || {});
    out.visible = Object.assign(base.visible, raw.visible || {});
    out.settings = Object.assign(base.settings, raw.settings || {});
    out.summary = typeof raw.summary === 'string' ? raw.summary : '';
    ['experience', 'education', 'skills', 'languages', 'projects', 'interests'].forEach((k) => {
      if (!Array.isArray(out[k])) out[k] = [];
      out[k] = out[k].map((item) => Object.assign({ id: uid() }, item));
    });
    return out;
  }

  function uid() {
    return 'id-' + Math.random().toString(36).slice(2, 9);
  }

  function load() {
    if (state) return state;
    let raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(CV_STORAGE_KEY) || 'null');
    } catch (e) {
      raw = null;
    }
    state = raw ? normalise(raw) : clone(SAMPLE_CV);
    /* shared profile (js/bridge.js): the newer copy wins, and a copy with no
       bridge yet publishes itself so Relance can read it. */
    try {
      if (window.Bridge) {
        const shared = Bridge.readProfile();
        const sharedAt = Bridge.profileUpdatedAt();
        if (shared && (!raw || sharedAt > (state.updatedAt || ''))) {
          state = normalise(shared);
        } else {
          Bridge.writeProfile(state, 'cvatelier');
        }
      }
    } catch (e) { /* the bridge is optional: never break the CV page */ }
    return state;
  }

  function save(cv) {
    state = normalise(cv || state);
    state.updatedAt = new Date().toISOString();
    try {
      if (window.Bridge) Bridge.writeProfile(state, 'cvatelier');
    } catch (e) { /* ignore */ }
    try {
      localStorage.setItem(CV_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      emit({ type: 'error', message: "Impossible d'enregistrer : le stockage du navigateur est plein." });
      return state;
    }
    emit({ type: 'change', cv: state });
    return state;
  }

  function emit(evt) {
    listeners.forEach((fn) => {
      try { fn(evt); } catch (e) { console.error(e); }
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function reset() {
    state = clone(SAMPLE_CV);
    return save(state);
  }

  function clear() {
    state = blank();
    return save(state);
  }

  /** 0-100, weighted: identity+contact matter most, then experience and education. */
  function completeness(cv) {
    const c = cv || load();
    const checks = [
      [c.identity.firstName && c.identity.lastName, 14],
      [c.identity.headline, 8],
      [c.contact.email, 8],
      [c.contact.phone, 6],
      [c.contact.city, 4],
      [c.summary.trim().length > 60, 12],
      [c.experience.length >= 1, 14],
      [c.experience.length >= 2, 6],
      [c.experience.some((e) => (e.description || '').trim().length > 30), 6],
      [c.education.length >= 1, 8],
      [c.skills.length >= 3, 8],
      [c.languages.length >= 1, 4],
      [c.projects.length >= 1, 2]
    ];
    const total = checks.reduce((s, [, w]) => s + w, 0);
    const got = checks.reduce((s, [ok, w]) => s + (ok ? w : 0), 0);
    return Math.round((got / total) * 100);
  }

  function move(list, index, dir) {
    const target = index + dir;
    if (target < 0 || target >= list.length) return false;
    const [item] = list.splice(index, 1);
    list.splice(target, 0, item);
    return true;
  }

  /** '2023-03' -> 'mars 2023' ; '2023' -> '2023' */
  function fmtMonth(value) {
    if (!value) return '';
    const m = String(value).match(/^(\d{4})-(\d{2})$/);
    if (!m) return String(value);
    const idx = parseInt(m[2], 10) - 1;
    return (MONTHS_FR[idx] || m[2]) + ' ' + m[1];
  }

  function fmtRange(start, end, current) {
    const a = fmtMonth(start);
    const b = current ? "aujourd'hui" : fmtMonth(end);
    if (a && b && a === b) return a;
    if (a && b) return a + ' — ' + b;
    return a || b || '';
  }

  function fullName(cv) {
    const c = cv || load();
    return [c.identity.firstName, c.identity.lastName].filter(Boolean).join(' ') || 'Votre nom';
  }

  /** Human summary used by the templates gallery and the letter. */
  function yearsOfExperience(cv) {
    const c = cv || load();
    let earliest = null;
    c.experience.forEach((e) => {
      const y = parseInt((e.start || '').slice(0, 4), 10);
      if (!isNaN(y) && (earliest === null || y < earliest)) earliest = y;
    });
    if (earliest === null) return 0;
    return Math.max(1, new Date().getFullYear() - earliest);
  }

  function exportJSON(cv) {
    return JSON.stringify(cv || load(), null, 2);
  }

  function importJSON(text) {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || !parsed.identity) throw new Error('Fichier non reconnu');
    return save(normalise(parsed));
  }

  // keep tabs in sync
  if (window.Bridge) {
    try {
      Bridge.onChange((key) => {
        if (key !== Bridge.PROFILE_KEY) return;
        state = null;
        emit({ type: 'external', cv: load() });
      });
    } catch (e) { /* ignore */ }
  }

  window.addEventListener('storage', (e) => {
    if (e.key === CV_STORAGE_KEY) {
      state = null;
      emit({ type: 'external', cv: load() });
    }
  });

  return { load, save, subscribe, reset, clear, blank, completeness, move, fmtMonth, fmtRange, fullName, yearsOfExperience, exportJSON, importJSON, uid, clone };
})();

/* ---------- small shared UI helpers ---------- */

const UI = (() => {
  function toast(message, kind) {
    let stack = document.querySelector('.toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      document.body.appendChild(stack);
    }
    const el = document.createElement('div');
    el.className = 'app-toast' + (kind ? ' ' + kind : '');
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity .3s ease, transform .3s ease';
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      setTimeout(() => el.remove(), 320);
    }, 2600);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function lines(text) {
    return String(text || '')
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean);
  }

  /** Scale a 210mm-wide sheet into a container and set the container height. */
  function fitSheet(frame) {
    const scaleEl = frame.querySelector('.sheet-scale');
    const sheet = frame.querySelector('.cv-sheet, .letter-sheet');
    if (!sheet || !scaleEl) return;
    const pad = frame.dataset.pad ? parseFloat(frame.dataset.pad) : 0;
    const available = frame.clientWidth - pad * 2;
    const sheetW = sheet.offsetWidth || 794;
    const scale = Math.min(1, available / sheetW);
    scaleEl.style.transform = 'scale(' + scale + ')';
    frame.style.height = sheet.offsetHeight * scale + pad * 2 + 'px';
    scaleEl.style.marginLeft = pad + 'px';
  }

  function fitAll(root) {
    (root || document).querySelectorAll('.sheet-frame').forEach(fitSheet);
  }

  function revealOnScroll() {
    const els = document.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((el) => io.observe(el));
  }

  /** Print whatever was placed in #print-root by preparePrint(). */
  function printSheet(buildFn) {
    const root = document.getElementById('print-root');
    if (!root) {
      window.print();
      return;
    }
    root.innerHTML = '';
    const node = buildFn ? buildFn() : null;
    if (node) root.appendChild(node);
    setTimeout(() => window.print(), 60);
  }

  function download(filename, text, mime) {
    const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function debounce(fn, wait) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  function activeNav() {
    const page = document.body.dataset.page;
    document.querySelectorAll('.sidebar-nav a').forEach((a) => {
      if (a.dataset.nav === page) a.classList.add('is-active');
    });
  }

  function sidebarProgress() {
    const cv = CVStore.load();
    const pct = CVStore.completeness(cv);
    document.querySelectorAll('[data-progress-value]').forEach((el) => (el.textContent = pct + '%'));
    document.querySelectorAll('[data-progress-bar]').forEach((el) => (el.style.width = pct + '%'));
    document.querySelectorAll('[data-progress-name]').forEach((el) => (el.textContent = CVStore.fullName(cv)));
  }

  return { toast, esc, lines, fitSheet, fitAll, revealOnScroll, printSheet, download, debounce, activeNav, sidebarProgress };
})();

document.addEventListener('DOMContentLoaded', () => {
  UI.activeNav();
  UI.sidebarProgress();
  UI.fitAll();
  UI.revealOnScroll();
  window.addEventListener('resize', UI.debounce(() => UI.fitAll(), 150));
});
