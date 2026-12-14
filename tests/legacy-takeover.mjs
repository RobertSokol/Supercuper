import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { canonicalJson, loadDeliveredCup } from '../src/cup-renderer/delivery.js';

const hash = (value, domain) => ({
  domain, algorithm: 'sha256', kind: 'canonical-payload',
  value: createHash('sha256').update(`scm-content-hash-domain:1\n${domain}\n${canonicalJson(value)}`).digest('hex'),
});

test('an exact legacy slug changes ownership only through the verified editorial chain', async () => {
  const slug = 'super-five';
  const root = `/data/cups/${slug}`;
  const canonicalUrl = `https://supercuper.se/cuper/${slug}/`;
  const artifact = {format:'scm-editorial-artifact',schemaVersion:1,slug,canonicalUrl,visibility:'published'};
  const page = {format:'scm-cup-page-manifest',schemaVersion:1,slug,editorial:{
    path:root+'/editorial.json',schemaVersion:1,payloadHash:hash(artifact,'scm-editorial-artifact-v1'),
  }};
  const entry = {slug,canonicalUrl,visibility:'published',pageManifest:{
    path:root+'/manifest.json',schemaVersion:1,payloadHash:hash(page,'scm-cup-page-manifest-v1'),
  }};
  const manifest = {format:'scm-tournament-manifest',schemaVersion:1,entries:[]};
  const files = new Map([['/data/manifest.json',manifest],[root+'/manifest.json',page],[root+'/editorial.json',artifact]]);
  const read = async key => files.get(key);
  assert.equal(await loadDeliveredCup(slug,read),undefined);
  manifest.entries.push(entry);
  assert.equal(await loadDeliveredCup(slug,read),artifact);
  assert.equal(await loadDeliveredCup('super-five-futsal',read),undefined);
  files.set(root+'/editorial.json',{...artifact,visibility:'archived'});
  await assert.rejects(loadDeliveredCup(slug,read),/verification failed/);
});
