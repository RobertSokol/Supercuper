import assert from 'node:assert/strict';
import test from 'node:test';
import { editorialCalendar } from '../src/editorial-calendar.js';
import { loadTournamentManifest } from '../src/cup-renderer/delivery.js';

const local = sv => ({sv});
const entry = (slug, date, visibility = 'published') => ({
  slug, date, visibility, conceptKey: 'cup-concept',
  card: {title: local(slug), image: {url: '/fake', alt: local('Photo')}},
  registration: {status: 'open'}, lists: {},
});
const exact = (startsOn, endsOn = startsOn, informationStatus = 'confirmed') => ({
  precision: 'date', startsOn, endsOn, informationStatus,
});

test('calendar sorts multiple editions and respects date precision and archives', () => {
  const rows = editorialCalendar({entries: [
    entry('later', {precision: 'year', year: 2027, informationStatus: 'planned'}),
    entry('unknown', {precision: 'unknown', informationStatus: 'planned'}),
    entry('today', exact('2026-11-28', '2026-11-30')),
    entry('old', exact('2026-11-27')),
    entry('archive', exact('2025-02-01'), 'archived'),
    entry('month', {precision: 'month', year: 2026, month: 11, informationStatus: 'provisional'}),
  ]}, 'sv', new Date('2026-11-30T10:00Z'));
  assert.deepEqual(rows.map(row => [row.slug, row.status]), [
    ['archive', 'archived'], ['month', 'upcoming'], ['old', 'completed'],
    ['today', 'ongoing'], ['later', 'upcoming'], ['unknown', 'upcoming'],
  ]);
  assert.equal(rows[0].registration, 'closed');
  assert.equal(rows[1].date, 'Preliminärt: november 2026');
  assert.equal(rows.at(-1).date, 'Datum meddelas');
});
test('manifest rejects ambiguous overlap between delivered and withdrawn slugs', async () => {
  await assert.rejects(loadTournamentManifest(async () => ({
    format: 'scm-tournament-manifest', schemaVersion: 1,
    entries: [{slug: 'cup-name'}], withdrawnSlugs: ['cup-name'],
  })), /identity/);
});
