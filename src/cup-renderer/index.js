import { isCupRegistrationOpen } from '../cupDates.js';

const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';

const calendarIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.75" y="5.5" width="16.5" height="15" rx="2.25"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/></svg>';
const instagramIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.7" r="1"/></svg>';

const informationNavigation = '<div class="nav-dropdown"><button class="nav-trigger" type="button" data-menu-only aria-haspopup="true" aria-expanded="false">Information</button><div class="nav-submenu"><a href="/tavlingsbestammelser">Tävlingsbestämmelser</a></div></div>';
const aboutNavigation = '<div class="nav-dropdown"><a class="nav-trigger" href="/om-oss" aria-expanded="false">Om oss</a><div class="nav-submenu"><a href="/var-vardegrund">Vår värdegrund</a></div></div>';
const footerMarkup = (prefix = '', contact) => `<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-contact"><h2>Kontakt</h2>${contact?.name ? `<p>${escapeCupContent(contact.name)}</p>` : ''}<a href="mailto:${escapeCupContent(contact?.email || 'hej@supercuper.se')}">${escapeCupContent(contact?.email || 'hej@supercuper.se')}</a>${contact?.phone ? `<a href="tel:${escapeCupContent(contact.phone)}">${escapeCupContent(contact.phone)}</a>` : ''}<p>Solna<br />Sverige</p></div>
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

const faqMarkupFor = (questions, title = "Bra att veta") => `<section id="faq" class="faq-section" aria-labelledby="faq-title">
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
  return `<section id="lodging" class="super-five-lodging" aria-labelledby="super-five-lodging-title">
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
  const columns = config.fitImages ? ` style="grid-template-columns:repeat(${Math.min(images.length, 4)},minmax(0,1fr))"` : '';
  return `<section id="images" class="super-five-gallery" aria-label="Bilder från Super Cuper"><div class="super-five-gallery-desktop"${columns}>${renderedImages}</div><div class="super-five-gallery-mobile" aria-label="Bildkarusell"><div class="super-five-gallery-track"><div class="super-five-gallery-set">${renderedImages}</div><div class="super-five-gallery-set" aria-hidden="true">${renderedImages}</div></div></div></section>`;
};

export function renderCupPage({cup, content, photos = [], registrationMarkup, supplement, fallbackFaq = [], localized = {}, showPriority = true, contact}) {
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
  const detailsMarkup = `<section id="format" class="cup-intro-details" aria-label="Turneringsformat och matchgaranti"><div class="cup-intro-details-grid">${photosMarkup}<div class="cup-intro-tournament"><p class="section-label light">${localized.tournament || "Turneringsformat"}</p>${content.formatHtml || '<p>Turneringsformat publiceras när planeringen är fastställd.</p>'}</div></div></section>`;
  const phasesMarkup = `<div class="super-five-phases">${(content.phases || []).map((phase) => `<article><span>${phase.label}</span><h3>${phase.title}</h3>${phase.descriptionHtml ?? `<p>${phase.description}</p>`}</article>`).join('')}</div>`;
  const guaranteeMarkup = `<section class="super-five-format"><div class="wrap"><section class="super-five-format-guarantee" aria-labelledby="cup-guarantee-title"><h2 id="cup-guarantee-title">${localized.guarantee || "Matchgaranti &amp; speltid"}</h2>${content.guaranteeHtml || '<p>Matchgaranti och speltid publiceras när planeringen är fastställd.</p>'}${content.awardsHtml || '<p>Priser och utmärkelser meddelas när cupens upplägg är fastställt.</p>'}</section>${phasesMarkup}</div></section>`;
  const faqQuestionsForCup = content.faq || fallbackFaq;

  return `${detailHeader}
    <main id="top" class="cup-page generic-cup super-five-page">
      <section class="generic-hero super-five-hero cup-photo-hero"${heroPhoto ? ` style="--cup-photo:url('${escapeCupContent(heroPhoto.replace(/['\\]/g, character => encodeURIComponent(character) === character ? '%27' : encodeURIComponent(character)))}');--photo-position:${escapeCupContent(content.heroPosition || '50% 50%')};--photo-mobile-position:${escapeCupContent(content.heroMobilePosition || content.heroPosition || '50% 50%')}"` : ''}>
        ${heroPhoto && content.heroAlt ? `<span class="sr-only">${escapeCupContent(content.heroAlt)}</span>` : ''}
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
    ${faqQuestionsForCup.length ? faqMarkupFor(faqQuestionsForCup,localized.faq) : ""}${showPriority ? priorityMarkup() : ""}${footerMarkup('', contact)}`;
}

export { detailHeader, faqMarkupFor, footerMarkup, priorityMarkup };

// The shared entry point for SCM and delivered editorial data.
export const rendererVersion = 2;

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
  const tableMarkup = table => `<div class="schedule-card"><h4>${label(table.title)}</h4><table>
      <thead><tr><th>${lang === 'en' ? 'Time' : 'Tid'}</th><th>Match</th></tr></thead>
      <tbody>${table.rows.map(row => `<tr><td>${escapeCupContent(row.time)}</td><td><span>${escapeCupContent(row.home)}</span><i>–</i><span>${escapeCupContent(row.away)}</span></td></tr>`).join('')}</tbody>
    </table></div>`;
  const schedule = history.sections.map(section => {
    const heading = local(section.heading);
    const parts = section.layout ? heading.split(' · ') : [];
    const scheduleBody = section.layout
      ? section.layout.map(item => {
        switch (item.type) {
          case 'phase': return `<h3 class="phase-title">${label(item.text)}</h3>`;
          case 'hint': return `<p class="swipe-hint">${label(item.text)}</p>`;
          case 'break':
          case 'end': return `<div class="schedule-${item.type}"><strong>${label(item.time)}</strong><span>${label(item.text)}</span></div>`;
          case 'schedule': return `<div class="schedule-grid">${item.tables.map(index => tableMarkup(section.schedule[index])).join('')}</div>`;
          default: throw Error('Unsupported historical layout');
        }
      }).join('')
      : `<div class="schedule-grid">${section.schedule.map(tableMarkup).join('')}</div>${section.info.map(item => `<p>${label(item)}</p>`).join('')}`;
    return `<article class="age-column">
    <header class="age-heading">${parts.length === 2 ? `<p>${escapeCupContent(parts[0])}</p>` : ''}<button class="age-expand" type="button" data-age-label="${escapeCupContent(parts.length === 2 ? parts[1] : heading)}" aria-label="${lang === 'en' ? 'Expand schedule' : 'Öppna förstorat spelschema'}"><strong>${escapeCupContent(parts.length === 2 ? parts[1] : heading)}</strong><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3H3v6M3 3l7 7M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7M15 21h6v-6M21 21l-7-7"/></svg></button>${section.layout && section.info[0] ? `<span>${label(section.info[0])}</span>` : ''}</header>
    <div class="groups">${section.groups.map(group => `<article><h3>${label(group.title)}</h3><ol>${group.teams.map(team => `<li>${escapeCupContent(team)}</li>`).join('')}</ol></article>`).join('')}</div>
    ${scheduleBody}
  </article>`;
  }).join('');
  const clubs = history.clubs.map(club => {
    const source = safeCupUrl(club.logo?.url);
    return `<div class="club-logo-card">${source ? `<img src="${escapeCupContent(source)}" alt="${label(club.logo.alt)}" loading="lazy" />` : ''}<span>${escapeCupContent(club.name)}</span></div>`;
  }).join('');
  return `<section class="schedule-section"><div class="wrap"><div class="schedule-heading"><h2>${label(history.heading)}</h2>
    <div>${history.info.map(item=>`<span>${label(item)}</span>`).join('')}</div></div><div class="age-schedules">${schedule}</div></div></section>
    <dialog class="schedule-modal" aria-label="${lang === 'en' ? 'Expanded schedule' : 'Förstorat spelschema'}"><button class="schedule-modal-close" type="button" aria-label="${lang === 'en' ? 'Close expanded schedule' : 'Stäng förstorat spelschema'}">×</button><div class="schedule-modal-content"></div></dialog>
    ${clubs ? `<section class="club-showcase"><div class="club-showcase-heading"><p>${label(history.clubHeading)}</p><span>${label(history.clubCaption)}</span></div><button class="marquee-toggle" type="button" aria-pressed="false">${lang === 'en' ? 'Pause logos' : 'Pausa loggor'}</button><div class="club-marquee" aria-label="${lang === 'en' ? 'Participating clubs' : 'Deltagande klubbar'}"><div class="club-marquee-track"><div class="club-logo-set" aria-hidden="true">${clubs}</div><div class="club-logo-set">${clubs}</div><div class="club-logo-set" aria-hidden="true">${clubs}</div></div></div></section>` : ''}`;
}

const cssColor = (value, fallback) =>
  /^#[0-9a-fA-F]{6}$/.test(String(value || '')) ? value : fallback;

function premiumHeroTitle(value) {
  const words = String(value || '').trim().split(/\s+/);
  const year = /^\d{4}$/.test(words.at(-1) || '') ? words.pop() : '';
  if (!words.length) return '';
  const accent = words.pop();
  const leading = words.join(' ');
  if (!leading) return `${escapeCupContent(accent)}${year ? `<small>${escapeCupContent(year)}</small>` : ''}`;
  return `${escapeCupContent(leading)} <strong>${escapeCupContent(accent)}</strong>${year ? `<small>${escapeCupContent(year)}</small>` : ''}`;
}

function premiumHeader(organization, local, lang, navigation) {
  const name = local(organization.name) || (lang === 'en' ? 'Tournament organizer' : 'Turneringsarrangör');
  const logoUrl = safeCupUrl(organization.logo?.url);
  const globalLinks = (organization.navigation || []).map(link =>
    `<a href="${escapeCupContent(safeCupUrl(link.href))}">${escapeCupContent(local(link.label))}</a>`
  ).filter(link => !link.includes('href=""')).join('');
  const cupLinks = navigation.map(link =>
    `<a href="#${link.id}">${escapeCupContent(link.label)}</a>`
  ).join('');
  return `<header class="e1-header"><div class="e1-header-inner">
    <a class="e1-brand" href="${escapeCupContent(safeCupUrl(organization.contact?.website) || '#top')}" aria-label="${escapeCupContent(name)}">
      ${logoUrl ? `<img src="${escapeCupContent(logoUrl)}" alt="${escapeCupContent(local(organization.logo?.alt))}" />` : `<span>${escapeCupContent(name)}</span>`}
    </a>
    <nav class="e1-main-nav" aria-label="${lang === 'en' ? 'Main navigation' : 'Huvudnavigation'}">${globalLinks}${cupLinks}</nav>
    <div class="e1-language"><button type="button" data-language="sv" class="${lang === 'sv' ? 'active' : ''}">SV</button><span>/</span><button type="button" data-language="en" class="${lang === 'en' ? 'active' : ''}">EN</button></div>
    <a class="e1-header-cta" href="#registration">${lang === 'en' ? 'Registration' : 'Anmälan'}</a>
    <details class="e1-mobile-menu"><summary aria-label="${lang === 'en' ? 'Open menu' : 'Öppna meny'}"><span></span><span></span><span></span></summary><nav aria-label="${lang === 'en' ? 'Main navigation' : 'Huvudnavigation'}">${globalLinks}${cupLinks}</nav></details>
  </div></header>`;
}

function premiumLodging(content, local, lang) {
  const offers = (content.offers || [])
    .filter(offer => offer.published)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  if (!content.enabled || !offers.length) return '';
  const title = local(content.heading) || (lang === 'en' ? 'Accommodation' : 'Boende');
  return `<section id="lodging" class="e1-lodging"><div class="e1-wrap">
    <p class="e1-kicker">${lang === 'en' ? 'Close to the tournament' : 'Nära turneringen'}</p>
    <h2>${escapeCupContent(title)}</h2>
    ${content.description ? `<div class="e1-lodging-intro">${rich(content.description, lang)}</div>` : ''}
    <div class="e1-hotels e1-hotels-${Math.min(offers.length, 4)}">${offers.map(offer => {
      const image = safeCupUrl(offer.image?.url);
      const booking = safeCupUrl(offer.bookingUrl);
      return `<article class="e1-hotel">
        <div class="e1-hotel-media${image ? '' : ' e1-hotel-no-image'}">${image ? `<img src="${escapeCupContent(image)}" alt="${escapeCupContent(local(offer.image?.alt))}" loading="lazy" />` : `<span>${lang === 'en' ? 'Accommodation details' : 'Boendeinformation'}</span>`}</div>
        <div class="e1-hotel-copy"><span>${offer.partner ? (lang === 'en' ? 'Partner accommodation' : 'Partnerboende') : (lang === 'en' ? 'Accommodation' : 'Boende')}</span><h3>${escapeCupContent(local(offer.name))}</h3>${rich(offer.description, lang)}
          <ul>${local(offer.distance) ? `<li>${escapeCupContent(local(offer.distance))}</li>` : ''}${local(offer.price) ? `<li>${escapeCupContent(local(offer.price))}</li>` : ''}</ul>
          ${offer.discountCode ? `<p>${lang === 'en' ? 'Booking code' : 'Bokningskod'}: ${escapeCupContent(offer.discountCode)}</p>` : ''}
          ${booking ? `<a href="${escapeCupContent(booking)}" target="_blank" rel="noopener noreferrer">${escapeCupContent(local(offer.buttonText) || (lang === 'en' ? 'Book accommodation' : 'Boka boende'))}</a>` : ''}
        </div>
      </article>`;
    }).join('')}</div>
  </div></section>`;
}

function premiumGallery(content, local, lang) {
  const images = (content.images || []).filter(image => safeCupUrl(image.url));
  if (!content.enabled || !images.length) return '';
  return `<section id="images" class="e1-gallery" aria-label="${lang === 'en' ? 'Tournament images' : 'Turneringsbilder'}">
    <div class="e1-gallery-grid e1-gallery-count-${Math.min(images.length, 4)}">${images.map((image, index) => {
      const focus = pointStyle(image.focus);
      const mobileFocus = pointStyle(image.mobileFocus);
      const style = [
        focus ? `--e1-image-position:${escapeCupContent(focus)}` : '',
        mobileFocus ? `--e1-image-mobile-position:${escapeCupContent(mobileFocus)}` : '',
      ].filter(Boolean).join(';');
      return `<figure${index ? ` class="e1-gallery-item-${index % 2 ? 'low' : 'high'}"` : ''}${style ? ` style="${style}"` : ''}><img src="${escapeCupContent(safeCupUrl(image.url))}" alt="${escapeCupContent(local(image.alt))}" loading="lazy" /></figure>`;
    }).join('')}</div>
  </section>`;
}

function pointStyle(value) {
  return value && Number.isFinite(value.x) && Number.isFinite(value.y) &&
    value.x >= 0 && value.x <= 1 && value.y >= 0 && value.y <= 1
    ? `${value.x * 100}% ${value.y * 100}%` : undefined;
}

function premiumFooter(organization, local, lang, navigation, contactOverride) {
  const name = local(organization.name) || (lang === 'en' ? 'Tournament organizer' : 'Turneringsarrangör');
  const logo = safeCupUrl(organization.logo?.url);
  const contact = {
    ...(organization.contact || {}),
    ...(contactOverride?.email ? { email: contactOverride.email } : {}),
    ...(contactOverride?.phone ? { phone: contactOverride.phone } : {}),
  };
  const contactName = local(contactOverride?.name);
  const social = organization.social || {};
  const links = navigation.map(link => `<a href="#${link.id}">${escapeCupContent(link.label)}</a>`).join('');
  const socialLinks = [
    ['Instagram', social.instagram],
    ['Facebook', social.facebook],
    ['TikTok', social.tiktok],
    ...(social.other || []).map(link => [local(link.label), link.href]),
  ].filter(([, href]) => safeCupUrl(href)).map(([label, href]) =>
    `<a href="${escapeCupContent(safeCupUrl(href))}" target="_blank" rel="noopener noreferrer">${escapeCupContent(label)}</a>`
  ).join('');
  return `<footer id="footer" class="e1-footer"><div class="e1-wrap e1-footer-grid">
    <div class="e1-footer-brand">${logo ? `<img src="${escapeCupContent(logo)}" alt="${escapeCupContent(local(organization.logo?.alt))}" />` : `<strong>${escapeCupContent(name)}</strong>`}<p>${escapeCupContent(local(organization.slogan) || '')}</p></div>
    <div><h3>${lang === 'en' ? 'Contact' : 'Kontakt'}</h3>${contactName ? `<p>${escapeCupContent(contactName)}</p>` : ''}${contact.email ? `<a href="mailto:${escapeCupContent(contact.email)}">${escapeCupContent(contact.email)}</a>` : ''}${contact.phone ? `<a href="tel:${escapeCupContent(contact.phone)}">${escapeCupContent(contact.phone)}</a>` : ''}${contact.postalAddress ? `<p>${escapeCupContent(local(contact.postalAddress))}</p>` : ''}${contact.website ? `<a href="${escapeCupContent(safeCupUrl(contact.website))}">${escapeCupContent(local(organization.name))}</a>` : ''}</div>
    <div><h3>${lang === 'en' ? 'Navigate' : 'Navigera'}</h3>${links}</div>
    <div><h3>${lang === 'en' ? 'Follow us' : 'Följ oss'}</h3>${socialLinks}</div>
  </div><div class="e1-footer-bottom e1-wrap"><span>© ${new Date().getFullYear()} ${escapeCupContent(name)}</span>
    ${safeCupUrl(organization.legal?.privacy) ? `<a href="${escapeCupContent(safeCupUrl(organization.legal.privacy))}">${lang === 'en' ? 'Privacy' : 'Integritet'}</a>` : ''}
    ${safeCupUrl(organization.legal?.terms) ? `<a href="${escapeCupContent(safeCupUrl(organization.legal.terms))}">${lang === 'en' ? 'Terms' : 'Villkor'}</a>` : ''}
  </div></footer>`;
}

function renderEditorialCupLegacy(artifact, { language = 'sv', preview = false } = {}) {
  if (artifact.schemaVersion !== 1) throw Error('Unsupported editorial version');
  const lang = language === 'en' ? 'en' : 'sv';
  const local = (value) => value?.[lang] || value?.sv || '';
  const organization = artifact.organization || {
    name: { sv: 'Turneringsarrangör', en: 'Tournament organizer' },
    contact: {}, social: { other: [] }, legal: {}, colors: {}, navigation: [],
  };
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
    { label: lang === 'en' ? 'Date' : 'Datum', value: timing },
    { label: lang === 'en' ? 'Venue' : 'Anläggning', value: cup.place, href: facts.venue?.mapUrl },
    ...(facts.venue?.city ? [{ label: lang === 'en' ? 'City' : 'Stad', value: local(facts.venue.city) }] : []),
    ...(facts.classes.length ? [{ label: lang === 'en' ? 'Age groups' : 'Tävlingsklasser', value: cup.ages }] : []),
    { label: lang === 'en' ? 'Format' : 'Spelform', value: cup.format },
    ...(levels.length ? [{ label: lang === 'en' ? 'Level' : 'Nivå', value: levels.join(' · ') }] : []),
  ];
  const guaranteeValues = [...new Set(facts.classes.map(entry => entry.minimumMatches).filter(Number.isFinite))];
  const stats = [
    facts.teamCount?.value ? { value: facts.teamCount.value, label: lang === 'en' ? 'registered teams' : 'anmälda lag' } : undefined,
    facts.plannedTeamCount?.value ? { value: facts.plannedTeamCount.value, label: lang === 'en' ? 'planned teams' : 'planerade lag' } : undefined,
    guaranteeValues.length === 1 ? { value: guaranteeValues[0], label: lang === 'en' ? 'guaranteed matches' : 'garanterade matcher' } : undefined,
    facts.venue?.pitchCount ? { value: facts.venue.pitchCount, label: lang === 'en' ? 'pitches' : 'planer' } : undefined,
  ].filter(Boolean);
  const nav = [
    { id: 'format', label: lang === 'en' ? 'Tournament format' : 'Cupformat' },
    ...(c.lodging.enabled && c.lodging.offers.some(offer => offer.published) ? [{ id: 'lodging', label: lang === 'en' ? 'Accommodation' : 'Boende' }] : []),
    ...(c.gallery.enabled && c.gallery.images.length ? [{ id: 'images', label: local(c.gallery.heading) || (lang === 'en' ? 'Images' : 'Bilder') }] : []),
    ...(c.faq.enabled && c.faq.items.some(item => item.enabled) ? [{ id: 'faq', label: 'FAQ' }] : []),
  ];
  const phases = c.format.phases.map(phase =>
    `<article><span>${escapeCupContent(local(phase.label))}</span><h3>${escapeCupContent(local(phase.title))}</h3>${rich(phase.description, lang)}</article>`
  ).join('');
  const guarantees = facts.classes.map(entry => {
    const matches = entry.minimumMatches ? `${entry.minimumMatches} ${lang === 'en' ? 'matches' : 'matcher'}` : '';
    const playing = entry.minimumPlayingSeconds ? `${Math.round(entry.minimumPlayingSeconds / 60)} min` : '';
    return `<p><strong>${escapeCupContent(local(entry.publicLabel))}</strong>${[matches, playing].filter(Boolean).map(value => ` · ${value}`).join('')}</p>`;
  }).join('');
  const faq = c.faq.enabled ? c.faq.items.filter(item => item.enabled).sort((a,b) => a.sortOrder - b.sortOrder) : [];
  const colors = organization.colors || {};
  const rootStyle = [
    `--e1-primary:${cssColor(colors.primary, '#001F46')}`,
    `--e1-secondary:${cssColor(colors.secondary, '#002D62')}`,
    `--e1-accent:${cssColor(colors.accent, '#FF4B0B')}`,
  ].join(';');
  const heroImage = safeCupUrl(c.hero.image?.url);
  const heroFocus = pointStyle(c.hero.image?.focus);
  const heroMobileFocus = pointStyle(c.hero.image?.mobileFocus);
  const heroStyle = [
    heroFocus ? `--e1-hero-position:${escapeCupContent(heroFocus)}` : '',
    heroMobileFocus ? `--e1-hero-mobile-position:${escapeCupContent(heroMobileFocus)}` : '',
  ].filter(Boolean).join(';');
  const registrationHeading = open
    ? (lang === 'en' ? 'Take your place in the tournament.' : `Ta plats i ${cup.title}.`)
    : artifact.visibility === 'archived'
      ? (lang === 'en' ? 'Thank you for this edition.' : 'Tack för denna upplaga.')
      : (lang === 'en' ? 'Registration is not currently open.' : 'Anmälan är inte öppen just nu.');
  const registrationBody = open
    ? (lang === 'en' ? 'Register your team and get the complete tournament experience.' : 'Anmäl ditt lag och ge spelarna en komplett turneringsdag.')
    : (lang === 'en' ? 'Follow the organizer for information about the next edition.' : 'Följ arrangören för information om nästa upplaga.');
  return `<div class="e1-page" id="top" style="${rootStyle}">
    ${preview ? `<div class="e1-review-label">${lang === 'en' ? 'Private review · not published' : 'Privat granskningsvy · inte publicerad'}</div>` : ''}
    ${premiumHeader(organization, local, lang, nav)}
    <main>
      <section class="e1-hero"${heroStyle ? ` style="${heroStyle}"` : ''}>
        ${heroImage ? `<img class="e1-hero-photo" src="${escapeCupContent(heroImage)}" alt="${escapeCupContent(local(c.hero.image?.alt))}" />` : ''}
        <div class="e1-hero-shade"></div>
        <div class="e1-hero-inner e1-wrap"><div class="e1-hero-copy"><p class="e1-hero-eyebrow">${escapeCupContent(timing)}</p><h1>${premiumHeroTitle(cup.title)}</h1>${c.hero.subtitle ? `<p class="e1-hero-subtitle">${escapeCupContent(local(c.hero.subtitle))}</p>` : ''}<a href="#registration">${escapeCupContent(label)}</a></div></div>
      </section>
      ${stats.length ? `<section class="e1-stats" aria-label="${lang === 'en' ? 'Tournament statistics' : 'Turneringsstatistik'}">${stats.map(stat => `<div><strong>${stat.value}</strong><span>${escapeCupContent(stat.label)}</span></div>`).join('')}</section>` : ''}
      <section class="e1-intro e1-wrap"><div><p class="e1-kicker">${lang === 'en' ? 'The tournament' : 'Turneringen'}</p><h2>${escapeCupContent(local(c.introduction.heading))}</h2><div class="e1-lead">${rich(c.introduction.body, lang)}</div></div>
        <aside class="e1-facts" aria-label="${lang === 'en' ? 'Tournament information' : 'Turneringsinformation'}"><h3>${lang === 'en' ? 'Tournament information' : 'Turneringsinformation'}</h3><dl>${information.map(row => {
          const href = safeCupUrl(row.href);
          return `<div><dt>${escapeCupContent(row.label)}</dt><dd>${href ? `<a href="${escapeCupContent(href)}">${escapeCupContent(row.value)}</a>` : escapeCupContent(row.value)}</dd></div>`;
        }).join('')}</dl></aside>
      </section>
      <section id="format" class="e1-format"><div class="e1-wrap"><h2>${lang === 'en' ? 'Tournament format' : 'Cupformat'}</h2>${c.format.description ? `<div class="e1-format-description">${rich(c.format.description, lang)}</div>` : ''}${phases ? `<div class="e1-phases">${phases}</div>` : ''}
        <div class="e1-promise"><article><small>${lang === 'en' ? 'Match guarantee & playing time' : 'Matchgaranti & speltid'}</small>${guarantees}${rich(c.format.guarantee, lang)}</article><article><small>${lang === 'en' ? 'Awards' : 'Priser'}</small>${rich(c.format.awards, lang)}</article></div>
      </div></section>
      ${c.history ? historicalMarkup(c.history, local, lang) : ''}
      ${premiumLodging(c.lodging, local, lang)}
      ${premiumGallery(c.gallery, local, lang)}
      ${faq.length ? `<section id="faq" class="e1-faq"><div class="e1-wrap"><p class="e1-kicker">FAQ</p><h2>${lang === 'en' ? 'Frequently asked questions' : 'Vanliga frågor'}</h2><div class="e1-faq-list">${faq.map(item => `<details><summary>${escapeCupContent(local(item.question))}<span aria-hidden="true"></span></summary>${rich(item.answer, lang)}</details>`).join('')}</div></div></section>` : ''}
      <section id="registration" class="e1-registration"><div class="e1-wrap"><p class="e1-kicker">${open ? (lang === 'en' ? 'Registration open' : 'Anmälan öppen') : (lang === 'en' ? 'Registration status' : 'Anmälningsstatus')}</p><h2>${escapeCupContent(registrationHeading)}</h2><p>${escapeCupContent(registrationBody)}</p>${action && !preview ? `<a href="${escapeCupContent(action)}">${escapeCupContent(label)} ${arrow}</a>` : `<span class="e1-registration-disabled" aria-disabled="true">${escapeCupContent(label)}</span>`}</div></section>
    </main>
    ${premiumFooter(organization, local, lang, nav, c.contact)}
  </div>`;
}

export function renderEditorialCup(artifact, { language = 'sv', preview = false } = {}) {
  if (artifact.schemaVersion !== 1) throw Error('Unsupported editorial version');
  const lang = language === 'en' ? 'en' : 'sv';
  const local = (value) => value?.[lang] || value?.sv || '';
  const c = artifact.content;
  const facts = c.competitionFacts;
  const date = facts.date;
  const dateFormatter = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'sv-SE', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
  const dateLabel = date.precision === 'date'
    ? [...new Set([date.startsOn, date.endsOn])].map(day => dateFormatter.format(new Date(day + 'T00:00:00Z'))).join(' – ')
    : date.precision === 'month'
      ? new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(date.year, date.month - 1)))
      : date.precision === 'year' ? String(date.year)
      : lang === 'en' ? 'Date to be announced' : 'Datum meddelas';
  const precisionLabels = lang === 'en'
    ? { planned: 'Planned: ', provisional: 'Provisional: ' }
    : { planned: 'Planerat: ', provisional: 'Preliminärt: ' };
  const timing = local(c.sourceFacts?.date) || (date.precision === 'unknown'
    ? dateLabel
    : (precisionLabels[date.informationStatus] || '') + dateLabel);
  const unknown = lang === 'en'
    ? { place: 'Venue to be announced', ages: 'Age groups to be announced', format: 'Format to be announced' }
    : { place: 'Plats meddelas', ages: 'Åldersklass meddelas', format: 'Spelform meddelas' };
  const place = local(facts.venue?.publicName) || local(c.sourceFacts?.venue) || unknown.place;
  const ages = facts.classes.map(entry => local(entry.publicLabel)).join(' · ') ||
    local(c.sourceFacts?.ages) || unknown.ages;
  const sourceFormat = local(c.sourceFacts?.format);
  const format = [...new Set(facts.classes.map(entry =>
    entry.discipline === 'futsal' || (!entry.discipline && /^futsal$/i.test(sourceFormat))
      ? 'Futsal' : `${entry.playersPerSide}v${entry.playersPerSide}`
  ))].join(' · ') || sourceFormat || unknown.format;
  const cup = {
    slug: artifact.slug,
    title: local(c.hero.title),
    date: timing,
    place,
    ages,
    format,
  };

  const legacyInterest = c.registration.mode === 'external' &&
    c.registration.action?.href === `/fortur?cup=${encodeURIComponent(artifact.slug)}`;
  const legacyClosed = legacyInterest && date.precision === 'date' && date.informationStatus === 'confirmed' &&
    !isCupRegistrationOpen({ endDate: date.endsOn });
  const open = artifact.visibility === 'published' && c.registration.status === 'open' && !legacyClosed;
  const internal = ['registration', 'interest'].includes(c.registration.mode);
  const action = open && (internal
    ? `/fortur/?cup=${encodeURIComponent(artifact.slug)}&form=${c.registration.mode}`
    : c.registration.mode === 'external' && safeCupUrl(c.registration.action?.href));
  const label = action && internal
    ? c.registration.mode === 'interest'
      ? (lang === 'en' ? 'Express interest' : 'Anmäl intresse')
      : (lang === 'en' ? 'Register a team' : 'Anmäl ett lag')
    : action
      ? local(c.registration.action.label)
      : (lang === 'en'
        ? ({ closed: 'Registration closed', comingSoon: 'Registration opens later', soldOut: 'Fully booked' }[artifact.visibility === 'archived' ? 'closed' : c.registration.status] || 'Registration closed')
        : ({ closed: 'Anmälan stängd', comingSoon: 'Anmälan öppnar senare', soldOut: 'Fullbokat' }[artifact.visibility === 'archived' ? 'closed' : c.registration.status] || 'Anmälan stängd'));
  const registrationMarkup = preview
    ? `<span class="cup-interest" aria-disabled="true">${escapeCupContent(label)}</span>`
    : action
      ? `<a class="cup-interest" href="${escapeCupContent(action)}"${legacyInterest ? ` data-cup-interest="${escapeCupContent(artifact.slug)}"` : ''}>${escapeCupContent(label)} ${arrow}</a>`
      : `<span class="cup-interest" aria-disabled="true">${escapeCupContent(label)}</span>`;

  const guaranteeValues = [...new Set(facts.classes.map(entry => entry.minimumMatches).filter(Number.isFinite))];
  const levels = [...new Set(facts.classes.map(entry => entry.level).filter(Boolean))];
  const guaranteeRows = facts.classes.map(entry => {
    const matches = entry.minimumMatches ? `${entry.minimumMatches} ${lang === 'en' ? 'matches' : 'matcher'}` : '';
    const playing = entry.minimumPlayingSeconds ? `${Math.round(entry.minimumPlayingSeconds / 60)} min` : '';
    return `<p><strong>${escapeCupContent(local(entry.publicLabel))}</strong>${[matches, playing].filter(Boolean).map(value => ` · ${value}`).join('')}</p>`;
  }).join('');
  const phases = c.format.phases.map(phase => ({
    label: escapeCupContent(local(phase.label)),
    title: escapeCupContent(local(phase.title)),
    descriptionHtml: rich(phase.description, lang),
  }));
  const photos = (c.introduction.images || []).map(image => ({
    src: safeCupUrl(image.url),
    alt: local(image.alt),
    position: pointStyle(image.focus),
    mobilePosition: pointStyle(image.mobileFocus),
  })).filter(image => image.src);
  const lodgingItems = (c.lodging.offers || []).map(offer => ({
    published: !!offer.published,
    sortOrder: offer.sortOrder,
    image: safeCupUrl(offer.image?.url),
    imageAlt: local(offer.image?.alt),
    name: local(offer.name),
    descriptionHtml: rich(offer.description, lang),
    distance: local(offer.distance),
    priceFrom: local(offer.price),
    bookingCode: offer.discountCode,
    bookingUrl: safeCupUrl(offer.bookingUrl),
    buttonText: local(offer.buttonText),
    omitEmptyBooking: true,
  }));
  const supplement = {
    lodging: {
      enabled: !!c.lodging.enabled,
      eyebrow: lang === 'en' ? 'Accommodation' : 'Boende',
      title: local(c.lodging.heading) || (lang === 'en' ? 'Accommodation' : 'Boende'),
      descriptionHtml: rich(c.lodging.description, lang),
      items: lodgingItems,
    },
    gallery: {
      enabled: !!c.gallery.enabled,
      fitImages: true,
      images: (c.gallery.images || []).map(image => ({
        src: safeCupUrl(image.url),
        alt: local(image.alt),
        position: pointStyle(image.focus),
        mobilePosition: pointStyle(image.mobileFocus),
      })),
    },
  };
  const faq = c.faq.enabled
    ? c.faq.items.filter(item => item.enabled).sort((left, right) => left.sortOrder - right.sortOrder)
    : [];
  const fallbackFaq = faq.map(item => ({
    question: escapeCupContent(local(item.question)),
    answer: rich(item.answer, lang),
  }));
  const heroImage = safeCupUrl(c.hero.image?.url);
  const heroFocus = pointStyle(c.hero.image?.focus);
  const heroMobileFocus = pointStyle(c.hero.image?.mobileFocus);
  const sourceDetails = (c.sourceFacts?.details || []).map(detail => ({
    label: local(detail.label),
    value: local(detail.value),
  })).filter(detail => detail.label && detail.value);
  const sourceLabels = new Set(sourceDetails.map(detail => detail.label.toLocaleLowerCase(lang)));

  const content = {
    heroPhoto: heroImage,
    heroAlt: local(c.hero.image?.alt),
    heroCredit: local(c.hero.image?.credit),
    heroPosition: heroFocus || '50% 50%',
    heroMobilePosition: heroMobileFocus || heroFocus || '50% 50%',
    heroTitleHtml: escapeCupContent(local(c.hero.title)).replace(/\r?\n/g, '<br />'),
    heroSubtitle: local(c.hero.subtitle),
    heroLogo: safeCupUrl(c.hero.logo?.url),
    heroLogoAlt: local(c.hero.logo?.alt),
    introHeadingHtml: escapeCupContent(local(c.introduction.heading)).replace(/\r?\n/g, '<br />'),
    introHtml: rich(c.introduction.body, lang).replace(/^<p>/, '<p class="lead">'),
    venueUrl: safeCupUrl(facts.venue?.mapUrl || c.sourceFacts?.venueUrl),
    infoRows: [
      ...sourceDetails,
      ...(local(facts.venue?.city) ? [{ label: lang === 'en' ? 'City' : 'Stad', value: local(facts.venue.city) }] : []),
      ...(levels.length ? [{ label: lang === 'en' ? 'Level' : 'Nivå', value: levels.join(' · ') }] : []),
      ...(facts.teamCount?.value ? [{ label: lang === 'en' ? 'Registered teams' : 'Anmälda lag', value: String(facts.teamCount.value) }] : []),
      ...(facts.plannedTeamCount?.value ? [{ label: lang === 'en' ? 'Planned teams' : 'Planerade lag', value: String(facts.plannedTeamCount.value) }] : []),
      ...(guaranteeValues.length === 1 ? [{ label: lang === 'en' ? 'Match guarantee' : 'Matchgaranti', value: `${guaranteeValues[0]} ${lang === 'en' ? 'matches' : 'matcher'}` }] : []),
      ...(facts.venue?.pitchCount ? [{ label: lang === 'en' ? 'Pitches' : 'Planer', value: String(facts.venue.pitchCount) }] : []),
    ].filter((detail, index) => index < sourceDetails.length || !sourceLabels.has(detail.label.toLocaleLowerCase(lang))),
    formatHtml: c.format.description ? rich(c.format.description, lang) : '',
    guaranteeHtml: `${guaranteeRows}${rich(c.format.guarantee, lang)}`,
    awardsHtml: rich(c.format.awards, lang),
    phases,
    extraMarkup: c.history ? () => historicalMarkup(c.history, local, lang) : undefined,
  };

  const page = renderCupPage({
    cup,
    content,
    photos,
    registrationMarkup,
    supplement,
    fallbackFaq,
    localized: {
      where: lang === 'en' ? 'Where' : 'Var',
      when: lang === 'en' ? 'When' : 'När',
      ages: lang === 'en' ? 'Age groups' : 'Åldrar',
      format: lang === 'en' ? 'Format' : 'Spelform',
      info: lang === 'en' ? 'Information' : 'Information',
      tournament: lang === 'en' ? 'Tournament format' : 'Turneringsformat',
      guarantee: lang === 'en' ? 'Guaranteed games & playing time' : 'Matchgaranti & speltid',
      faq: 'Bra att veta',
    },
    contact: c.contact && { name: local(c.contact.name), email: c.contact.email, phone: c.contact.phone },
  });
  return preview ? `<div class="e1-review-label">${lang === 'en' ? 'Private review · not published' : 'Privat granskningsvy · inte publicerad'}</div>${page}` : page;
}
