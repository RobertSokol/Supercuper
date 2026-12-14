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

test('only confirmed end dates expire, using the final Stockholm calendar day', () => {
  const entries = [
    entry('future', exact('2027-01-03')),
    entry('multi-day', exact('2026-12-29', '2027-01-02')),
    entry('last-day', exact('2027-01-02')),
    entry('past', exact('2027-01-01')),
    entry('provisional-date', exact('2025-01-01', '2025-01-01', 'provisional')),
    entry('past-month', {precision:'month',year:2025,month:1,informationStatus:'provisional'}),
    entry('past-year', {precision:'year',year:2025,informationStatus:'planned'}),
    entry('undated', {precision:'unknown',informationStatus:'planned'}),
    entry('unpublished', exact('2027-01-10'), 'unpublished'),
  ];
  const statuses = now => Object.fromEntries(editorialCalendar({entries}, 'sv', new Date(now)).map(cup => [cup.slug, cup.status]));
  const beforeMidnight = statuses('2027-01-02T22:59:59Z');
  assert.equal(beforeMidnight.future, 'upcoming');
  assert.equal(beforeMidnight['multi-day'], 'ongoing');
  assert.equal(beforeMidnight['last-day'], 'ongoing');
  assert.equal(beforeMidnight.past, 'completed');
  for (const slug of ['provisional-date', 'past-month', 'past-year', 'undated'])
    assert.equal(beforeMidnight[slug], 'upcoming');
  assert.equal(beforeMidnight.unpublished, 'archived');
  const afterMidnight = statuses('2027-01-02T23:00:00Z');
  assert.equal(afterMidnight['multi-day'], 'completed');
  assert.equal(afterMidnight['last-day'], 'completed');
});

test('calendar uses an explicitly preserved source date label', () => {
  const cup = entry('provisional', {precision:'month',year:2027,month:4,informationStatus:'provisional'});
  cup.card.sourceDate = {sv:'April 2027',en:'April 2027'};
  assert.equal(editorialCalendar({entries:[cup]}, 'sv')[0].date, 'April 2027');
});
