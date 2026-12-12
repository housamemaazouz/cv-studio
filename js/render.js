/* ==========================================================================
   CV Atelier — render engine
   renderCV(cv, templateId) -> HTML string of a full A4 .cv-sheet
   ========================================================================== */

const CVRender = (() => {
  const e = UI.esc;
  const L = UI.lines;

  function sheetAttrs(cv, id) {
    const s = cv.settings || {};
    return (
      'class="cv-sheet tpl-' + id + '"' +
      ' style="--cv-accent:' + e(s.accent || '#b4623c') + '"' +
      ' data-fonts="' + e(s.fonts || 'mix') + '"' +
      ' data-density="' + e(s.density || 'normal') + '"'
    );
  }

  function contactParts(cv) {
    const c = cv.contact || {};
    const out = [];
    if (c.email) out.push({ label: 'E-mail', value: c.email });
    if (c.phone) out.push({ label: 'Tél.', value: c.phone });
    const place = [c.city, c.country].filter(Boolean).join(', ');
    if (place) out.push({ label: 'Ville', value: place });
    if (c.address) out.push({ label: 'Adresse', value: c.address });
    if (c.linkedin) out.push({ label: 'LinkedIn', value: c.linkedin });
    if (c.website) out.push({ label: 'Site', value: c.website });
    return out;
  }

  function contactLine(cv) {
    return contactParts(cv)
      .map((p) => '<span>' + e(p.value) + '</span>')
      .join('');
  }

  function photo(cv, cls) {
    if (!cv.identity.photo || cv.settings.showPhoto === false) return '';
    return '<div class="cv-photo ' + (cls || '') + '"><img src="' + e(cv.identity.photo) + '" alt=""></div>';
  }

  function sec(title, inner, extra) {
    if (!inner) return '';
    return (
      '<section class="cv-sec ' + (extra || '') + '">' +
      '<h2 class="cv-sec-title">' + e(title) + '</h2>' +
      '<div class="cv-sec-body">' + inner + '</div>' +
      '</section>'
    );
  }

  function bullets(text) {
    const items = L(text);
    if (!items.length) return '';
    return '<ul class="cv-bullets">' + items.map((l) => '<li>' + e(l) + '</li>').join('') + '</ul>';
  }

  function expItems(cv, variant) {
    return (cv.experience || [])
      .map((x) => {
        const date = CVStore.fmtRange(x.start, x.end, x.current);
        const org = [x.company, x.city].filter(Boolean).map(e).join('<span class="sep">·</span>');
        if (variant === 'academic') {
          return (
            '<div class="cv-item">' +
            '<div class="cv-item-title">' + e(x.role) + ' <span class="cv-item-date">' + e(date) + '</span></div>' +
            (org ? '<div class="cv-item-org">' + org + '</div>' : '') +
            bullets(x.description) +
            '</div>'
          );
        }
        return (
          '<div class="cv-item">' +
          '<div class="cv-item-top">' +
          '<div><div class="cv-item-title">' + e(x.role) + '</div>' +
          (org ? '<div class="cv-item-org">' + org + '</div>' : '') +
          '</div>' +
          '<div class="cv-item-date">' + e(date) + '</div>' +
          '</div>' +
          bullets(x.description) +
          '</div>'
        );
      })
      .join('');
  }

  function eduItems(cv, variant) {
    return (cv.education || [])
      .map((x) => {
        const date = CVStore.fmtRange(x.start, x.end, x.current);
        const org = [x.school, x.city].filter(Boolean).map(e).join('<span class="sep">·</span>');
        if (variant === 'academic') {
          return (
            '<div class="cv-item">' +
            '<div class="cv-item-title">' + e(x.degree) + ' <span class="cv-item-date">' + e(date) + '</span></div>' +
            (org ? '<div class="cv-item-org">' + org + '</div>' : '') +
            (x.details ? '<div class="cv-text">' + e(x.details) + '</div>' : '') +
            '</div>'
          );
        }
        return (
          '<div class="cv-item">' +
          '<div class="cv-item-top">' +
          '<div><div class="cv-item-title">' + e(x.degree) + '</div>' +
          (org ? '<div class="cv-item-org">' + org + '</div>' : '') +
          '</div>' +
          '<div class="cv-item-date">' + e(date) + '</div>' +
          '</div>' +
          (x.details ? '<div class="cv-text">' + e(x.details) + '</div>' : '') +
          '</div>'
        );
      })
      .join('');
  }

  function skillChips(cv) {
    return (cv.skills || []).map((s) => '<span class="cv-skill-chip">' + e(s.name) + '</span>').join('');
  }

  function skillBars(cv) {
    return (cv.skills || [])
      .map(
        (s) =>
          '<div class="cv-skill-row">' +
          '<div class="n"><span>' + e(s.name) + '</span></div>' +
          '<div class="cv-skill-bar"><i style="width:' + Math.max(10, Math.min(100, (s.level || 3) * 20)) + '%"></i></div>' +
          '</div>'
      )
      .join('');
  }

  function skillPlain(cv, sep) {
    return (cv.skills || []).map((s) => e(s.name)).join(sep || ', ');
  }

  function langRows(cv) {
    return (cv.languages || [])
      .map((l) => '<div class="cv-lang"><span>' + e(l.name) + '</span><span class="lv">' + e(l.level) + '</span></div>')
      .join('');
  }

  function langPlain(cv) {
    return (cv.languages || [])
      .map((l) => '<strong>' + e(l.name) + '</strong> <span style="opacity:.75">(' + e(l.level) + ')</span>')
      .join(' &nbsp;·&nbsp; ');
  }

  function projectItems(cv) {
    return (cv.projects || [])
      .map(
        (p) =>
          '<div class="cv-item">' +
          '<div class="cv-item-title">' + e(p.name) + '</div>' +
          (p.description ? '<div class="cv-text">' + e(p.description) + '</div>' : '') +
          '</div>'
      )
      .join('');
  }

  function interestTags(cv) {
    return (cv.interests || []).map((i) => '<span class="cv-tag">' + e(i.name) + '</span>').join('');
  }

  const v = (cv, key) => cv.visible[key] !== false;

  /* ---------------- template: ATELIER (sidebar) ---------------- */
  function tplSidebar(cv) {
    const side = [];
    if (cv.identity.photo && cv.settings.showPhoto !== false) side.push(photo(cv));
    side.push(
      '<div><div class="cv-name">' + e(cv.identity.firstName || 'Votre') + '<br>' + e(cv.identity.lastName || 'nom') +
        (cv.identity.headline ? '<small>' + e(cv.identity.headline) + '</small>' : '') +
        '</div></div>'
    );
    const contact = contactLine(cv);
    if (contact) side.push('<div class="cv-sec"><h2 class="cv-sec-title">Contact</h2><div class="cv-contact">' + contact + '</div></div>');
    if (v(cv, 'skills') && cv.skills.length) {
      side.push(
        '<div class="cv-sec"><h2 class="cv-sec-title">Compétences</h2>' +
          (cv.settings.showLevels === false ? '<div class="cv-skills">' + skillChips(cv) + '</div>' : skillBars(cv)) +
          '</div>'
      );
    }
    if (v(cv, 'languages') && cv.languages.length) {
      side.push('<div class="cv-sec"><h2 class="cv-sec-title">Langues</h2>' + langRows(cv) + '</div>');
    }
    if (v(cv, 'interests') && cv.interests.length) {
      side.push('<div class="cv-sec"><h2 class="cv-sec-title">Centres d\'intérêt</h2><div class="cv-tag-row">' + interestTags(cv) + '</div></div>');
    }

    const main = [];
    if (v(cv, 'summary') && cv.summary.trim()) main.push('<div class="cv-lead">' + e(cv.summary) + '</div>');
    if (v(cv, 'experience') && cv.experience.length) main.push(sec('Expérience professionnelle', expItems(cv)));
    if (v(cv, 'education') && cv.education.length) main.push(sec('Formation', eduItems(cv)));
    if (v(cv, 'projects') && cv.projects.length) main.push(sec('Projets', projectItems(cv)));

    return '<article ' + sheetAttrs(cv, 'sidebar') + '><aside class="cv-side">' + side.join('') +
      '</aside><div class="cv-main">' + main.join('') + '</div></article>';
  }

  /* ---------------- template: CLASSIQUE ---------------- */
  function tplClassic(cv) {
    const top =
      '<header class="cv-top">' +
      '<h1 class="cv-name">' + e([cv.identity.firstName, cv.identity.lastName].filter(Boolean).join(' ') || 'Votre nom') + '</h1>' +
      (cv.identity.headline ? '<div class="cv-headline">' + e(cv.identity.headline) + '</div>' : '') +
      '<div class="cv-contact">' + contactLine(cv) + '</div>' +
      '</header>';

    const body = [];
    if (v(cv, 'summary') && cv.summary.trim()) body.push(sec('Profil', '<p class="cv-summary">' + e(cv.summary) + '</p>'));
    if (v(cv, 'experience') && cv.experience.length) body.push(sec('Expérience professionnelle', expItems(cv)));
    if (v(cv, 'education') && cv.education.length) body.push(sec('Formation', eduItems(cv)));

    const tail = [];
    if (v(cv, 'skills') && cv.skills.length) {
      tail.push('<div>' + sec('Compétences', '<div class="cv-skills">' + skillChips(cv) + '</div>') + '</div>');
    }
    if (v(cv, 'languages') && cv.languages.length) {
      tail.push('<div>' + sec('Langues', langRows(cv)) + '</div>');
    }
    if (tail.length) body.push('<div class="cv-two">' + tail.join('') + '</div>');

    if (v(cv, 'projects') && cv.projects.length) body.push(sec('Projets', projectItems(cv)));
    if (v(cv, 'interests') && cv.interests.length) body.push(sec("Centres d'intérêt", '<div class="cv-tag-row">' + interestTags(cv) + '</div>'));

    return '<article ' + sheetAttrs(cv, 'classic') + '>' + top + '<div class="cv-body">' + body.join('') + '</div></article>';
  }

  /* ---------------- template: COLONNES ---------------- */
  function tplTwocol(cv) {
    const top =
      '<header class="cv-top">' +
      '<div>' +
      '<h1 class="cv-name">' + e(cv.identity.firstName || 'Votre') + ' <em>' + e(cv.identity.lastName || 'nom') + '</em></h1>' +
      (cv.identity.headline ? '<div class="cv-headline">' + e(cv.identity.headline) + '</div>' : '') +
      '</div>' +
      photo(cv) +
      '</header>';

    const main = [];
    if (v(cv, 'summary') && cv.summary.trim()) main.push(sec('Profil', '<p class="cv-text">' + e(cv.summary) + '</p>'));
    if (v(cv, 'experience') && cv.experience.length) main.push(sec('Expérience', expItems(cv)));
    if (v(cv, 'education') && cv.education.length) main.push(sec('Formation', eduItems(cv)));
    if (v(cv, 'projects') && cv.projects.length) main.push(sec('Projets', projectItems(cv)));

    const rail = [];
    const contact = contactLine(cv);
    if (contact) rail.push(sec('Contact', '<div class="cv-contact" style="flex-direction:column;gap:1.4mm">' + contact + '</div>'));
    if (v(cv, 'skills') && cv.skills.length) rail.push(sec('Compétences', cv.settings.showLevels === false ? '<div class="cv-skills">' + skillChips(cv) + '</div>' : skillBars(cv)));
    if (v(cv, 'languages') && cv.languages.length) rail.push(sec('Langues', langRows(cv)));
    if (v(cv, 'interests') && cv.interests.length) rail.push(sec("Centres d'intérêt", '<div class="cv-tag-row">' + interestTags(cv) + '</div>'));

    return '<article ' + sheetAttrs(cv, 'twocol') + '>' + top +
      '<div class="cv-cols"><div>' + main.join('') + '</div><aside class="cv-rail">' + rail.join('') + '</aside></div></article>';
  }

  /* ---------------- template: ÉPURÉ ---------------- */
  function tplMinimal(cv) {
    const top =
      '<header class="cv-top">' +
      '<h1 class="cv-name">' + e([cv.identity.firstName, cv.identity.lastName].filter(Boolean).join(' ') || 'Votre nom') + '</h1>' +
      (cv.identity.headline ? '<div class="cv-headline">' + e(cv.identity.headline) + '</div>' : '') +
      '<div class="cv-contact">' + contactLine(cv) + '</div>' +
      '</header>';

    const body = [];
    if (v(cv, 'summary') && cv.summary.trim()) body.push(sec('Profil', '<p class="cv-summary">' + e(cv.summary) + '</p>'));
    if (v(cv, 'experience') && cv.experience.length) body.push(sec('Expérience', expItems(cv)));
    if (v(cv, 'education') && cv.education.length) body.push(sec('Formation', eduItems(cv)));
    if (v(cv, 'skills') && cv.skills.length) body.push(sec('Compétences', '<p class="cv-text">' + skillPlain(cv, '&nbsp; · ') + '</p>'));
    if (v(cv, 'languages') && cv.languages.length) body.push(sec('Langues', '<p class="cv-text">' + langPlain(cv) + '</p>'));
    if (v(cv, 'projects') && cv.projects.length) body.push(sec('Projets', projectItems(cv)));
    if (v(cv, 'interests') && cv.interests.length) body.push(sec("Centres d'intérêt", '<p class="cv-text">' + cv.interests.map((i) => e(i.name)).join('&nbsp; · ') + '</p>'));

    return '<article ' + sheetAttrs(cv, 'minimal') + '>' + top + body.join('') + '</article>';
  }

  /* ---------------- template: CRÉATIF ---------------- */
  function tplCreative(cv) {
    const band =
      '<header class="cv-band">' +
      photo(cv) +
      '<div>' +
      '<h1 class="cv-name">' + e(cv.identity.firstName || 'Votre') + '<br>' + e(cv.identity.lastName || 'nom') + '</h1>' +
      (cv.identity.headline ? '<div class="cv-headline">' + e(cv.identity.headline) + '</div>' : '') +
      '</div>' +
      '</header>' +
      '<div class="cv-strip">' + contactLine(cv) + '</div>';

    const left = [];
    if (v(cv, 'summary') && cv.summary.trim()) left.push(sec('Profil', '<p class="cv-text">' + e(cv.summary) + '</p>'));
    if (v(cv, 'experience') && cv.experience.length) left.push(sec('Expérience', '<div class="cv-timeline">' + expItems(cv) + '</div>'));
    if (v(cv, 'education') && cv.education.length) left.push(sec('Formation', eduItems(cv)));

    const right = [];
    if (v(cv, 'skills') && cv.skills.length) right.push(sec('Compétences', '<div class="cv-skills">' + skillChips(cv) + '</div>'));
    if (v(cv, 'languages') && cv.languages.length) right.push(sec('Langues', langRows(cv)));
    if (v(cv, 'projects') && cv.projects.length) right.push(sec('Projets', projectItems(cv)));
    if (v(cv, 'interests') && cv.interests.length) right.push(sec("Centres d'intérêt", '<div class="cv-tag-row">' + interestTags(cv) + '</div>'));

    return '<article ' + sheetAttrs(cv, 'creative') + '>' + band +
      '<div class="cv-main"><div>' + left.join('') + '</div><aside class="cv-side">' + right.join('') + '</aside></div></article>';
  }

  /* ---------------- template: ACADÉMIQUE ---------------- */
  function tplAcademic(cv) {
    const top =
      '<header class="cv-top">' +
      '<h1 class="cv-name">' + e([cv.identity.firstName, cv.identity.lastName].filter(Boolean).join(' ') || 'Votre nom') + '</h1>' +
      (cv.identity.headline ? '<div class="cv-headline">' + e(cv.identity.headline) + '</div>' : '') +
      '<div class="cv-contact">' + contactLine(cv) + '</div>' +
      '</header>';

    const body = [];
    if (v(cv, 'summary') && cv.summary.trim()) body.push(sec('Profil', '<p class="cv-summary">' + e(cv.summary) + '</p>'));
    if (v(cv, 'education') && cv.education.length) body.push(sec('Formation', eduItems(cv, 'academic')));
    if (v(cv, 'experience') && cv.experience.length) body.push(sec('Expérience professionnelle', expItems(cv, 'academic')));
    if (v(cv, 'projects') && cv.projects.length) body.push(sec('Projets et travaux', projectItems(cv)));
    if (v(cv, 'skills') && cv.skills.length) body.push(sec('Compétences', '<p class="cv-text">' + skillPlain(cv, ' ; ') + '</p>'));
    if (v(cv, 'languages') && cv.languages.length) body.push(sec('Langues', '<p class="cv-text">' + langPlain(cv) + '</p>'));
    if (v(cv, 'interests') && cv.interests.length) body.push(sec("Centres d'intérêt", '<p class="cv-text">' + cv.interests.map((i) => e(i.name)).join(' ; ') + '</p>'));

    return '<article ' + sheetAttrs(cv, 'academic') + '>' + top + body.join('') + '</article>';
  }

  /* ---------------- template: COMPACT ---------------- */
  function tplCompact(cv) {
    const top =
      '<header class="cv-top">' +
      photo(cv) +
      '<div>' +
      '<h1 class="cv-name">' + e([cv.identity.firstName, cv.identity.lastName].filter(Boolean).join(' ') || 'Votre nom') + '</h1>' +
      (cv.identity.headline ? '<div class="cv-headline">' + e(cv.identity.headline) + '</div>' : '') +
      '</div>' +
      '<div class="cv-contact">' + contactLine(cv) + '</div>' +
      '</header>';

    const body = [];
    if (v(cv, 'summary') && cv.summary.trim()) body.push(sec('Profil', '<p class="cv-text">' + e(cv.summary) + '</p>'));
    if (v(cv, 'experience') && cv.experience.length) body.push(sec('Expérience professionnelle', expItems(cv)));

    const row = [];
    if (v(cv, 'education') && cv.education.length) row.push('<div>' + sec('Formation', eduItems(cv)) + '</div>');
    if (v(cv, 'skills') && cv.skills.length) row.push('<div>' + sec('Compétences', '<div class="cv-skills">' + skillChips(cv) + '</div>') + '</div>');
    if (row.length) body.push('<div class="cv-two">' + row.join('') + '</div>');

    const row2 = [];
    if (v(cv, 'languages') && cv.languages.length) row2.push('<div>' + sec('Langues', langRows(cv)) + '</div>');
    if (v(cv, 'projects') && cv.projects.length) row2.push('<div>' + sec('Projets', projectItems(cv)) + '</div>');
    if (row2.length) body.push('<div class="cv-two">' + row2.join('') + '</div>');

    if (v(cv, 'interests') && cv.interests.length) body.push(sec("Centres d'intérêt", '<div class="cv-tag-row">' + interestTags(cv) + '</div>'));

    return '<article ' + sheetAttrs(cv, 'compact') + '>' + top + body.join('') + '</article>';
  }

  const RENDERERS = {
    sidebar: tplSidebar,
    classic: tplClassic,
    twocol: tplTwocol,
    minimal: tplMinimal,
    creative: tplCreative,
    academic: tplAcademic,
    compact: tplCompact
  };

  function renderCV(cv, templateId) {
    const id = RENDERERS[templateId] ? templateId : 'sidebar';
    return RENDERERS[id](cv);
  }

  function renderInto(el, cv, templateId) {
    if (!el) return;
    el.innerHTML = renderCV(cv, templateId);
  }

  return { renderCV, renderInto, RENDERERS };
})();
