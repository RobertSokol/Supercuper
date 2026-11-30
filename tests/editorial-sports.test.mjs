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
