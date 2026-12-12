/* ==========================================================================
   CV Atelier — export page
   ========================================================================== */

(() => {
  let cv = CVStore.load();
  const frame = document.getElementById('exFrame');
  const sheetHost = document.getElementById('exSheet');
  const pageTag = document.getElementById('exPageTag');
  const nameInput = document.getElementById('exFilename');

  const slug = () =>
    ('CV-' + [cv.identity.firstName, cv.identity.lastName].filter(Boolean).join('-'))
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'CV';

  function paint() {
    CVRender.renderInto(sheetHost, cv, cv.settings.template);
    UI.fitSheet(frame);
    const sheet = sheetHost.querySelector('.cv-sheet');
    pageTag.textContent = sheet && sheet.offsetHeight > 1130 ? '≈ 2 pages' : '1 page';
    document.getElementById('exTemplate').value = cv.settings.template;
    document.getElementById('exPhoto').checked = cv.settings.showPhoto !== false;
    document.getElementById('exSwatches').innerHTML = ACCENT_PRESETS.map(
      (p) =>
        '<button type="button" class="swatch' + (p.value.toLowerCase() === String(cv.settings.accent).toLowerCase() ? ' is-active' : '') +
        '" data-value="' + p.value + '" title="' + UI.esc(p.name) + '" style="background:' + p.value + '"></button>'
    ).join('');
    if (!nameInput.dataset.touched) nameInput.value = slug();
  }

  document.getElementById('exTemplate').innerHTML = TEMPLATES.map(
    (t) => '<option value="' + t.id + '">' + UI.esc(t.name) + ' — ' + UI.esc(t.tagline) + '</option>'
  ).join('');
  document.getElementById('exTemplate').addEventListener('change', (ev) => {
    cv.settings.template = ev.target.value;
    CVStore.save(cv);
    paint();
  });

  document.getElementById('exSwatches').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-value]');
    if (!btn) return;
    cv.settings.accent = btn.dataset.value;
    CVStore.save(cv);
    paint();
  });

  document.getElementById('exPhoto').addEventListener('change', (ev) => {
    cv.settings.showPhoto = ev.target.checked;
    CVStore.save(cv);
    paint();
  });

  nameInput.addEventListener('input', () => { nameInput.dataset.touched = '1'; });

  function printSheet() {
    const root = document.getElementById('print-root');
    root.innerHTML = CVRender.renderCV(cv, cv.settings.template);
    setTimeout(() => window.print(), 80);
  }
  document.getElementById('printBtn').addEventListener('click', printSheet);
  window.addEventListener('beforeprint', () => {
    const root = document.getElementById('print-root');
    if (!root.querySelector('.cv-sheet')) root.innerHTML = CVRender.renderCV(cv, cv.settings.template);
  });
  window.addEventListener('afterprint', () => {
    document.getElementById('print-root').innerHTML = '';
  });

  document.getElementById('dlHtml').addEventListener('click', async () => {
    try {
      const css = await fetch('css/cv-templates.css').then((r) => r.text());
      const markup = CVRender.renderCV(cv, cv.settings.template);
      const title = nameInput.value || slug();
      const doc =
        '<!DOCTYPE html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<title>' + UI.esc(title) + '</title>\n' +
        '<style>:root{--font-display:Georgia,"Times New Roman",serif;--font-ui:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;--font-serif:Georgia,"Times New Roman",serif}\n' +
        css + '</style>\n' +
        '<style>body{margin:0;background:#eee;display:flex;justify-content:center;padding:24px}@media print{body{background:#fff;padding:0}}</style>\n' +
        '</head>\n<body>\n' + markup + '\n</body>\n</html>';
      UI.download(title + '.html', doc, 'text/html;charset=utf-8');
      UI.toast('Version HTML téléchargée');
    } catch (err) {
      UI.toast('Téléchargement impossible ici', 'err');
    }
  });

  document.getElementById('dlJson').addEventListener('click', () => {
    UI.download((nameInput.value || slug()) + '.json', CVStore.exportJSON(cv), 'application/json');
    UI.toast('Copie des données téléchargée');
  });

  window.addEventListener('resize', UI.debounce(() => UI.fitSheet(frame), 150));
  paint();
})();
