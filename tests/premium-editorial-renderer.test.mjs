import assert from 'node:assert/strict';
import test from 'node:test';
import { renderEditorialCup } from '../src/cup-renderer/index.js';

const localized = (sv, en = sv) => ({ sv, en });
const rich = (sv, en = sv) => ({
  sv: { blocks: [{ type: 'paragraph', runs: [{ text: sv, marks: [] }] }] },
  en: { blocks: [{ type: 'paragraph', runs: [{ text: en, marks: [] }] }] },
});
const media = (id) => ({
  url: `/media/${id}.webp`,
  alt: localized(`Bild ${id}`, `Image ${id}`),
  focus: { x: .5, y: .5 },
  mobileFocus: { x: .4, y: .4 },
});

function fixture({ imageCount = 4, lodging = true, gallery = true, registered = 12 } = {}) {
  return {
    schemaVersion: 1,
    slug: 'synthetic-premium',
    visibility: 'published',
    canonicalUrl: 'https://example.invalid/cuper/synthetic-premium/',
    language: { default: 'sv', available: ['sv', 'en'], fallback: 'sv' },
    organization: {
      name: localized('Testarrangören', 'Test organizer'),
      slogan: localized('Fotboll tillsammans', 'Football together'),
      logo: media('organization-logo'),
      contact: {
        email: 'test@example.invalid',
        phone: '+46 8 000 00 00',
        postalAddress: localized('Teststad'),
        website: 'https://example.invalid',
      },
      social: { other: [] },
      legal: { privacy: '/privacy', terms: '/terms' },
      colors: { primary: '#112233', secondary: '#223344', accent: '#ff5500' },
      navigation: [{ label: localized('Hem', 'Home'), href: 'https://example.invalid/' }],
    },
    content: {
      hero: {
        title: localized('Testcupen'),
        subtitle: localized('En framtida cup', 'An upcoming cup'),
        image: media('hero'),
        logo: media('cup-logo'),
      },
      introduction: {
        heading: localized('Välkommen', 'Welcome'),
        body: rich('Förväntad introduktion', 'Expected introduction'),
        images: [],
      },
      competitionFacts: {
        date: { precision: 'date', startsOn: '2027-11-21', endsOn: '2027-11-21', informationStatus: 'confirmed' },
        venue: { publicName: localized('Testarena'), address: localized('Arena 1'), city: localized('Teststad'), informationStatus: 'confirmed', pitchCount: 4 },
        classes: [{
          publicClassKey: 'test-class',
          publicLabel: localized('F/P 2018'),
          informationStatus: 'confirmed',
          playersPerSide: 7,
          periods: 1,
          periodSeconds: 1200,
          intervalSeconds: 300,
          minimumMatches: 6,
          minimumPlayingSeconds: 7200,
        }],
        teamCount: { value: registered, informationStatus: 'confirmed' },
        plannedTeamCount: { value: 16, informationStatus: 'confirmed' },
      },
      registration: { mode: 'interest', status: 'open' },
      format: {
        description: rich('Cupformat', 'Tournament format'),
        guarantee: rich('Spelgaranti', 'Match guarantee'),
        awards: rich('Priser', 'Awards'),
        phases: [],
      },
      lodging: {
        enabled: lodging,
        offers: lodging ? [{
          name: localized('Verifierat hotell'),
          description: rich('Verifierat partnerboende'),
          published: true,
          sortOrder: 0,
          partner: true,
          address: localized('Hotellgatan 1'),
        }] : [],
      },
      gallery: {
        enabled: gallery,
        heading: localized('Upplev turneringen', 'Experience the tournament'),
        description: rich('Välj er egen rubrik', 'Choose your own heading'),
        images: Array.from({ length: imageCount }, (_, index) => media(`gallery-${index + 1}`)),
      },
      faq: {
        enabled: true,
        items: [{
          publicKey: 'test-faq',
          question: localized('Fråga?'),
          answer: rich('Svar.'),
          enabled: true,
          sortOrder: 0,
        }],
      },
      seo: {
        title: localized('Testcupen'),
        description: localized('Testcupens beskrivning'),
        socialImage: media('social'),
      },
    },
  };
}

test('managed editorial renderer uses the existing Supercuper cup-page framework', () => {
  const html = renderEditorialCup(fixture(), { language: 'sv' });
  assert.doesNotMatch(html, /Testarrangören|Test organizer/);
  assert.match(html, /class="cup-page generic-cup super-five-page"/);
  assert.doesNotMatch(html, /e1-page|e1-header|e1-footer/);
  assert.match(html, /Super Cuper/);
  assert.ok(html.indexOf('id="format"') < html.indexOf('id="lodging"'));
  assert.ok(html.indexOf('id="lodging"') < html.indexOf('id="images"'));
  assert.ok(html.indexOf('id="images"') < html.indexOf('id="faq"'));
  assert.match(html, /Cupformat|Turneringsformat/);
});

