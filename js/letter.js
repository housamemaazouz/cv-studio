/* ==========================================================================
   CV Atelier — cover letter generator (FR / EN)
   Builds a structured letter from the CV plus the job details, then renders
   it as an A4 sheet that can be edited and printed.
   ========================================================================== */

const LetterGen = (() => {
  const e = UI.esc;
  const clean = (s) => String(s == null ? '' : s).trim();
  const lower = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  const noDot = (s) => clean(s).replace(/[.;\s]+$/, '');

  function listFr(items) {
    const a = items.filter(Boolean);
    if (a.length <= 1) return a[0] || '';
    return a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1];
  }

  function listEn(items) {
    const a = items.filter(Boolean);
    if (a.length <= 1) return a[0] || '';
    return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  }

  function topExperiences(cv, n) {
    return (cv.experience || []).filter((x) => clean(x.role) || clean(x.company)).slice(0, n || 2);
  }

  function bestBullets(exp, n) {
    const lines = UI.lines(exp && exp.description);
    const withNumbers = lines.filter((l) => /\d/.test(l));
    const rest = lines.filter((l) => !/\d/.test(l));
    return withNumbers.concat(rest).slice(0, n || 2);
  }

  function todayFr() {
    const d = new Date();
    return d.getDate() + ' ' + MONTHS_FR[d.getMonth()] + ' ' + d.getFullYear();
  }

  function todayEn() {
    const d = new Date();
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  function senderBlock(cv) {
    const c = cv.contact || {};
    return {
      name: [cv.identity.firstName, cv.identity.lastName].filter(Boolean).join(' ') || 'Votre nom',
      lines: [c.address, [c.city, c.country].filter(Boolean).join(', '), c.phone, c.email, c.linkedin].map(clean).filter(Boolean)
    };
  }

  function recipientBlock(o) {
    const lines = [];
    if (clean(o.recipient)) lines.push('À l\'attention de ' + clean(o.recipient));
    if (clean(o.company)) lines.push(clean(o.company));
    if (clean(o.city)) lines.push(clean(o.city));
    return lines;
  }

  /* ---------------- French ---------------- */

  function french(cv, o) {
    const exp = topExperiences(cv, 2);
    const main = exp[0];
    const role = clean(cv.identity.headline) || clean(main && main.role) || 'professionnel';
    const years = CVStore.yearsOfExperience(cv);
    const skills = (cv.skills || []).map((s) => clean(s.name)).filter(Boolean);
    const langs = (cv.languages || []).map((l) => clean(l.name)).filter(Boolean);
    const degree = clean((cv.education || [])[0] && cv.education[0].degree);
    const kws = (o.keywords || []).filter(Boolean);
    const formal = o.tone !== 'direct';

    const p = [];
    const company0 = clean(main && main.company);
    const since = main ? CVStore.fmtMonth(main.start) : '';

    // 1. why this job
    if (formal) {
      p.push(
        'Je vous adresse ma candidature au poste de ' + clean(o.job || 'ce poste') +
        (o.company ? ' au sein de ' + clean(o.company) : '') + '. ' +
        role.charAt(0).toUpperCase() + role.slice(1) +
        (years ? ' depuis ' + years + ' ans' : '') +
        (company0 ? ', en poste aujourd\'hui chez ' + company0 : '') +
        ', je cherche à mettre cette expérience au service d\'une équipe qui attend un service client sérieux.'
      );
    } else {
      p.push(
        'Le poste de ' + clean(o.job || 'ce poste') +
        (o.company ? ' chez ' + clean(o.company) : '') + ' m\'intéresse, et je crois pouvoir y être utile rapidement. ' +
        role.charAt(0).toUpperCase() + role.slice(1) + (years ? ' depuis ' + years + ' ans' : '') +
        (company0 ? ', je travaille aujourd\'hui chez ' + company0 : '') + '.'
      );
    }

    // 2. proof
    if (main) {
      const b = bestBullets(main, 2).map(noDot);
      let s = '';
      if (b.length) {
        s += 'Concrètement : ' + lower(b[0]) + (b[1] ? '. ' + b[1] : '') + '.';
      }
      const second = exp[1];
      if (second && clean(second.company)) {
        s += ' Avant cela, ' + (clean(second.role) ? lower(clean(second.role)) + ' chez ' : 'j\'ai travaillé chez ') + clean(second.company) +
          (since ? '' : '') + ', où j\'ai appris à tenir un dossier du début à la fin.';
      }
      if (s) p.push(s);
    } else {
      p.push(
        'Mon parcours' + (degree ? ' (' + degree + ')' : '') +
        ' m\'a donné le goût du travail bien fait et des dossiers suivis jusqu\'au bout. Je suis prêt à apprendre vite les outils et les procédures de ' +
        (o.company ? clean(o.company) : 'votre équipe') + '.'
      );
    }

    // 3. keywords + skills
    const k = [];
    if (kws.length) {
      k.push('Les missions que vous décrivez — ' + listFr(kws) + ' — font partie de mon quotidien');
    } else {
      k.push('Les missions que vous décrivez font partie de mon quotidien');
    }
    if (skills.length) k[0] += ' ; je maîtrise notamment ' + listFr(skills.slice(0, 4)) + '.';
    else k[0] += '.';
    if (langs.length > 1) {
      k.push('Je m\'exprime en ' + listFr(langs) + ', à l\'écrit comme à l\'oral.');
    }
    if (o.tone === 'cordial') {
      k.push('Ce qui me plaît dans votre entreprise, c\'est la façon dont vous parlez de vos clients ; j\'aimerais y contribuer.');
    }
    p.push(k.join(' '));

    // 4. close
    if (formal) {
      p.push('Je serais heureux de vous exposer cela de vive voix. Je me tiens à votre disposition pour un entretien, à la date qui vous conviendra.');
    } else {
      p.push('Je peux passer vous rencontrer quand vous voulez, y compris en fin de journée.');
    }

    return {
      lang: 'fr',
      sender: senderBlock(cv),
      meta: [clean(o.city || cv.contact.city), todayFr()],
      recipient: recipientBlock(o),
      subject: 'Objet : candidature au poste de ' + clean(o.job || '…') + (o.company ? ' — ' + clean(o.company) : ''),
      greeting: o.recipient ? 'Bonjour ' + clean(o.recipient) + ',' : 'Madame, Monsieur,',
      paragraphs: p,
      closing:
        o.tone === 'direct'
          ? 'Bien à vous,'
          : o.tone === 'cordial'
          ? 'Bien cordialement,'
          : 'Je vous prie d\'agréer, Madame, Monsieur, l\'expression de ma considération distinguée.',
      signature: senderBlock(cv).name
    };
  }

  /* ---------------- English ---------------- */

  function english(cv, o) {
    const exp = topExperiences(cv, 2);
    const main = exp[0];
    const role = clean(cv.identity.headline) || clean(main && main.role) || 'professional';
    const years = CVStore.yearsOfExperience(cv);
    const skills = (cv.skills || []).map((s) => clean(s.name)).filter(Boolean);
    const langs = (cv.languages || []).map((l) => clean(l.name)).filter(Boolean);
    const kws = (o.keywords || []).filter(Boolean);
    const formal = o.tone !== 'direct';
    const company0 = clean(main && main.company);
    const p = [];

    p.push(
      (formal ? 'I am writing to apply for the ' : 'I would like to apply for the ') + clean(o.job || 'advertised') + ' position' +
      (o.company ? ' at ' + clean(o.company) : '') + '. ' +
      'I have worked as a ' + lower(role) + (years ? ' for ' + years + ' years' : '') +
      (company0 ? ', currently at ' + company0 : '') +
      ', and I am looking for a team where service quality is measured, not just volume.'
    );

    if (main) {
      const b = bestBullets(main, 2).map(noDot);
      let s = '';
      if (b.length) s += 'At ' + (company0 || 'my current company') + ', ' + lower(b[0]) + (b[1] ? '. ' + b[1] : '') + '.';
      const second = exp[1];
      if (second && clean(second.company)) {
        s += ' Before that, I worked at ' + clean(second.company) + ', where I learned to own a case from first contact to resolution.';
      }
      p.push(s);
    } else {
      p.push('My background has taught me to see a file through to the end, and I learn new tools and procedures quickly.');
    }

    let k = kws.length
      ? 'The responsibilities you describe (' + listEn(kws) + ') are part of my day-to-day work'
      : 'The responsibilities you describe are part of my day-to-day work';
    k += skills.length ? ', and my toolkit includes ' + listEn(skills.slice(0, 4)) + '.' : '.';
    if (langs.length > 1) k += ' I work in ' + listEn(langs) + ', in writing and in conversation.';
    p.push(k);

    p.push(
      formal
        ? 'I would welcome the chance to discuss this with you, and I am available for an interview at your convenience.'
        : 'I can come in whenever suits you, including after working hours.'
    );

    return {
      lang: 'en',
      sender: senderBlock(cv),
      meta: [clean(o.city || cv.contact.city), todayEn()],
      recipient: recipientBlock(o),
      subject: 'Re: application for the ' + clean(o.job || '…') + ' position' + (o.company ? ' — ' + clean(o.company) : ''),
      greeting: o.recipient ? 'Dear ' + clean(o.recipient) + ',' : 'Dear Sir or Madam,',
      paragraphs: p,
      closing: o.tone === 'direct' ? 'Best regards,' : o.tone === 'cordial' ? 'Kind regards,' : 'Yours faithfully,',
      signature: senderBlock(cv).name
    };
  }

  /* ---------------- render ---------------- */

  function renderSheet(data, cv) {
    const accent = (cv.settings && cv.settings.accent) || '#b4623c';
    const fonts = cv.settings && cv.settings.fonts === 'sans' ? 'sans' : 'serif';
    const body = data.paragraphs.map((t) => '<p>' + e(t) + '</p>').join('');
    return (
      '<article class="letter-sheet" contenteditable="true" spellcheck="true" data-lang="' + data.lang + '"' +
      ' style="--letter-accent:' + e(accent) + ';font-family:' + (fonts === 'sans' ? 'var(--font-ui)' : 'var(--font-serif)') + '">' +
      '<header class="l-head">' +
      '<div>' +
      '<div class="l-name">' + e(data.sender.name) + '</div>' +
      '<div class="l-small">' + data.sender.lines.map((l) => e(l)).join('<br>') + '</div>' +
      '</div>' +
      '<div class="l-small" style="text-align:right">' +
      data.recipient.map((l) => e(l)).join('<br>') +
      '</div>' +
      '</header>' +
      '<div class="l-small" style="text-align:right;margin-bottom:6mm">' + data.meta.filter(Boolean).map((l) => e(l)).join(', ') + '</div>' +
      '<div class="l-object">' + e(data.subject) + '</div>' +
      '<p>' + e(data.greeting) + '</p>' +
      body +
      '<p style="margin-top:6mm">' + e(data.closing) + '</p>' +
      '<div class="l-sign">' + e(data.signature) + '</div>' +
      '</article>'
    );
  }

  function build(cv, opts) {
    const o = opts || {};
    if (o.lang === 'both') {
      return { fr: french(cv, o), en: english(cv, o) };
    }
    return o.lang === 'en' ? english(cv, o) : french(cv, o);
  }

  return { build, renderSheet, french, english };
})();
