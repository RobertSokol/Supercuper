const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';

const calendarIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.75" y="5.5" width="16.5" height="15" rx="2.25"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/></svg>';
const instagramIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.7" r="1"/></svg>';

const informationNavigation = '<div class="nav-dropdown"><button class="nav-trigger" type="button" data-menu-only aria-haspopup="true" aria-expanded="false">Information</button><div class="nav-submenu"><a href="/tavlingsbestammelser">Tävlingsbestämmelser</a></div></div>';
const aboutNavigation = '<div class="nav-dropdown"><a class="nav-trigger" href="/om-oss" aria-expanded="false">Om oss</a><div class="nav-submenu"><a href="/var-vardegrund">Vår värdegrund</a></div></div>';
const footerMarkup = (prefix = '') => `<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-contact"><h2>Kontakt</h2><a href="mailto:hej@supercuper.se">hej@supercuper.se</a><p>Solna<br />Sverige</p></div>
    <div class="footer-links"><h2>Länkar</h2><a href="${prefix}#top">Hem</a><a href="${prefix}#super-tv">Super-TV</a><a href="${prefix}#arrangemang">Cuper</a><a href="/fortur">Intresseanmälan</a><a href="/tavlingsbestammelser">Tävlingsbestämmelser</a><a href="/om-oss">Om oss</a><a href="/var-vardegrund">Vår värdegrund</a></div>
    <div class="footer-social"><h2>Följ Super Cuper</h2><a class="instagram-link" href="https://www.instagram.com/sup3rcuper/" target="_blank" rel="noopener noreferrer" aria-label="Följ Sup3rcuper på Instagram">${instagramIcon}<span>@sup3rcuper</span></a><a class="footer-policy" href="/integritet">Integritet</a><a class="footer-policy" href="/villkor">Villkor</a><p class="footer-copy">© ${new Date().getFullYear()} Super Cuper</p></div>
  </div>
</footer>`;
const priorityMarkup = () => `<section class="priority-invite" aria-labelledby="priority-title">
  <div class="priority-inner">
    <p class="priority-label">Intresseanmälan</p>
    <h2 id="priority-title">Få nästa inbjudan först.</h2>
    <p>Anmäl lagets generella intresse för Super Cuper. Då kan vi skicka nyheter och relevanta inbjudningar till kommande cuper och matchcamper.</p>
    <a href="/fortur">Anmäl lagets intresse ${arrow}</a>
  </div>
</section>`;

const faqMarkupFor = (questions, title = "Bra att veta") => `<section class="faq-section" aria-labelledby="faq-title">
  <div class="faq-inner">
    <div class="faq-heading"><h2 id="faq-title">${escapeCupContent(title)}</h2></div>
    <div class="faq-list">${questions.map(({ question, answer }) => `<details class="faq-item"><summary><span class="faq-question">${question}</span><span class="faq-toggle" aria-hidden="true"></span></summary><div class="faq-answer">${answer}</div></details>`).join('')}</div>
  </div>
</section>`;

const detailHeader = `
  <a class="skip-link" href="#top">Hoppa till innehållet</a>
  <div class="topline">Kvalitet · utveckling · fotboll tillsammans</div>
  <header class="header detail-nav">
    <div class="mobile-tools mobile-tools-left">
      <button class="menu-button" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span><b class="sr-only">Öppna meny</b></button>
    </div>
    <a class="brand" href="/" aria-label="Supercuper startsida"><img src="/logos/supercuper-main.jpg" alt="Super Cuper – Fotboll tillsammans" /></a>
    <div id="menu" class="mobile-menu" aria-label="Huvudmeny">
      <nav class="nav" aria-label="Huvudmeny"><a href="/">Hem</a><a href="/#super-tv">Super-TV</a><a href="/#arrangemang">Cuper</a><a class="mobile-interest-link" href="/fortur">Intresseanmälan</a>${informationNavigation}${aboutNavigation}</nav>
    </div>
    <div class="mobile-tools mobile-tools-right"><a class="calendar-link" href="/#arrangemang" aria-label="Se kommande cuper">${calendarIcon}</a></div>
  </header>`;


