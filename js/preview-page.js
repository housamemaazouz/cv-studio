/* ==========================================================================
   CV Atelier — preview page
   ========================================================================== */

(() => {
  let cv = CVStore.load();
  let zoom = 1;
  const frame = document.getElementById('stageFrame');
  const sheetHost = document.getElementById('stageSheet');
  const zoomValue = document.getElementById('zoomValue');
  const pageTag = document.getElementById('pageTag');

  // ?tpl=… lets the gallery open a template directly
  const params = new URLSearchParams(location.search);
  const tplParam = params.get('tpl');
  if (tplParam && TEMPLATES.some((t) => t.id === tplParam)) {
    cv.settings.template = tplParam;
    CVStore.save(cv);
  }

  function paint() {
    CVRender.renderInto(sheetHost, cv, cv.settings.template);
    applyZoom();
    const t = TEMPLATES.find((x) => x.id === cv.settings.template);
    document.getElementById('tplSelect').value = cv.settings.template;
    document.title = 'Aperçu — ' + (t ? t.name : 'CV') + ' — CV Atelier';
  }

  function applyZoom() {
    const sheet = sheetHost.querySelector('.cv-sheet');
    if (!sheet) return;
    const base = Math.min(1, frame.clientWidth / sheet.offsetWidth);
    const scale = base * zoom;
    sheetHost.style.transform = 'scale(' + scale + ')';
    frame.style.height = sheet.offsetHeight * scale + 'px';
    frame.style.overflow = zoom > 1.02 ? 'auto' : 'hidden';
    zoomValue.textContent = Math.round(zoom * 100) + ' %';
    pageTag.textContent = sheet.offsetHeight > 1130 ? '≈ 2 pages' : '1 page';
  }

  document.getElementById('tplSelect').innerHTML = TEMPLATES.map(
    (t) => '<option value="' + t.id + '">' + UI.esc(t.name) + '</option>'
  ).join('');
  document.getElementById('tplSelect').addEventListener('change', (ev) => {
    cv.settings.template = ev.target.value;
    CVStore.save(cv);
    paint();
  });

  document.getElementById('swatches').innerHTML = ACCENT_PRESETS.map(
    (p) =>
      '<button type="button" class="swatch" data-value="' + p.value + '" title="' + UI.esc(p.name) +
      '" style="background:' + p.value + '"' + (p.value.toLowerCase() === String(cv.settings.accent).toLowerCase() ? ' data-on="1"' : '') + '></button>'
  ).join('');
  document.getElementById('swatches').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-value]');
    if (!btn) return;
    cv.settings.accent = btn.dataset.value;
    CVStore.save(cv);
    paint();
  });

  document.getElementById('zoomIn').addEventListener('click', () => {
    zoom = Math.min(1.6, Math.round((zoom + 0.15) * 100) / 100);
    applyZoom();
  });
  document.getElementById('zoomOut').addEventListener('click', () => {
    zoom = Math.max(0.5, Math.round((zoom - 0.15) * 100) / 100);
    applyZoom();
  });

  document.getElementById('printBtn').addEventListener('click', () => {
    const root = document.getElementById('print-root');
    root.innerHTML = '';
    root.innerHTML = CVRender.renderCV(cv, cv.settings.template);
    setTimeout(() => window.print(), 80);
  });

  window.addEventListener('resize', UI.debounce(applyZoom, 140));
  window.addEventListener('beforeprint', () => {
    const root = document.getElementById('print-root');
    if (!root.querySelector('.cv-sheet')) root.innerHTML = CVRender.renderCV(cv, cv.settings.template);
  });
  window.addEventListener('afterprint', () => {
    const root = document.getElementById('print-root');
    root.innerHTML = '';
  });

  paint();
})();