test('optional gallery is hidden when disabled or empty', () => {
  assert.doesNotMatch(renderEditorialCup(fixture({ imageCount: 0 })), /id="images"/);
  assert.doesNotMatch(renderEditorialCup(fixture({ gallery: false })), /id="images"/);
});

test('optional gallery renders balanced layouts for one through more than four images', () => {
  for (const count of [1, 2, 3, 4, 5]) {
    const html = renderEditorialCup(fixture({ imageCount: count }));
    assert.equal((html.match(/super-five-gallery-desktop/g) || []).length, 1);
    assert.equal((html.match(/loading="lazy"/g) || []).length >= count, true);
  }
});

test('lodging absence moves gallery directly after Cupformat without leaking an empty section', () => {
  const html = renderEditorialCup(fixture({ lodging: false }));
  assert.doesNotMatch(html, /id="lodging"/);
  assert.ok(html.indexOf('id="format"') < html.indexOf('id="images"'));
});

test('different class guarantees are never collapsed into a misleading statistic', () => {
  const artifact = fixture();
  artifact.content.competitionFacts.classes.push({
    ...artifact.content.competitionFacts.classes[0],
    publicClassKey: 'second-class',
    publicLabel: localized('F/P 2019'),
    minimumMatches: 5,
  });
  const html = renderEditorialCup(artifact);
  assert.doesNotMatch(html, /garanterade matcher/);
});

