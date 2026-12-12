/* ==========================================================================
   CV Atelier — templates gallery
   ========================================================================== */

(() => {
  let cv = CVStore.load();
  let filter = 'all';
  const grid = document.getElementById('tplGrid');
  const countEl = document.getElementById('tplCount');

  function matches(t) {
    if (filter === 'all') return true;
    return (t.tags || []).indexOf(filter) !== -1;
  }

  function cardHTML(t) {
    const active = cv.settings.template === t.id;
    return (
      '<article class="tpl-card' + (active ? ' is-active' : '') + '" data-id="' + t.id + '">' +
      '<div class="tpl-thumb">' +
      (active ? '<span class="tag tag-accent tpl-badge">Modèle actuel</span>' : '') +
      '<div class="sheet-frame" data-pad="0" style="width:100%"><div class="sheet-scale">' + CVRender.renderCV(cv, t.id) + '</div></div>' +
      '</div>' +
      '<div class="tpl-meta">' +
      '<div class="d-flex justify-content-between align-items-baseline gap-2">' +
      '<h3>' + UI.esc(t.name) + '</h3>' +
      '<span class="tiny muted">' + UI.esc(t.tagline) + '</span>' +
      '</div>' +
      '<p>' + UI.esc(t.description) + '</p>' +
      '<div class="d-flex flex-wrap gap-1 mt-1">' + t.tags.map((tag) => '<span class="tag" style="font-size:.68rem;padding:2px 8px">' + UI.esc(tag) + '</span>').join('') + '</div>' +
      '<div class="tpl-actions">' +
      '<button class="btn btn-ink btn-sm" type="button" data-use="' + t.id + '">' + (active ? 'Modèle choisi' : 'Utiliser ce modèle') + '</button>' +
      '<a class="btn btn-ghost btn-sm" href="preview.html?tpl=' + t.id + '">Voir en grand</a>' +
      '</div>' +
      '</div>' +
      '</article>'
    );
  }

  function render() {
    const list = TEMPLATES.filter(matches);
    grid.innerHTML = list.map(cardHTML).join('');
    countEl.textContent = list.length + (list.length > 1 ? ' modèles' : ' modèle');
    UI.fitAll(grid);
  }

  document.getElementById('tplFilters').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-filter]');
    if (!btn) return;
    filter = btn.dataset.filter;
    document.querySelectorAll('#tplFilters .chip').forEach((c) => c.classList.toggle('is-active', c === btn));
    render();
  });

  grid.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-use]');
    if (!btn) return;
    const id = btn.dataset.use;
    cv.settings.template = id;
    CVStore.save(cv);
    render();
    const t = TEMPLATES.find((x) => x.id === id);
    UI.toast('Modèle « ' + (t ? t.name : id) + ' » appliqué à votre CV');
    UI.sidebarProgress();
  });

  render();
  window.addEventListener('resize', UI.debounce(() => UI.fitAll(grid), 160));
})();
