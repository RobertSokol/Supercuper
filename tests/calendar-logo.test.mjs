import assert from 'node:assert/strict';
import test from 'node:test';
import { editorialCalendar } from '../src/editorial-calendar.js';

const url = slug => '/data/cups/' + slug + '/media/' + 'a'.repeat(64) + '.webp';
const cover = '/data/cups/solna/media/' + 'b'.repeat(64) + '.webp';
function card(logo, language = 'sv') {
  return editorialCalendar({entries: [{
    slug: 'solna', visibility: 'published', registration: {status:'open'},
    date: {precision: 'year', year: 2027}, lists: {homepage: true},
    card: {title: {sv:'Solna'}, image: {url:cover, alt:{sv:'Omslag'}}, logo},
  }]},language)[0];
}

test('calendar prefers the published logo and localizes the text', () => {
  const logo = {url:url('solna'), alt:{sv:'Logga',en:'Logo'}};
  assert.equal(card(logo).logo, logo.url);
  assert.equal(card(logo).imageAlt, 'Logga');
  assert.equal(card(logo,'en').imageAlt, 'Logo');
  assert.equal(card(logo).image, cover);
});

test('missing, external, signed and cross-cup logos fall back to the cover', () => {
  for (const logo of [undefined, {url:'https://example.com/image.jpg'}, {url:url('solna')+'?token=abc'}, {url:url('other')}]) {
    const row = card(logo);
    assert.equal(row.logo, undefined);
    assert.equal(row.image, cover);
    assert.equal(row.imageAlt, 'Omslag');
  }
});