test('managed pages retain rich phases, class level, city and tournament contact', () => {
  const artifact = fixture({ imageCount: 2 });
  artifact.content.hero.image.credit = localized('Foto: Test');
  artifact.content.format.phases = [{ label: localized('Fas'), title: localized('Gruppspel'), description: rich('Fasbeskrivning') }];
  artifact.content.competitionFacts.classes[0].level = 'Svår';
  artifact.content.contact = { name: localized('Cupkontakt'), email: 'cup@example.invalid', phone: '+4612345' };
  const html = renderEditorialCup(artifact);
  assert.match(html, /<h3>Gruppspel<\/h3><p>Fasbeskrivning<\/p>/);
  assert.match(html, /<p class="lead">Förväntad introduktion<\/p>/);
  assert.match(html, /class="sr-only">Bild hero<\/span>/);
  assert.match(html, /<small>Foto: Test<\/small>/);
  assert.match(html, /<dt>Nivå<\/dt><dd>Svår<\/dd>/);
  assert.match(html, /<dt>Stad<\/dt><dd>Teststad<\/dd>/);
  assert.match(html, /Cupkontakt.*mailto:cup@example\.invalid.*tel:\+4612345/s);
  assert.match(html, /super-five-gallery-desktop" style="grid-template-columns:repeat\(2,/);
});

test('preserves imported detail rows and identifies futsal without inventing a birth year', () => {
  const artifact = fixture();
  artifact.content.sourceFacts = {
    format: localized('Futsal'),
    details: [
      { label: localized('Nivå', 'Level'), value: localized('Svår', 'Hard') },
      { label: localized('Deltagande', 'Participation'), value: localized('Endast inbjudna', 'Invitation only') },
    ],
  };
  artifact.content.competitionFacts.classes[0].discipline = 'futsal';
  artifact.content.competitionFacts.classes[0].publicLabel = localized('U11');
  artifact.content.competitionFacts.classes[0].level = 'Svår';
  const html = renderEditorialCup(artifact);
  assert.match(html, /<dt>Spelform<\/dt><dd>Futsal<\/dd>/);
  assert.match(html, /<dt>Deltagande<\/dt><dd>Endast inbjudna<\/dd>/);
  assert.equal((html.match(/<dt>Nivå<\/dt>/g) || []).length, 1);
  assert.match(html, /<dt>Åldrar<\/dt><dd>U11<\/dd>/);
  delete artifact.content.competitionFacts.classes[0].discipline;
  assert.match(renderEditorialCup(artifact), /<dt>Spelform<\/dt><dd>Futsal<\/dd>/);
});

test('preserves the source venue link without accepting unsafe schemes', () => {
  const artifact = fixture();
  artifact.content.sourceFacts = { venueUrl: 'https://maps.example.test/arena', details: [] };
  assert.match(renderEditorialCup(artifact), /href="https:\/\/maps\.example\.test\/arena"/);
  artifact.content.sourceFacts.venueUrl = 'javascript:alert(1)';
  assert.doesNotMatch(renderEditorialCup(artifact), /javascript:/);
});

test('historical schedules retain modal and pausable club-rail hooks', () => {
  const artifact = fixture();
  artifact.content.history = {
    heading: localized('Spelschema'),
    info: [],
    sections: [{
      heading: localized('U11'),
      info: [localized('Paus')],
      groups: [],
      schedule: [{
        title: localized('Plan 1'),
        rows: [{ time: '10:00–10:15', home: 'Lag A', away: 'Lag B' }],
      }],
    }],
    clubHeading: localized('Klubbar'),
    clubCaption: localized('Deltagare'),
    clubs: [{ name: 'Klubb', logo: media('club') }],
  };
  const html = renderEditorialCup(artifact);
  assert.match(html, /class="age-expand"/);
  assert.match(html, /class="schedule-modal"/);
  assert.match(html, /10:00–10:15/);
  assert.match(html, /class="marquee-toggle"/);
  assert.equal((html.match(/class="club-logo-set"/g) || []).length, 3);
});

test('preserves historical phase placement and original provisional date text', () => {
  const artifact = fixture();
  artifact.content.sourceFacts = { date: localized('April 2027', 'April 2027'), details: [] };
  artifact.content.competitionFacts.date = { precision: 'month', year: 2027, month: 4, informationStatus: 'provisional' };
  artifact.content.history = {
    heading: localized('Spelschema'), info: [], clubHeading: localized('Klubbar'),
    clubCaption: localized('Deltagare'), clubs: [],
    sections: [{
      heading: localized('B2015 · 7v7'), info: [localized('2 planer · 8 lag')], groups: [],
      schedule: [
        { title: localized('Plan 1'), rows: [{ time: '10:00–10:15', home: 'A', away: 'B' }] },
        { title: localized('Guldgrupp'), rows: [{ time: '11:00–11:15', home: 'C', away: 'D' }] },
      ],
      layout: [
        { type: 'phase', text: localized('Fas 1') }, { type: 'schedule', tables: [0] },
        { type: 'break', time: localized('10:15'), text: localized('Paus') },
        { type: 'phase', text: localized('Fas 2') }, { type: 'schedule', tables: [1] },
      ],
    }],
  };
  const html = renderEditorialCup(artifact);
  assert.match(html, /April 2027/);
  assert.doesNotMatch(html, /Preliminärt: april/);
  assert.ok(html.indexOf('Fas 1') < html.indexOf('10:00–10:15'));
  assert.ok(html.indexOf('10:00–10:15') < html.indexOf('Paus'));
  assert.ok(html.indexOf('Paus') < html.indexOf('Fas 2'));
  assert.ok(html.indexOf('Fas 2') < html.indexOf('11:00–11:15'));
});

test('preserves intentional heading line breaks and soft hyphens without rendering HTML', () => {
  const artifact = fixture();
  artifact.content.hero.title = localized('Solna\nMäster\u00adskapen');
  artifact.content.introduction.heading = localized('Välkommen\n<test>');
  const html = renderEditorialCup(artifact);
  assert.match(html, /Solna<br \/>Mäster\u00adskapen/);
  assert.match(html, /Välkommen<br \/>&lt;test&gt;/);
});

test('archived and preview tournaments cannot offer an active registration link', () => {
  const archived = fixture();
  archived.visibility = 'archived';
  archived.content.registration.status = 'soldOut';
  const html = renderEditorialCup(archived);
  assert.match(html, /Anmälan stängd/);
  assert.doesNotMatch(html, /href="\/fortur\/\?cup=/);
  const preview = renderEditorialCup(fixture(), { preview: true });
  assert.match(preview, /Privat granskningsvy/);
  assert.doesNotMatch(preview, /href="\/fortur\/\?cup=/);
});

test('legacy interest destinations close after their exact end date', () => {
  const artifact = fixture();
  artifact.content.registration = {
    mode: 'external',
    status: 'open',
    action: { href: '/fortur?cup=synthetic-premium', label: localized('Anmäl intresse') },
  };
  artifact.content.competitionFacts.date = {
    precision: 'date', startsOn: '2000-01-01', endsOn: '2000-01-01', informationStatus: 'confirmed',
  };
  assert.doesNotMatch(renderEditorialCup(artifact), /href="\/fortur\?cup=synthetic-premium"/);
  artifact.content.competitionFacts.date.informationStatus = 'provisional';
  assert.match(renderEditorialCup(artifact), /href="\/fortur\?cup=synthetic-premium"/);
  artifact.content.competitionFacts.date = { precision: 'unknown', informationStatus: 'planned' };
  assert.match(renderEditorialCup(artifact), /href="\/fortur\?cup=synthetic-premium"/);
});

test('preserves the original English match-guarantee heading', () => {
  assert.match(renderEditorialCup(fixture(), { language: 'en' }), /Guaranteed games & playing time/);
});

test('the premium renderer safely renders all seven existing cup identities', () => {
  const slugs = [
    'solna-blixt-camp',
    'super-five',
    'super-five-futsal',
    'super-six',
    'super-eight',
    'super-nine',
    'solna-masterskapen',
  ];
  for (const slug of slugs) {
    const artifact = fixture();
    artifact.slug = slug;
    artifact.canonicalUrl = `https://supercuper.se/cuper/${slug}/`;
    const html = renderEditorialCup(artifact);
    assert.match(html, /class="cup-page generic-cup super-five-page"/);
    assert.match(html, /Cupformat/);
    assert.doesNotMatch(html, /tenantId|assetId|draftPath/);
  }
});
