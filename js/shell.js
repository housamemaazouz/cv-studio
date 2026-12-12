/* ==========================================================================
   CV Atelier — shell: sidebar, mobile topbar, icons
   ========================================================================== */

const Shell = (() => {
  const ICONS = {
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    print: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/>',
    download: '<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>',
    copy: '<path d="M9 9h11v11H9zM4 15V4h11"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    layout: '<path d="M3 5h18v14H3zM9 5v14"/>',
    palette: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="9" r="1.4"/><circle cx="15" cy="9" r="1.4"/><circle cx="9" cy="15" r="1.4"/>',
    file: '<path d="M14 3H7v18h10V8z"/><path d="M14 3v5h3"/>',
    mail: '<path d="M3 6h18v12H3z"/><path d="M3 7l9 6 9-6"/>',
    eye: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
    spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
    book: '<path d="M4 4h7v16H4zM13 4h7v16h-7z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h7V3M8 21v-7h8v7"/>'
  };

  function icon(name, size) {
    const p = ICONS[name] || '';
    return (
      '<svg width="' + (size || 16) + '" height="' + (size || 16) + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'
    );
  }

  const NAV = [
    { id: 'home', href: 'index.html', label: 'Accueil' },
    { id: 'builder', href: 'builder.html', label: 'Éditeur' },
    { id: 'templates', href: 'templates.html', label: 'Modèles' },
    { id: 'preview', href: 'preview.html', label: 'Aperçu' },
    { id: 'letter', href: 'cover-letter.html', label: 'Lettre de motivation' },
    { id: 'export', href: 'export.html', label: 'Exporter en PDF' },
    { id: 'guide', href: 'guide.html', label: 'Guide' }
  ];

  function mount() {
    const shell = document.querySelector('.app-shell');
    if (!shell) return;
    const page = document.body.dataset.page || 'home';
    const current = NAV.find((n) => n.id === page);

    const navHTML = NAV.map(
      (n, i) =>
        '<a href="' + n.href + '" data-nav="' + n.id + '"' + (n.id === page ? ' class="is-active"' : '') + '>' +
        '<span class="nav-num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span>' + n.label + '</span></a>'
    ).join('');

    const sidebar = document.createElement('aside');
    sidebar.className = 'app-sidebar offcanvas-lg offcanvas-start';
    sidebar.id = 'appSidebar';
    sidebar.tabIndex = -1;
    sidebar.setAttribute('aria-label', 'Navigation principale');
    sidebar.innerHTML =
      '<div class="offcanvas-header d-lg-none" style="padding:16px 18px 6px">' +
      '<span class="brand-name" style="font-size:1.1rem">CV Atelier</span>' +
      '<button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas" data-bs-target="#appSidebar" aria-label="Fermer"></button>' +
      '</div>' +
      '<div class="offcanvas-body">' +
      '<a class="sidebar-brand d-none d-lg-flex" href="index.html" aria-label="CV Atelier, accueil">' +
      '<span class="brand-mark">CA</span>' +
      '<span><span class="brand-name">CV Atelier</span><span class="brand-sub d-block">CV &amp; lettres</span></span>' +
      '</a>' +
      '<nav class="sidebar-nav">' + navHTML + '</nav>' +
      '<div class="sidebar-foot">' +
      '<div class="sidebar-card">' +
      '<div class="label">Votre CV</div>' +
      '<div class="value" data-progress-value>0%</div>' +
      '<div class="bar"><span data-progress-bar style="width:0%"></span></div>' +
      '<div class="tiny mt-2" style="color:#9d948a" data-progress-name>—</div>' +
      '</div>' +
      '<div class="sidebar-links">' +
      '<a href="about.html">À propos</a><a href="guide.html">Aide</a>' +
      '<a href="https://housamemaazouz.github.io/jobtrack/app.html" target="_blank" rel="noopener">Relance — mes candidatures</a>' +
      '</div>' +
      '</div>' +
      '</div>';

    shell.insertBefore(sidebar, shell.firstChild);

    const main = shell.querySelector('.app-main');
    if (main) {
      const topbar = document.createElement('div');
      topbar.className = 'topbar d-lg-none';
      topbar.innerHTML =
        '<button class="btn btn-ghost btn-icon" type="button" data-bs-toggle="offcanvas" data-bs-target="#appSidebar" aria-controls="appSidebar" aria-label="Ouvrir le menu">' +
        icon('menu', 18) + '</button>' +
        '<div class="lh-1"><div class="brand-name" style="font-size:1rem">' + (current ? current.label : 'CV Atelier') + '</div>' +
        '<div class="brand-sub">CV Atelier</div></div>' +
        '<a href="builder.html" class="btn btn-ink btn-sm ms-auto">Éditer</a>';
      main.insertBefore(topbar, main.firstChild);
    }

    if (!document.querySelector('.toast-stack')) {
      const stack = document.createElement('div');
      stack.className = 'toast-stack';
      document.body.appendChild(stack);
    }
    document.querySelectorAll('.sidebar-nav a').forEach((a) => {
      if (a.dataset.nav === page) a.classList.add('is-active');
    });
  }

  return { mount, icon, NAV };
})();

document.addEventListener('DOMContentLoaded', () => {
  Shell.mount();
  UI.activeNav();
  UI.sidebarProgress();
  UI.fitAll();
  UI.revealOnScroll();
});
