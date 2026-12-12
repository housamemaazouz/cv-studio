/* ==========================================================================
   CV Atelier — builder page
   ========================================================================== */

const Builder = (() => {
  const e = UI.esc;
  let cv = CVStore.load();
  const open = new Set(['identity', 'contact', 'summary']);

  const formEl = document.getElementById('formSections');
  const sheetEl = document.getElementById('liveSheet');
  const frameEl = document.getElementById('liveFrame');
  const gridEl = document.getElementById('editorGrid');
  const saveStateEl = document.getElementById('saveState');
  const saveTextEl = document.getElementById('saveText');

  /* ---------------- field helpers ---------------- */

  const idFor = (path) => 'f-' + path.replace(/\./g, '-');

  function txt(path, label, value, opts) {
    opts = opts || {};
    const id = idFor(path);
    return (
      '<div class="' + (opts.col || 'col-12') + '">' +
      '<label class="form-label" for="' + id + '">' + e(label) + '</label>' +
      '<input class="form-control" id="' + id + '" type="' + (opts.type || 'text') + '"' +
      ' data-path="' + path + '" value="' + e(value || '') + '"' +
      (opts.ph ? ' placeholder="' + e(opts.ph) + '"' : '') +
      (opts.attrs || '') + '>' +
      (opts.hint ? '<div class="hint">' + opts.hint + '</div>' : '') +
      '</div>'
    );
  }

  function area(path, label, value, rows, ph, hint) {
    const id = idFor(path);
    return (
      '<div class="col-12">' +
      '<label class="form-label" for="' + id + '">' + e(label) + '</label>' +
      '<textarea class="form-control" id="' + id + '" rows="' + (rows || 4) + '" data-path="' + path + '"' +
      (ph ? ' placeholder="' + e(ph) + '"' : '') + '>' + e(value || '') + '</textarea>' +
      (hint ? '<div class="hint">' + hint + '</div>' : '') +
      '</div>'
    );
  }

  function sectionCard(key, title, sub, iconName, body, badge) {
    const isOpen = open.has(key);
    return (
      '<div class="section-card" data-open="' + isOpen + '" data-section="' + key + '">' +
      '<div class="section-head" data-action="toggle-section" data-section="' + key + '">' +
      '<span class="s-icon">' + Shell.icon(iconName, 15) + '</span>' +
      '<span><span class="s-title d-block">' + e(title) + '</span>' +
      '<span class="s-count">' + (badge != null ? badge + ' · ' : '') + e(sub) + '</span></span>' +
      '<span class="s-caret">▾</span>' +
      '</div>' +
      '<div class="section-body">' + body + '</div>' +
      '</div>'
    );
  }

  function entryTools(list, i, total) {
    return (
      '<div class="entry-tools">' +
      '<button type="button" data-action="move" data-dir="-1" data-list="' + list + '" data-index="' + i + '" title="Monter"' + (i === 0 ? ' disabled style="opacity:.35"' : '') + '>↑</button>' +
      '<button type="button" data-action="move" data-dir="1" data-list="' + list + '" data-index="' + i + '" title="Descendre"' + (i === total - 1 ? ' disabled style="opacity:.35"' : '') + '>↓</button>' +
      '<button type="button" class="danger" data-action="del-entry" data-list="' + list + '" data-index="' + i + '" title="Supprimer">✕</button>' +
      '</div>'
    );
  }

  const addButton = (list, label) =>
    '<button type="button" class="add-row" data-action="add-entry" data-list="' + list + '">+ ' + e(label) + '</button>';

  /* ---------------- sections ---------------- */

  function identitySection() {
    const x = cv.identity;
    const hasPhoto = !!x.photo;
    const body =
      '<div class="row g-3">' +
      txt('identity.firstName', 'Prénom', x.firstName, { col: 'col-md-6', ph: 'Yassine' }) +
      txt('identity.lastName', 'Nom', x.lastName, { col: 'col-md-6', ph: 'El Amrani' }) +
      txt('identity.headline', 'Titre du CV', x.headline, {
        col: 'col-12',
        ph: 'Chargé de relation client',
        hint: 'Le poste que vous visez, en quelques mots. C\'est la première ligne que lit un recruteur.'
      }) +
      '<div class="col-12"><label class="form-label">Photo</label>' +
      '<div class="photo-row">' +
      '<div class="photo-preview">' + (hasPhoto ? '<img src="' + e(x.photo) + '" alt="">' : '<span>Photo</span>') + '</div>' +
      '<div class="photo-actions">' +
      '<label class="btn btn-ghost btn-sm mb-0">Choisir une image<input type="file" id="photoInput" accept="image/*" class="d-none"></label>' +
      (hasPhoto ? '<button type="button" class="btn btn-quiet btn-sm" data-action="remove-photo">Retirer</button>' : '') +
      '<div class="hint">JPG ou PNG. L\'image est réduite et stockée dans votre navigateur, jamais envoyée ailleurs.</div>' +
      '</div></div></div>' +
      '</div>';
    return sectionCard('identity', 'Identité', 'Nom, titre, photo', 'user', body);
  }

  function contactSection() {
    const c = cv.contact;
    const body =
      '<div class="row g-3">' +
      txt('contact.email', 'E-mail', c.email, { col: 'col-md-6', type: 'email', ph: 'prenom.nom@exemple.ma' }) +
      txt('contact.phone', 'Téléphone', c.phone, { col: 'col-md-6', ph: '+212 6 00 00 00 00' }) +
      txt('contact.city', 'Ville', c.city, { col: 'col-md-6', ph: 'Casablanca' }) +
      txt('contact.country', 'Pays', c.country, { col: 'col-md-6', ph: 'Maroc' }) +
      txt('contact.address', 'Adresse (facultatif)', c.address, { col: 'col-12', ph: 'Quartier, rue' }) +
      txt('contact.linkedin', 'LinkedIn', c.linkedin, { col: 'col-md-6', ph: 'linkedin.com/in/votre-nom' }) +
      txt('contact.website', 'Site ou portfolio', c.website, { col: 'col-md-6', ph: 'votre-site.ma' }) +
      '</div>';
    return sectionCard('contact', 'Coordonnées', 'E-mail, téléphone, ville', 'mail', body);
  }

  function summarySection() {
    const body =
      '<div class="row g-3">' +
      area('summary', 'Profil en quelques lignes', cv.summary, 6,
        'Deux à quatre phrases : ce que vous faites, avec quel niveau, et ce que vous cherchez.',
        '<span id="summaryCount">0</span> caractères · 300 à 600 est une bonne longueur') +
      '<div class="col-12 d-flex flex-wrap gap-2">' +
      '<button class="btn btn-ghost btn-sm" type="button" data-action="summary-model">Voir un exemple rédigé</button>' +
      '</div>' +
      '</div>';
    return sectionCard('summary', 'Profil', 'Le paragraphe d\'ouverture', 'spark', body);
  }

  function experienceSection() {
    let body = '';
    if (!cv.experience.length) {
      body += '<p class="small muted">Aucune expérience pour l\'instant. Même un stage ou un job d\'été compte : c\'est ce que vous y avez fait qui intéresse.</p>';
    }
    cv.experience.forEach((x, i) => {
      body +=
        '<div class="entry">' +
        entryTools('experience', i, cv.experience.length) +
        '<div class="entry-title">' + e(x.role || 'Nouvelle expérience') + (x.company ? ' · ' + e(x.company) : '') + '</div>' +
        '<div class="row g-2">' +
        txt('experience.' + i + '.role', 'Poste', x.role, { col: 'col-md-6', ph: 'Chargé de relation client' }) +
        txt('experience.' + i + '.company', 'Entreprise', x.company, { col: 'col-md-6', ph: 'Atlas Distribution' }) +
        txt('experience.' + i + '.city', 'Ville', x.city, { col: 'col-md-4', ph: 'Casablanca' }) +
        txt('experience.' + i + '.start', 'Début', x.start, { col: 'col-md-4', type: 'month' }) +
        txt('experience.' + i + '.end', 'Fin', x.end, { col: 'col-md-4', type: 'month', attrs: x.current ? ' disabled' : '' }) +
        '<div class="col-12"><div class="form-check">' +
        '<input class="form-check-input" type="checkbox" id="cur-' + i + '" data-path="experience.' + i + '.current"' + (x.current ? ' checked' : '') + '>' +
        '<label class="form-check-label small" for="cur-' + i + '">J\'occupe encore ce poste</label>' +
        '</div></div>' +
        area('experience.' + i + '.description', 'Ce que vous y avez fait', x.description, 4,
          'Une ligne par mission. Commencez par un verbe d\'action, terminez par un résultat quand vous en avez un.',
          'Une ligne = une puce sur le CV.') +
        '</div></div>';
    });
    body += addButton('experience', 'Ajouter une expérience');
    return sectionCard('experience', 'Expérience', 'Postes, stages, missions', 'layout', body, cv.experience.length || '0');
  }

  function educationSection() {
    let body = '';
    cv.education.forEach((x, i) => {
      body +=
        '<div class="entry">' +
        entryTools('education', i, cv.education.length) +
        '<div class="entry-title">' + e(x.degree || 'Nouvelle formation') + '</div>' +
        '<div class="row g-2">' +
        txt('education.' + i + '.degree', 'Diplôme', x.degree, { col: 'col-md-6', ph: 'Licence en gestion' }) +
        txt('education.' + i + '.school', 'Établissement', x.school, { col: 'col-md-6', ph: 'Université Hassan II' }) +
        txt('education.' + i + '.city', 'Ville', x.city, { col: 'col-md-4', ph: 'Casablanca' }) +
        txt('education.' + i + '.start', 'Début', x.start, { col: 'col-md-4', ph: '2019' }) +
        txt('education.' + i + '.end', 'Fin', x.end, { col: 'col-md-4', ph: '2022' }) +
        area('education.' + i + '.details', 'Précisions (facultatif)', x.details, 2, 'Mention, mémoire, spécialité…') +
        '</div></div>';
    });
    if (!cv.education.length) body += '<p class="small muted">Ajoutez au moins votre dernier diplôme.</p>';
    body += addButton('education', 'Ajouter une formation');
    return sectionCard('education', 'Formation', 'Diplômes et établissements', 'book', body, cv.education.length || '0');
  }

  function skillsSection() {
    let body = '<p class="small muted mb-2">Compétences techniques et savoir-faire. Le niveau apparaît sous forme de barres dans certains modèles.</p>';
    cv.skills.forEach((s, i) => {
      body +=
        '<div class="row g-2 align-items-end mb-2">' +
        '<div class="col-7 col-sm-8">' +
        '<input class="form-control form-control-sm" type="text" data-path="skills.' + i + '.name" value="' + e(s.name) + '" placeholder="Compétence">' +
        '</div>' +
        '<div class="col-4 col-sm-3">' +
        '<select class="form-select form-select-sm" data-path="skills.' + i + '.level">' +
        [1, 2, 3, 4, 5].map((n) => '<option value="' + n + '"' + ((s.level || 3) === n ? ' selected' : '') + '>' + n + '/5</option>').join('') +
        '</select>' +
        '</div>' +
        '<div class="col-1 text-end">' +
        '<button type="button" class="btn btn-quiet btn-sm" data-action="del-entry" data-list="skills" data-index="' + i + '" title="Supprimer">✕</button>' +
        '</div>' +
        '</div>';
    });
    body += addButton('skills', 'Ajouter une compétence');
    return sectionCard('skills', 'Compétences', 'Savoir-faire et outils', 'sliders', body, cv.skills.length || '0');
  }

  const LANG_LEVELS = ['Langue maternelle', 'Courant — C1', 'Professionnel — B2', 'Intermédiaire — B1', 'Notions — A2'];

  function languagesSection() {
    let body = '';
    cv.languages.forEach((l, i) => {
      body +=
        '<div class="row g-2 align-items-end mb-2">' +
        '<div class="col-6">' +
        '<input class="form-control form-control-sm" type="text" data-path="languages.' + i + '.name" value="' + e(l.name) + '" placeholder="Langue">' +
        '</div>' +
        '<div class="col-5">' +
        '<select class="form-select form-select-sm" data-path="languages.' + i + '.level">' +
        LANG_LEVELS.map((lv) => '<option' + (lv === l.level ? ' selected' : '') + '>' + e(lv) + '</option>').join('') +
        '</select>' +
        '</div>' +
        '<div class="col-1 text-end">' +
        '<button type="button" class="btn btn-quiet btn-sm" data-action="del-entry" data-list="languages" data-index="' + i + '" title="Supprimer">✕</button>' +
        '</div></div>';
    });
    body += addButton('languages', 'Ajouter une langue');
    return sectionCard('languages', 'Langues', 'Niveau par langue', 'file', body, cv.languages.length || '0');
  }

  function projectsSection() {
    let body = '';
    cv.projects.forEach((p, i) => {
      body +=
        '<div class="entry">' +
        entryTools('projects', i, cv.projects.length) +
        '<div class="entry-title">' + e(p.name || 'Nouveau projet') + '</div>' +
        '<div class="row g-2">' +
        txt('projects.' + i + '.name', 'Nom du projet', p.name, { col: 'col-md-7', ph: 'Tableau de bord des réclamations' }) +
        txt('projects.' + i + '.url', 'Lien (facultatif)', p.url, { col: 'col-md-5', ph: 'github.com/…' }) +
        area('projects.' + i + '.description', 'Description', p.description, 3, 'Ce que vous avez fait, pour qui, et ce que ça a changé.') +
        '</div></div>';
    });
    if (!cv.projects.length) body += '<p class="small muted">Un projet personnel, associatif ou d\'école peut remplacer une expérience courte.</p>';
    body += addButton('projects', 'Ajouter un projet');
    return sectionCard('projects', 'Projets', 'Réalisations personnelles', 'spark', body, cv.projects.length || '0');
  }

  function interestsSection() {
    const chips = cv.interests
      .map(
        (x, i) =>
          '<span class="tag">' + e(x.name) +
          ' <button type="button" data-action="del-entry" data-list="interests" data-index="' + i + '" style="border:0;background:none;padding:0;color:inherit;opacity:.55;line-height:1" title="Retirer">✕</button></span>'
      )
      .join('');
    const body =
      '<p class="small muted mb-2">Deux à quatre centres d\'intérêt suffisent. Choisissez ceux dont vous parlez volontiers en entretien.</p>' +
      '<div class="d-flex flex-wrap gap-2 mb-3">' + (chips || '<span class="small muted">Aucun pour l\'instant.</span>') + '</div>' +
      '<div class="input-group" style="max-width:340px">' +
      '<input class="form-control form-control-sm" type="text" id="interestInput" placeholder="Ajouter (ex. Basketball)">' +
      '<button class="btn btn-ghost btn-sm" type="button" data-action="add-interest">Ajouter</button>' +
      '</div>';
    return sectionCard('interests', "Centres d'intérêt", 'Ce qui vous ressemble', 'palette', body, cv.interests.length || '0');
  }

  function renderForm() {
    formEl.innerHTML = [
      identitySection(),
      contactSection(),
      summarySection(),
      experienceSection(),
      educationSection(),
      skillsSection(),
      languagesSection(),
      projectsSection(),
      interestsSection()
    ].join('');
    bindSettings();
    updateSummaryCount();
  }

  /* ---------------- settings ---------------- */

  function bindSettings() {
    const tplSelect = document.getElementById('setTemplate');
    tplSelect.innerHTML = TEMPLATES.map((t) => '<option value="' + t.id + '"' + (t.id === cv.settings.template ? ' selected' : '') + '>' + e(t.name) + ' — ' + e(t.tagline) + '</option>').join('');
    const fontSelect = document.getElementById('setFonts');
    fontSelect.innerHTML = FONT_OPTIONS.map((f) => '<option value="' + f.id + '"' + (f.id === cv.settings.fonts ? ' selected' : '') + '>' + e(f.name) + '</option>').join('');
    const densSelect = document.getElementById('setDensity');
    densSelect.innerHTML = DENSITY_OPTIONS.map((d) => '<option value="' + d.id + '"' + (d.id === cv.settings.density ? ' selected' : '') + '>' + e(d.name) + '</option>').join('');
    document.getElementById('setAccent').value = cv.settings.accent;
    document.getElementById('setPhoto').checked = cv.settings.showPhoto !== false;
    document.getElementById('setLevels').checked = cv.settings.showLevels !== false;
    document.getElementById('swatches').innerHTML = ACCENT_PRESETS.map(
      (p) =>
        '<button type="button" class="swatch' + (p.value.toLowerCase() === String(cv.settings.accent).toLowerCase() ? ' is-active' : '') +
        '" data-action="set-accent" data-value="' + p.value + '" title="' + e(p.name) + '" style="background:' + p.value + '"></button>'
    ).join('');
  }

  /* ---------------- state + preview ---------------- */

  function setPath(path, value) {
    const parts = path.split('.');
    let node = cv;
    for (let i = 0; i < parts.length - 1; i++) {
      const key = parts[i];
      if (node[key] == null) node[key] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      node = node[key];
    }
    node[parts[parts.length - 1]] = value;
  }

  function tplName(id) {
    const t = TEMPLATES.find((x) => x.id === id);
    return t ? t.name : 'Atelier';
  }

  let previewQueued = false;
  function refreshPreview() {
    if (previewQueued) return;
    previewQueued = true;
    requestAnimationFrame(() => {
      previewQueued = false;
      CVRender.renderInto(sheetEl, cv, cv.settings.template);
      UI.fitSheet(frameEl);
      document.getElementById('liveTemplateTag').textContent = 'Modèle ' + tplName(cv.settings.template);
      const h = sheetEl.querySelector('.cv-sheet');
      document.getElementById('liveCountTag').textContent = h && h.offsetHeight > 1130 ? '≈ 2 pages' : '1 page A4';
    });
  }

  const persist = UI.debounce(() => {
    /* any edit means this is no longer the untouched example */
    if (cv.isSample) {
      cv.isSample = false;
      const banner = document.getElementById('sampleBanner');
      if (banner) banner.classList.add('d-none');
    }
    cv = CVStore.save(cv);
    UI.sidebarProgress();
    saveStateEl.dataset.state = 'saved';
    const d = new Date();
    saveTextEl.textContent = 'Enregistré à ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }, 400);

  function scheduleSave() {
    saveStateEl.dataset.state = 'saving';
    saveTextEl.textContent = 'Enregistrement…';
    persist();
  }

  function updateSummaryCount() {
    const el = document.getElementById('summaryCount');
    if (el) el.textContent = String((cv.summary || '').length);
  }

  function afterStructuralChange(focusInterest) {
    cv = CVStore.save(cv);
    renderForm();
    refreshPreview();
    UI.sidebarProgress();
    saveStateEl.dataset.state = 'saved';
    saveTextEl.textContent = 'Enregistré';
    if (focusInterest) {
      const input = document.getElementById('interestInput');
      if (input) input.focus();
    }
  }

  /* ---------------- events ---------------- */

  formEl.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.dataset.path) {
      const isCheck = el.type === 'checkbox';
      setPath(el.dataset.path, isCheck ? el.checked : el.value);
      if (isCheck) {
        afterStructuralChange();
        return;
      }
      if (el.dataset.path === 'summary') updateSummaryCount();
      const entry = el.closest('.entry');
      if (entry && /^(experience|education|projects)\.\d+\.(role|company|degree|name)$/.test(el.dataset.path)) {
        const titleEl = entry.querySelector('.entry-title');
        const idx = parseInt(el.dataset.path.split('.')[1], 10);
        const list = el.dataset.path.split('.')[0];
        const item = cv[list][idx];
        titleEl.textContent = (item.role || item.degree || item.name || 'Sans titre') + (item.company ? ' · ' + item.company : '');
      }
      scheduleSave();
      refreshPreview();
    }
  });

  formEl.addEventListener('change', (ev) => {
    const el = ev.target;
    if (el.id === 'photoInput' && el.files && el.files[0]) {
      handlePhoto(el.files[0]);
    }
  });

  formEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const list = btn.dataset.list;
    const index = parseInt(btn.dataset.index, 10);

    if (action === 'toggle-section') {
      const card = btn.closest('.section-card');
      const key = btn.dataset.section || card.dataset.section;
      if (!key) return;
      const isOpen = card.dataset.open === 'true';
      card.dataset.open = String(!isOpen);
      if (isOpen) open.delete(key);
      else open.add(key);
      return;
    }
    if (action === 'add-entry') {
      const blank = {
        experience: { id: CVStore.uid(), role: '', company: '', city: '', start: '', end: '', current: false, description: '' },
        education: { id: CVStore.uid(), degree: '', school: '', city: '', start: '', end: '', details: '' },
        skills: { id: CVStore.uid(), name: '', level: 3 },
        languages: { id: CVStore.uid(), name: '', level: 'Courant — C1' },
        projects: { id: CVStore.uid(), name: '', url: '', description: '' }
      }[list];
      cv[list].push(blank);
      open.add(list);
      afterStructuralChange();
      const entries = formEl.querySelectorAll('[data-section="' + list + '"] .entry');
      const last = entries[entries.length - 1];
      if (last) {
        const firstInput = last.querySelector('input[data-path], textarea[data-path]');
        if (firstInput) firstInput.focus();
      }
      return;
    }
    if (action === 'del-entry') {
      cv[list].splice(index, 1);
      afterStructuralChange();
      UI.toast('Élément supprimé');
      return;
    }
    if (action === 'move') {
      if (CVStore.move(cv[list], index, parseInt(btn.dataset.dir, 10))) {
        afterStructuralChange();
      }
      return;
    }
    if (action === 'remove-photo') {
      cv.identity.photo = '';
      afterStructuralChange();
      return;
    }
    if (action === 'add-interest') {
      const input = document.getElementById('interestInput');
      const val = (input.value || '').trim();
      if (!val) return;
      cv.interests.push({ id: CVStore.uid(), name: val });
      afterStructuralChange(true);
      return;
    }
    if (action === 'set-accent') {
      cv.settings.accent = btn.dataset.value;
      bindSettings();
      scheduleSave();
      refreshPreview();
      return;
    }
    if (action === 'summary-model') {
      cv.summary = SAMPLE_CV.summary;
      const ta = document.querySelector('[data-path="summary"]');
      if (ta) ta.value = cv.summary;
      updateSummaryCount();
      scheduleSave();
      refreshPreview();
      UI.toast('Exemple inséré — adaptez-le à votre parcours');
      return;
    }
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && ev.target && ev.target.id === 'interestInput') {
      ev.preventDefault();
      const btn = document.querySelector('[data-action="add-interest"]');
      if (btn) btn.click();
    }
  });

  /* photo: resize to keep localStorage small */
  function handlePhoto(file) {
    if (!/^image\//.test(file.type)) {
      UI.toast('Ce fichier n\'est pas une image', 'err');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 520;
        const ratio = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        cv.identity.photo = canvas.toDataURL('image/jpeg', 0.86);
        cv.settings.showPhoto = true;
        afterStructuralChange();
        UI.toast('Photo ajoutée');
      };
      img.onerror = () => UI.toast('Image illisible', 'err');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---------------- appearance controls ---------------- */

  document.querySelectorAll('[data-setting]').forEach((el) => {
    el.addEventListener('input', () => {
      const key = el.dataset.setting;
      cv.settings[key] = el.type === 'checkbox' ? el.checked : el.value;
      if (key === 'accent' || key === 'template') bindSettings();
      scheduleSave();
      refreshPreview();
    });
    el.addEventListener('change', () => {
      const key = el.dataset.setting;
      cv.settings[key] = el.type === 'checkbox' ? el.checked : el.value;
      if (key === 'accent' || key === 'template') bindSettings();
      scheduleSave();
      refreshPreview();
    });
  });

  /* ---------------- page-level actions ---------------- */

  let clearArmed = false;
  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-action]');
    if (!btn || btn.closest('#formSections')) return;
    const action = btn.dataset.action;

    if (action === 'set-accent') {
      cv.settings.accent = btn.dataset.value;
      bindSettings();
      scheduleSave();
      refreshPreview();
      return;
    }
    if (action === 'keep-sample') {
      cv.isSample = false;
      CVStore.save(cv);
      document.getElementById('sampleBanner').classList.add('d-none');
      UI.toast('L\'exemple reste en place, modifiez-le librement');
      return;
    }
    if (action === 'clear-cv') {
      if (!clearArmed) {
        clearArmed = true;
        btn.textContent = 'Confirmer l\'effacement';
        setTimeout(() => {
          clearArmed = false;
          btn.textContent = 'Tout effacer';
        }, 4000);
        return;
      }
      cv = CVStore.clear();
      renderForm();
      refreshPreview();
      UI.sidebarProgress();
      document.getElementById('sampleBanner').classList.add('d-none');
      UI.toast('Page blanche — à vous d\'écrire');
      return;
    }
    if (action === 'load-sample') {
      cv = CVStore.reset();
      renderForm();
      refreshPreview();
      UI.sidebarProgress();
      document.getElementById('sampleBanner').classList.remove('d-none');
      UI.toast('Exemple rechargé');
      return;
    }
    if (action === 'export-json') {
      UI.download('cv-atelier-' + (cv.identity.lastName || 'cv').toLowerCase() + '.json', CVStore.exportJSON(cv), 'application/json');
      UI.toast('Copie téléchargée');
      return;
    }
    if (action === 'import-json') {
      document.getElementById('importFile').click();
      return;
    }
  });

  document.getElementById('importFile').addEventListener('change', (ev) => {
    const file = ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        cv = CVStore.importJSON(String(reader.result));
        renderForm();
        refreshPreview();
        UI.sidebarProgress();
        UI.toast('CV importé');
      } catch (err) {
        UI.toast('Fichier illisible : ' + err.message, 'err');
      }
    };
    reader.readAsText(file);
  });

  /* mobile form / preview switch */
  document.getElementById('mobileViewSwitch').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-view]');
    if (!btn) return;
    document.querySelectorAll('#mobileViewSwitch .chip').forEach((c) => c.classList.toggle('is-active', c === btn));
    gridEl.dataset.view = btn.dataset.view;
    if (btn.dataset.view === 'preview') {
      refreshPreview();
      setTimeout(() => frameEl.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }
  });

  /* ---------------- boot ---------------- */

  function boot() {
    cv = CVStore.load();
    if (cv.isSample) document.getElementById('sampleBanner').classList.remove('d-none');
    renderForm();
    refreshPreview();
    window.addEventListener('resize', UI.debounce(() => UI.fitSheet(frameEl), 150));
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        cv = CVStore.load();
        refreshPreview();
      }
    });
  }

  return { boot, refreshPreview };
})();

document.addEventListener('DOMContentLoaded', () => Builder.boot());
