/* ==========================================================================
   CV Atelier — landing page
   ========================================================================== */

(() => {
  const cv = CVStore.load();

  /* hero: two real sheets, slightly rotated */
  const a = document.querySelector('#heroSheetA .sheet-scale');
  const b = document.querySelector('#heroSheetB .sheet-scale');
  if (a) a.innerHTML = CVRender.renderCV(cv, cv.settings.template === 'classic' ? 'sidebar' : cv.settings.template);
  if (b) b.innerHTML = CVRender.renderCV(cv, 'classic');

  /* template strip: four renders, the ones that look most different */
  const strip = document.getElementById('homeTplStrip');
  if (strip) {
    const picks = ['sidebar', 'twocol', 'creative', 'compact'].filter((id) => TEMPLATES.some((t) => t.id === id));
    strip.innerHTML = picks
      .map((id) => {
        const t = TEMPLATES.find((x) => x.id === id);
        return (
          '<article class="tpl-card">' +
          '<div class="tpl-thumb"><div class="sheet-frame" style="width:100%"><div class="sheet-scale">' + CVRender.renderCV(cv, id) + '</div></div></div>' +
          '<div class="tpl-meta">' +
          '<h3>' + UI.esc(t.name) + '</h3>' +
          '<p>' + UI.esc(t.tagline) + '</p>' +
          '<div class="tpl-actions"><a class="btn btn-ghost btn-sm" href="templates.html">Voir</a></div>' +
          '</div></article>'
        );
      })
      .join('');
  }

  /* letter preview */
  const letterHost = document.querySelector('#homeLetter .sheet-scale');
  if (letterHost) {
    const data = LetterGenPreview();
    letterHost.innerHTML = data;
  }

  function LetterGenPreview() {
    // a small, believable letter built from the same generator used on the letter page
    const sample = {
      lang: 'fr',
      sender: {
        name: CVStore.fullName(cv),
        lines: [cv.contact.address, [cv.contact.city, cv.contact.country].filter(Boolean).join(', '), cv.contact.phone, cv.contact.email].filter(Boolean)
      },
      meta: [cv.contact.city, '12 décembre 2026'],
      recipient: ['Marjane Holding', 'Casablanca'],
      subject: 'Objet : candidature au poste de ' + (cv.identity.headline || 'chargé de relation client'),
      greeting: 'Madame, Monsieur,',
      paragraphs: [
        'Je vous adresse ma candidature au poste de ' + (cv.identity.headline || 'chargé de relation client') + ' au sein de Marjane Holding. ' +
          'Chargé de relation client depuis cinq ans, en poste aujourd\'hui chez Atlas Distribution, je cherche à mettre cette expérience au service d\'une équipe qui attend un service client sérieux.',
        'Concrètement, je gère un portefeuille de 320 clients professionnels, du devis à la relance. J\'ai ramené le délai de réponse aux réclamations de 5 à 2 jours en mettant en place un tableau de suivi simple, utilisé par toute l\'équipe.',
        'Les missions que vous décrivez — suivi client, reporting, CRM — font partie de mon quotidien : je travaille avec HubSpot, Excel et un peu de rédaction. Je m\'exprime en arabe, français et anglais, à l\'écrit comme à l\'oral.',
        'Je serais heureux de vous exposer cela de vive voix. Je me tiens à votre disposition pour un entretien, à la date qui vous conviendra.'
      ],
      closing: 'Je vous prie d\'agréer, Madame, Monsieur, l\'expression de ma considération distinguée.',
      signature: CVStore.fullName(cv)
    };
    const html = LetterGen.renderSheet(sample, cv);
    return html;
  }

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* fit anything rendered above (sheet-frame sizing) */
  UI.fitAll();
  window.addEventListener('resize', UI.debounce(() => UI.fitAll(), 160));
})();
