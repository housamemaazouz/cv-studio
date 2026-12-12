/* ==========================================================================
   CV Atelier — cover letter page
   ========================================================================== */

(() => {
  const e = UI.esc;
  let cv = CVStore.load();
  const frame = document.getElementById('letterFrame');
  const host = document.getElementById('letterHost');
  const tag = document.getElementById('lTag');
  const dirtyTag = document.getElementById('lDirty');

  const DEFAULTS = { job: '', company: '', city: '', recipient: '', keywords: [], tone: 'formal', lang: 'fr' };

  let state = Object.assign({}, DEFAULTS);
  try {
    const saved = JSON.parse(localStorage.getItem(LETTER_STORAGE_KEY) || 'null');
    if (saved && typeof saved === 'object') state = Object.assign(state, saved);
  } catch (err) { /* ignore */ }

  let edited = false;

  /* ---------- handoff from Relance (see js/bridge.js) ----------
     Relance opens this page as
       cover-letter.html?app=<applicationId>&brief=<briefId>
     (job, company, city, keywords, tone, lang are also passed in the URL as a
     fallback for when the shared storage is empty). */
  const RELANCE_BASE = location.pathname.indexOf('/cv-studio/') === 0
    ? location.origin + '/jobtrack/'
    : '../jobtrack/';
  const params = new URLSearchParams(location.search);
  const handoffAppId = params.get('app') || '';
  const handoffBriefId = params.get('brief') || '';
  let brief = null;
  try {
    if (window.Bridge) {
      brief = (handoffBriefId && Bridge.getBrief(handoffBriefId)) ||
              (handoffAppId && Bridge.briefFor(handoffAppId)) || null;
    }
  } catch (err) { brief = null; }
  const fromRelance = !!(brief || handoffAppId);

  if (fromRelance) {
    const b = brief || {};
    const q = (k) => params.get(k) || '';
    const kws = (b.keywords && b.keywords.length ? b.keywords : q('keywords').split(','))
      .map((k) => String(k).trim()).filter(Boolean).slice(0, 8);
    state = Object.assign({}, DEFAULTS, {
      job: b.role || q('job'),
      company: b.company || q('company'),
      city: b.city || q('city'),
      recipient: b.contact || q('recipient'),
      keywords: kws,
      tone: b.tone || q('tone') || 'formal',
      lang: b.lang || q('lang') || 'fr'
    });
  }

  /** Tell Relance which CV template and letter were produced for this application. */
  function recordPrepared(fromBoot) {
    if (!fromRelance || !window.Bridge) return;
    try {
      const tpl = (TEMPLATES.filter((t) => t.id === cv.settings.template)[0] || {});
      const built = state.job.trim() ? LetterGen.build(cv, state) : null;
      Bridge.markPrepared({
        id: (brief && brief.id) || handoffBriefId || undefined,
        appId: (brief && brief.appId) || handoffAppId,
        company: state.company,
        role: state.job,
        cvTemplate: tpl.name || cv.settings.template || '',
        letterLang: state.lang,
        letterTone: state.tone,
        subject: built ? (built.fr || built).subject : '',
        recount: !fromBoot
      });
    } catch (err) { /* the bridge is optional */ }
  }

  /** Banner: where this letter comes from, and the way back. */
  function mountBanner() {
    if (!fromRelance) return;
    const head = document.querySelector('.page-head');
    if (!head) return;
    const back = RELANCE_BASE + 'app.html#/candidature/' + encodeURIComponent((brief && brief.appId) || handoffAppId);
    const box = document.createElement('div');
    box.className = 'card card-pad';
    box.style.marginBottom = '20px';
    box.innerHTML =
      '<div class="d-flex flex-wrap align-items-center gap-3">' +
        '<span class="tag tag-accent">Depuis Relance</span>' +
        '<div class="grow">' +
          '<div style="font-weight:600">' + e(state.company || 'Candidature') +
            (state.job ? ' — ' + e(state.job) : '') + '</div>' +
          '<div class="tiny muted">Les champs sont préremplis depuis cette candidature. En revenant dans Relance, la fiche enregistre le CV et la lettre, avec la date et le modèle.</div>' +
        '</div>' +
        '<a class="btn btn-ghost btn-sm" href="' + e(back) + '">Retour à la candidature</a>' +
      '</div>';
    head.insertAdjacentElement('afterend', box);
  }

  const fields = {
    job: document.getElementById('lJob'),
    company: document.getElementById('lCompany'),
    city: document.getElementById('lCity'),
    recipient: document.getElementById('lRecipient'),
    tone: document.getElementById('lTone'),
    lang: document.getElementById('lLang')
  };

  function persist() {
    try {
      localStorage.setItem(LETTER_STORAGE_KEY, JSON.stringify(state));
    } catch (err) { /* quota */ }
  }

  function fillFields() {
    Object.keys(fields).forEach((k) => {
      if (fields[k]) fields[k].value = state[k] || '';
    });
    renderKeywords();
  }

  function renderKeywords() {
    const box = document.getElementById('lKeywords');
    box.innerHTML = state.keywords.length
      ? state.keywords
          .map(
            (k, i) =>
              '<span class="tag tag-accent">' + e(k) +
              ' <button type="button" data-kw="' + i + '" title="Retirer">✕</button></span>'
          )
          .join('')
      : '<span class="small muted">Aucun mot-clé pour l\'instant.</span>';
  }

  function addKeywords(raw) {
    String(raw || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((k) => {
        if (state.keywords.indexOf(k) === -1 && state.keywords.length < 8) state.keywords.push(k);
      });
    renderKeywords();
    persist();
    generate();
  }

  function fit() {
    const sheets = Array.prototype.slice.call(host.querySelectorAll('.letter-sheet'));
    if (!sheets.length) return;
    const w = sheets[0].offsetWidth || 794;
    const scale = Math.min(1, frame.clientWidth / w);
    host.style.transform = 'scale(' + scale + ')';
    const total = sheets.reduce((sum, el) => sum + el.offsetHeight, 0);
    frame.style.height = total * scale + 'px';
  }

  function generate() {
    if (!state.job.trim()) {
      host.innerHTML =
        '<div class="letter-sheet" style="display:grid;place-items:center;text-align:center;color:#8a8175">' +
        '<div><div style="font-family:var(--font-display);font-size:1.6rem;color:#3b3630;margin-bottom:8px">Dites-nous pour quel poste</div>' +
        '<p style="max-width:44ch;margin:0 auto;font-size:11pt">Remplissez le poste visé et l\'entreprise à gauche : la lettre s\'écrit toute seule, à partir de votre CV.</p></div></div>';
      fit();
      tag.textContent = 'En attente du poste';
      return;
    }
    const built = LetterGen.build(cv, state);
    if (state.lang === 'both') {
      host.innerHTML = LetterGen.renderSheet(built.fr, cv) + LetterGen.renderSheet(built.en, cv);
      tag.textContent = 'Lettre en français + anglais';
    } else {
      host.innerHTML = LetterGen.renderSheet(built, cv);
      tag.textContent = state.lang === 'en' ? 'Lettre en anglais' : 'Lettre en français';
    }
    edited = false;
    dirtyTag.classList.add('d-none');
    fit();
    recordPrepared(false);
  }

  /* inputs */
  Object.keys(fields).forEach((k) => {
    fields[k].addEventListener('input', () => {
      state[k] = fields[k].value;
      persist();
      if (k === 'tone' || k === 'lang') generate();
      else if (!edited) generate();
    });
    fields[k].addEventListener('change', () => {
      state[k] = fields[k].value;
      persist();
      generate();
    });
  });

  document.getElementById('lAddKeyword').addEventListener('click', () => {
    const input = document.getElementById('lKeyword');
    addKeywords(input.value);
    input.value = '';
  });
  document.getElementById('lKeyword').addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      document.getElementById('lAddKeyword').click();
    }
  });
  document.getElementById('lKeywords').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-kw]');
    if (!btn) return;
    state.keywords.splice(parseInt(btn.dataset.kw, 10), 1);
    renderKeywords();
    persist();
    generate();
  });

  document.getElementById('lGenerate').addEventListener('click', () => {
    generate();
    UI.toast('Lettre régénérée');
  });

  host.addEventListener('input', () => {
    edited = true;
    dirtyTag.classList.remove('d-none');
    dirtyTag.textContent = 'Modifiée à la main';
    try {
      localStorage.setItem(LETTER_STORAGE_KEY + '.html', host.innerHTML);
    } catch (err) { /* quota */ }
  });

  document.getElementById('lPrint').addEventListener('click', () => {
    const root = document.getElementById('print-root');
    root.innerHTML = host.innerHTML;
    setTimeout(() => window.print(), 80);
  });
  window.addEventListener('beforeprint', () => {
    const root = document.getElementById('print-root');
    if (!root.children.length) root.innerHTML = host.innerHTML;
  });
  window.addEventListener('afterprint', () => {
    document.getElementById('print-root').innerHTML = '';
  });

  document.getElementById('lCopy').addEventListener('click', async () => {
    const text = Array.prototype.slice.call(host.querySelectorAll('.letter-sheet')).map((s) => s.innerText).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      UI.toast('Lettre copiée');
    } catch (err) {
      UI.toast('Copie refusée par le navigateur', 'err');
    }
  });

  document.getElementById('lTxt').addEventListener('click', () => {
    const text = Array.prototype.slice.call(host.querySelectorAll('.letter-sheet')).map((s) => s.innerText).join('\n\n---\n\n');
    const name = 'Lettre-' + (state.company || 'motivation').replace(/[^a-zA-Z0-9]+/g, '-');
    UI.download(name + '.txt', text, 'text/plain;charset=utf-8');
    UI.toast('Lettre téléchargée');
  });

  window.addEventListener('resize', UI.debounce(fit, 150));

  /* boot */
  mountBanner();
  fillFields();
  const storedHtml = localStorage.getItem(LETTER_STORAGE_KEY + '.html');
  if (storedHtml && state.job) {
    host.innerHTML = storedHtml;
    edited = true;
    dirtyTag.classList.remove('d-none');
    fit();
    tag.textContent = state.lang === 'en' ? 'Lettre en anglais' : 'Lettre en français';
    recordPrepared(true);
  } else {
    generate();
  }
})();