export const escapeCupContent = (value = '') => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const safeCupUrl = (value) => {
  if (!value || /^[\s/]*\/\//.test(value)) return "";
  try {
    const url = new URL(String(value || ""), 'https://renderer.invalid');
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? (value.startsWith('/') && !value.startsWith('//') ? value : url.href) : '';
  } catch {
    return '';
  }
};

const lodgingSectionMarkup = (config) => {
  const items = (config?.items || []).filter((item) => item.published).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  if (!config?.enabled || !items.length) return '';
  return `<section class="super-five-lodging" aria-labelledby="super-five-lodging-title">
    <div class="super-five-lodging-inner">
      <header class="super-five-lodging-heading"><div><p class="section-label">${escapeCupContent(config.eyebrow || "Super Five · Upplands Väsby")}</p><h2 id="super-five-lodging-title">${escapeCupContent(config.title)}</h2></div><div>${config.descriptionHtml ?? `<p>${escapeCupContent(config.description)}</p>`}</div></header>
      <div class="super-five-lodging-grid">${items.map((item) => {
        const imageUrl = safeCupUrl(item.image);
        const bookingUrl = safeCupUrl(item.bookingUrl);
        return `<article class="super-five-lodging-card">
          ${imageUrl ? `<img class="super-five-lodging-image" src="${escapeCupContent(imageUrl)}" alt="${escapeCupContent(item.imageAlt || `Illustrationsbild för ${item.name}`)}" loading="lazy" />` : ''}
          <div class="super-five-lodging-details"><h3>${escapeCupContent(item.name)}</h3>${item.descriptionHtml ?? (item.description ? `<p>${escapeCupContent(item.description)}</p>` : '')}${item.distance ? `<p class="super-five-lodging-meta">${escapeCupContent(item.distance)}</p>` : ''}${item.priceFrom ? `<p class="super-five-lodging-meta">${escapeCupContent(item.priceFrom)}</p>` : ''}${item.bookingCode ? `<p>Bokningskod: ${escapeCupContent(item.bookingCode)}</p>` : ''}${bookingUrl ? `<a class="super-five-lodging-link" href="${escapeCupContent(bookingUrl)}" target="_blank" rel="noopener noreferrer">${escapeCupContent(item.buttonText || "Boka boende")}</a>` : item.omitEmptyBooking ? '' : '<button class="super-five-lodging-link" type="button" disabled>Bokningsalternativ kommer</button>'}</div>
        </article>`;
      }).join('')}</div>
    </div>
  </section>`;
};

const gallerySectionMarkup = (config) => {
  const images = (config?.images || []).filter((image) => image.src).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  if (!config?.enabled || !images.length) return '';
  const renderedImages = images.map((image) => {
    const src = safeCupUrl(image.src);
    if (!src) return '';
    const imageStyles = [
      image.position ? `--gallery-position:${escapeCupContent(image.position)}` : '',
      image.mobilePosition ? `--gallery-position-mobile:${escapeCupContent(image.mobilePosition)}` : '',
    ].filter(Boolean).join(';');
    return `<img src="${escapeCupContent(src)}" alt="${escapeCupContent(image.alt || '')}"${imageStyles ? ` style="${imageStyles}"` : ''} loading="lazy" />`;
  }).join('');
  return `<section class="super-five-gallery" aria-label="Bilder från Super Cuper"><div class="super-five-gallery-desktop">${renderedImages}</div><div class="super-five-gallery-mobile" aria-label="Bildkarusell"><div class="super-five-gallery-track"><div class="super-five-gallery-set">${renderedImages}</div><div class="super-five-gallery-set" aria-hidden="true">${renderedImages}</div></div></div></section>`;
};

export function renderCupPage({cup, content, photos = [], registrationMarkup, supplement, fallbackFaq = [], localized = {}, showPriority = true}) {
  const heroPhoto = safeCupUrl(content.heroPhoto || cup.logo || cup.image);
  const infoRows = [
    { label: localized.where || 'Var', value: cup.place, href: content.venueUrl },
    { label: localized.when || 'När', value: cup.date },
    { label: localized.ages || 'Åldrar', value: cup.ages },
    { label: localized.format || 'Spelform', value: cup.format },
    ...(content.infoRows || []),
  ];
  const descriptionHtml = content.introHtml || cup.descriptionHtml || `<p class="generic-lead">${escapeCupContent(cup.summary || '')}</p>`;
  const photosMarkup = photos.length ? `<div class="cup-intro-visual-column"><div class="cup-intro-photo-grid" role="group" aria-label="Bilder från ${escapeCupContent(cup.title)}">${photos.map((photo, index) => {
    const src = safeCupUrl(photo.src);
    if (!src) return '';
    const position = photo.position ? `--photo-position:${escapeCupContent(photo.position)}` : '';
    const mobilePosition = photo.mobilePosition ? `--photo-position-mobile:${escapeCupContent(photo.mobilePosition)}` : '';
    const style = [position, mobilePosition].filter(Boolean).join(';');
    return `<figure class="cup-intro-photo${index === 0 ? ' cup-intro-photo-main' : ''}"${style ? ` style="${style}"` : ''}><img src="${escapeCupContent(src)}" alt="${escapeCupContent(photo.alt || '')}" loading="lazy" /></figure>`;
  }) .join('')}</div></div>` : '';
  const detailsMarkup = `<section class="cup-intro-details" aria-label="Turneringsformat och matchgaranti"><div class="cup-intro-details-grid">${photosMarkup}<div class="cup-intro-tournament"><p class="section-label light">${localized.tournament || "Turneringsformat"}</p>${content.formatHtml || '<p>Turneringsformat publiceras när planeringen är fastställd.</p>'}</div></div></section>`;
  const phasesMarkup = `<div class="super-five-phases">${(content.phases || []).map((phase) => `<article><span>${phase.label}</span><h3>${phase.title}</h3>${phase.descriptionHtml ?? `<p>${phase.description}</p>`}</article>`).join('')}</div>`;
  const guaranteeMarkup = `<section class="super-five-format"><div class="wrap"><section class="super-five-format-guarantee" aria-labelledby="cup-guarantee-title"><h2 id="cup-guarantee-title">${localized.guarantee || "Matchgaranti &amp; speltid"}</h2>${content.guaranteeHtml || '<p>Matchgaranti och speltid publiceras när planeringen är fastställd.</p>'}${content.awardsHtml || '<p>Priser och utmärkelser meddelas när cupens upplägg är fastställt.</p>'}</section>${phasesMarkup}</div></section>`;
  const faqQuestionsForCup = content.faq || fallbackFaq;

  return `${detailHeader}
    <main id="top" class="cup-page generic-cup super-five-page">
      <section class="generic-hero super-five-hero cup-photo-hero"${heroPhoto ? ` style="--cup-photo:url('${escapeCupContent(heroPhoto.replace(/['\\]/g, character => encodeURIComponent(character) === character ? '%27' : encodeURIComponent(character)))}');--photo-position:${escapeCupContent(content.heroPosition || '50% 50%')};--photo-mobile-position:${escapeCupContent(content.heroMobilePosition || content.heroPosition || '50% 50%')}"` : ''}>
        <div><p>${escapeCupContent(cup.date)} · ${escapeCupContent(cup.place)}</p><h1>${content.heroTitleHtml || escapeCupContent(cup.title)}</h1>${content.heroSubtitle ? `<p>${escapeCupContent(content.heroSubtitle)}</p>` : ""}${registrationMarkup || ''}</div>
        <small>${escapeCupContent(content.heroCredit || '')}</small>
      </section>
      <section class="cup-intro wrap super-five-intro">
        <div class="cup-intro-copy">
          <h2>${content.introHeadingHtml || `Välkomna till<br />${escapeCupContent(cup.title)}.`}</h2>
          ${descriptionHtml}
        </div>
        <aside class="cup-facts">
          <h2>${localized.info || "Information"}</h2>
          ${safeCupUrl(content.heroLogo) ? `<div class="detail-logos"><img src="${escapeCupContent(safeCupUrl(content.heroLogo))}" alt="${escapeCupContent(content.heroLogoAlt || "")}"></div>` : ""}
          <dl>${infoRows.map((row) => {
    const value = escapeCupContent(row.value);
    const href = row.href && safeCupUrl(row.href);
    return `<div><dt>${escapeCupContent(row.label)}</dt><dd>${href ? `<a href="${escapeCupContent(href)}">${value}</a>` : value}</dd></div>`;
  }).join('')}</dl>
          <small>${escapeCupContent(content.infoNote || '')}</small>
        </aside>
        ${detailsMarkup}
      </section>
      ${guaranteeMarkup}
      ${content.extraMarkup?.(cup) || ''}
      ${lodgingSectionMarkup(supplement?.lodging)}${gallerySectionMarkup(supplement?.gallery)}
    </main>
    ${faqQuestionsForCup.length ? faqMarkupFor(faqQuestionsForCup,localized.faq) : ""}${showPriority ? priorityMarkup() : ""}${footerMarkup()}`;
}

export { detailHeader, faqMarkupFor, footerMarkup, priorityMarkup };

// The shared entry point for SCM and delivered editorial data.
export const rendererVersion = 1;

function rich(value, lang) {
  const runs = (items) => items.map((item) => {
    let result = escapeCupContent(item.text);
    if (item.marks?.includes('strong')) result = `<strong>${result}</strong>`;
    if (item.marks?.includes('emphasis')) result = `<em>${result}</em>`;
    const href = safeCupUrl(item.href);
    return href ? `<a href="${escapeCupContent(href)}">${result}</a>` : result;
  }).join('');
  return (value?.[lang]?.blocks || value?.sv?.blocks || []).map((block) => {
    switch (block.type) {
      case 'paragraph': return `<p>${runs(block.runs)}</p>`;
      case 'heading': {
        const tag = block.level === 3 ? 'h3' : 'h2';
        return `<${tag}>${runs(block.runs)}</${tag}>`;
      }
      case 'quote': return `<blockquote>${runs(block.runs)}</blockquote>`;
      case 'bulletList':
      case 'orderedList': {
        const tag = block.type === 'bulletList' ? 'ul' : 'ol';
        return `<${tag}>${block.items.map((item) => `<li>${runs(item)}</li>`).join('')}</${tag}>`;
      }
      case 'separator': return '<hr>';
      default: throw Error('Unsupported editorial block');
    }
  }).join('');
}

function historicalMarkup(history, local, lang) {
  if (!history) return '';
  const label = value => escapeCupContent(local(value));
  const schedule = history.sections.map(section => `<article class="age-column">
    <header class="age-heading"><h3>${label(section.heading)}</h3></header>
    <div class="groups">${section.groups.map(group => `<article><h3>${label(group.title)}</h3><ol>${group.teams.map(team => `<li>${escapeCupContent(team)}</li>`).join('')}</ol></article>`).join('')}</div>
    <div class="schedule-grid">${section.schedule.map(table => `<div class="schedule-card"><h4>${label(table.title)}</h4><table>
      <thead><tr><th>${lang === 'en' ? 'Time' : 'Tid'}</th><th>Match</th></tr></thead>
      <tbody>${table.rows.map(row => `<tr><td>${escapeCupContent(row.time)}</td><td><span>${escapeCupContent(row.home)}</span><i>–</i><span>${escapeCupContent(row.away)}</span></td></tr>`).join('')}</tbody>
    </table></div>`).join('')}</div>
    ${section.info.map(item => `<p>${label(item)}</p>`).join('')}
  </article>`).join('');
  const clubs = history.clubs.map(club => {
    const source = safeCupUrl(club.logo?.url);
    return `<div class="club-logo-card">${source ? `<img src="${escapeCupContent(source)}" alt="${label(club.logo.alt)}" loading="lazy" />` : ''}<span>${escapeCupContent(club.name)}</span></div>`;
  }).join('');
  return `<section class="schedule-section"><div class="wrap"><div class="schedule-heading"><h2>${label(history.heading)}</h2>
    <div>${history.info.map(item=>`<span>${label(item)}</span>`).join('')}</div></div><div class="age-schedules">${schedule}</div></div></section>
    ${clubs ? `<section class="club-showcase"><div class="club-showcase-heading"><p>${label(history.clubHeading)}</p><span>${label(history.clubCaption)}</span></div><div class="club-logo-set">${clubs}</div></section>` : ''}`;
}

export function renderEditorialCup(artifact, { language = 'sv', preview = false } = {}) {
  if (artifact.schemaVersion !== 1) throw Error('Unsupported editorial version');
  const lang = language === 'en' ? 'en' : 'sv';
  const local = (value) => value?.[lang] || value?.sv || '';
  const point = (value) => value && [value.x, value.y].every((n) => Number.isFinite(n) && n >= 0 && n <= 1)
    ? `${value.x * 100}% ${value.y * 100}%` : undefined;
  const photo = (image) => ({ src: image.url, alt: local(image.alt), position: point(image.focus), mobilePosition: point(image.mobileFocus) });
  const c = artifact.content;
  const facts = c.competitionFacts;
  const source = c.sourceFacts;
  const date = facts.date;
  const dateFormatter = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'sv-SE', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
  const dateLabel = date.precision === 'date'
    ? [...new Set([date.startsOn, date.endsOn])].map(day => dateFormatter.format(new Date(day + 'T00:00:00Z'))).join(' – ')
    : date.precision === 'month'
      ? new Intl.DateTimeFormat(lang, {month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(date.year, date.month - 1)))
      : date.precision === 'year' ? String(date.year) : lang === 'en' ? 'Date to be announced' : 'Datum meddelas';
  const precisionLabels = lang === 'en' ? {planned:'Planned: ',provisional:'Provisional: '}
    : {planned:'Planerat: ',provisional:'Preliminärt: '};
  const timing = date.precision === 'unknown' ? dateLabel
    : (precisionLabels[date.informationStatus] || '') + dateLabel;
  const open = artifact.visibility === 'published' && c.registration.status === 'open';
  const internal = ['registration', 'interest'].includes(c.registration.mode);
  const action = open && (internal
    ? `/fortur/?cup=${encodeURIComponent(artifact.slug)}&form=${c.registration.mode}`
    : c.registration.mode === 'external' && safeCupUrl(c.registration.action?.href));
  const registrationLabels = lang === 'en'
    ? {closed:'Registration closed',comingSoon:'Registration opens later',soldOut:'Fully booked'}
    : {closed:'Anmälan stängd',comingSoon:'Anmälan öppnar senare',soldOut:'Fullbokat'};
  const label = action && internal ? c.registration.mode === 'interest'
      ? lang === 'en' ? 'Express interest' : 'Anmäl intresse'
      : lang === 'en' ? 'Register a team' : 'Anmäl ett lag'
    : action ? local(c.registration.action.label)
      : registrationLabels[artifact.visibility === 'archived' ? 'closed' : c.registration.status] ?? registrationLabels.closed;
  const registrationMarkup = action && !preview
    ? `<a class="cup-interest" href="${escapeCupContent(action)}">${escapeCupContent(label)} ${arrow}</a>`
    : `<span class="cup-interest" aria-disabled="true">${escapeCupContent(label)}</span>`;
  const unknown = lang === 'en'
    ? {place:'Venue to be announced',ages:'Age groups to be announced',format:'Format to be announced'}
    : {place:'Plats meddelas',ages:'Åldersklass meddelas',format:'Spelform meddelas'};
  const cup = {
    slug: artifact.slug, title: local(c.hero.title), date: timing,
    place: local(facts.venue?.publicName) || local(source?.venue) || unknown.place,
    ages: facts.classes.map(entry => local(entry.publicLabel)).join(' · ') || local(source?.ages) || unknown.ages,
    format: [...new Set(facts.classes.map(entry => `${entry.playersPerSide}v${entry.playersPerSide}`))].join(' · ') || local(source?.format) || unknown.format,
  };
  const levels = [...new Set(facts.classes.map(entry => entry.level).filter(Boolean))];
  const information = [
    ...(source?.details ?? []).filter(row =>
      !(row.label.sv === 'Nivå' && levels.length) &&
      !(row.label.sv === 'Antal lag' && facts.teamCount?.value) &&
      !(['Matcher','Matchgaranti'].includes(row.label.sv) && facts.classes.length)
    ).map(row => ({label:local(row.label), value:local(row.value)})),
    ...(levels.length ? [{label:lang === 'en' ? 'Level' : 'Nivå', value:levels.join(' · ')}] : []),
    ...(facts.teamCount?.value ? [{label:lang === 'en' ? 'Number of teams' : 'Antal lag', value:String(facts.teamCount.value)}] : []),
  ];
  const localized = lang === 'en'
    ? { where:'Venue', when:'Date', ages:'Age groups', format:'Format', info:'Information', tournament:'Tournament format', guarantee:'Match guarantee and playing time', faq:'Good to know' }
    : undefined;
  return renderCupPage({
    cup, localized, registrationMarkup, showPriority: !preview,
    photos: c.introduction.images.map(photo),
    content: {
      heroPhoto: c.hero.image?.url, heroPosition: point(c.hero.image?.focus), heroMobilePosition: point(c.hero.image?.mobileFocus),
      heroCredit: local(c.hero.image?.credit), heroAlt: local(c.hero.image?.alt),
      heroLogo: c.hero.logo?.url, heroLogoAlt: local(c.hero.logo?.alt),
      heroSubtitle: local(c.hero.subtitle),
      introHeadingHtml: escapeCupContent(local(c.introduction.heading)), introHtml: rich(c.introduction.body,lang),
      extraMarkup: c.history ? () => historicalMarkup(c.history, local, lang) : undefined,
      infoRows: information, venueUrl: facts.venue?.mapUrl, formatHtml: rich(c.format.description,lang),
      guaranteeHtml: facts.classes.map((entry) => `<p><strong>${escapeCupContent(local(entry.publicLabel))}</strong> · ${entry.periods} × ${entry.periodSeconds / 60} min${entry.minimumMatches ? ` · ${entry.minimumMatches} ${lang === 'en' ? 'matches' : 'matcher'}` : ''}</p>`).join('') + rich(c.format.guarantee,lang),
      awardsHtml: rich(c.format.awards,lang),
      phases: c.format.phases.map((phase) => ({label:escapeCupContent(local(phase.label)),title:escapeCupContent(local(phase.title)),descriptionHtml:rich(phase.description,lang)})),
      faq: c.faq.enabled ? c.faq.items.filter((item) => item.enabled).sort((a,b) => a.sortOrder-b.sortOrder)
        .map((item) => ({question:escapeCupContent(local(item.question)),answer:rich(item.answer,lang)})) : [],
    },
    supplement: {
      gallery: { enabled:c.gallery.enabled, images:c.gallery.images.map(photo) },
      lodging: {
        enabled:c.lodging.enabled, title:local(c.lodging.heading) || (lang === 'en' ? 'Accommodation' : 'Boende'),
        descriptionHtml:rich(c.lodging.description,lang), eyebrow:cup.title,
        items:c.lodging.offers.map((offer) => ({
          published:offer.published,sortOrder:offer.sortOrder,name:local(offer.name),descriptionHtml:rich(offer.description,lang),
          distance:local(offer.distance),priceFrom:local(offer.price),bookingCode:offer.discountCode,
          bookingUrl:preview ? undefined : offer.bookingUrl, buttonText:local(offer.buttonText),
          image:offer.image?.url, imageAlt:local(offer.image?.alt), omitEmptyBooking:true,
        })),
      },
    },
  });
}
