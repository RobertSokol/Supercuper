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
