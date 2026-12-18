import { isCupRegistrationOpen, stockholmDateKey } from './cupDates.js';

export function tournamentPeriod(date, language) {
  const format = (year, month) => new Intl.DateTimeFormat(language, {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1)));
  const labels = language === 'en' ? {planned:'Planned: ',provisional:'Provisional: '}
    : {planned:'Planerat: ',provisional:'Preliminärt: '};
  const prefix = labels[date.informationStatus] ?? '';
  if (date.precision === 'date') {
    return prefix + (date.startsOn === date.endsOn ? date.startsOn : `${date.startsOn} – ${date.endsOn}`);
  }
  if (date.precision === 'month') return prefix + format(date.year, date.month);
  if (date.precision === 'year') return prefix + date.year;
  return language === 'en' ? 'Date to be announced' : 'Datum meddelas';
}

export function editorialCalendar(manifest, language, now = new Date()) {
  const day = stockholmDateKey(now);
  const localized = value => value?.[language] ?? value?.sv ?? '';
  return (manifest?.entries ?? []).map(entry => {
    const date = entry.date;
    const period = date.precision === 'date' ? date.startsOn :
      date.precision === 'month' ? `${date.year}-${String(date.month).padStart(2, '0')}` :
      date.precision === 'year' ? String(date.year) : '';
    const confirmedDate = date.precision === 'date' && date.informationStatus === 'confirmed';
    const ongoing = confirmedDate && date.startsOn <= day && date.endsOn >= day;
    const expired = confirmedDate && !isCupRegistrationOpen({ endDate: date.endsOn }, now);
    const status = entry.visibility !== 'published' ? 'archived' : ongoing ? 'ongoing' :
      expired ? 'completed' : 'upcoming';
    const imagePath = new RegExp('^/data/cups/' + entry.slug + '/media/[a-f0-9]{64}\\.webp$');
    const logo = entry.card.logo;
    const hasLogo = typeof logo?.url === 'string' && imagePath.test(logo.url);
    return {
      slug: entry.slug,
      conceptKey: entry.conceptKey,
      href: `/cuper/${entry.slug}/`,
      title: localized(entry.card.title),
      place: localized(entry.venue?.publicName ?? entry.card.sourceVenue),
      date: localized(entry.card.sourceDate) || tournamentPeriod(date, language),
      ages: localized(entry.ages),
      format: (entry.formats ?? []).map(size => `${size}v${size}`).join(' · ') || localized(entry.card.sourceFormat),
      image: imagePath.test(entry.card.image.url) ? entry.card.image.url : undefined,
      ...(hasLogo ? {logo: logo.url} : {}),
      imageAlt: localized(hasLogo ? logo.alt : entry.card.image.alt),
      registration: entry.visibility === 'archived' ? 'closed' : entry.registration.status,
      lists: entry.lists,
      period,
      status,
    };
  }).sort((left, right) => (left.period || '\uffff').localeCompare(right.period || '\uffff') || left.slug.localeCompare(right.slug));
}
