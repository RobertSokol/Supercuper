import assert from 'node:assert/strict';
import test from 'node:test';
import { mountEditorialSports } from '../src/editorial-sports.js';

test('the public renderer suppresses score-derived fields when results are hidden', async t => {
  const match = { home: 'Home', away: 'Away', score: { home: 17, away: 13 } };
  const group = {
    name: 'U12',
    channels: { schedule: true, results: false, standings: true, ranking: true },
    phases: [{
      name: 'Group stage',
      pools: [{
        name: 'A',
        matches: [match],
        standings: { rows: [{ team: 'Home', points: 51 }] },
      }],
    }],
    ranking: [{ first: 1, last: 1, team: 'Home' }],
  };
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    data: { tournament: { timezone: 'Europe/Stockholm' }, classes: [group] },
  }));

  let html;
  const container = { insertAdjacentHTML(_position, markup) { html = markup; } };
  await mountEditorialSports(container, 'synthetic', 'en', String);
  assert.match(html, /Home – Away/);
  assert.doesNotMatch(html, /17–13|Points|Final ranking/);

  group.channels.results = true;
  await mountEditorialSports(container, 'synthetic', 'en', String);
  assert.match(html, /17–13/);
  assert.match(html, /Points/);
  assert.match(html, /Final ranking/);
});

test('renders authoritative participant and hidden standings order without scores', async t => {
  const pool = {
    name: 'Group A',
    teams: ['Team C', 'Team A', 'Team B'],
    standingsOrder: ['Team B', 'Team C', 'Team A'],
    matches: [{home: 'Team A', away: 'Team B', score: {home: 17, away: 13}}],
    standings: {rows: [{team: 'Team B', points: 51}]},
  };
  t.mock.method(globalThis, 'fetch', async url => {
    assert.match(url, /\/v2\//);
    return Response.json({data: {tournament: {timezone: 'Europe/Stockholm'}, classes: [{
      name: 'U12', channels: {schedule: true, results: false, standings: true, ranking: false},
      phases: [{name: 'Group stage', pools: [pool]}],
    }]}});
  });
  let html;
  await mountEditorialSports({insertAdjacentHTML(_position, markup) { html = markup; }}, 'synthetic', 'en', String);
  assert.match(html, /Teams · Team C, Team A, Team B/);
  assert.match(html, /Standings<\/p><ul><li>Team B<\/li><li>Team C<\/li><li>Team A<\/li>/);
  assert.doesNotMatch(html, /17–13|Points|51/);
});

test('falls back to v1 without inventing team or standings order', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async url => {
    calls.push(url);
    if (url.includes('/v2/')) return new Response(null, {status: 404});
    return Response.json({data: {tournament: {timezone: 'Europe/Stockholm'}, classes: [{
      name: 'U12', channels: {schedule: true, results: false, standings: false, ranking: false},
      phases: [{name: 'Group stage', pools: [{name: 'A', matches: [{home: 'Team B', away: 'Team A'}]}]}],
    }]}});
  });
  let html;
  await mountEditorialSports({insertAdjacentHTML(_position, markup) { html = markup; }}, 'synthetic', 'en', String);
  assert.equal(calls.length, 2);
  assert.match(html, /Team B – Team A/);
  assert.doesNotMatch(html, /Teams ·|<p>Standings<\/p>/);
});
