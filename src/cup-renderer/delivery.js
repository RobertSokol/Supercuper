export function canonicalJson(value) {
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  if (value && typeof value === 'object') return '{' + Object.keys(value).sort()
    .map((key) => JSON.stringify(key) + ':' + canonicalJson(value[key])).join(',') + '}';
  return JSON.stringify(value);
}

export async function verifyPayload(value, hash, domain) {
  if (hash?.algorithm !== 'sha256' || hash.kind !== 'canonical-payload' || hash.domain !== domain) return false;
  const bytes = new TextEncoder().encode(`scm-content-hash-domain:1\n${domain}\n${canonicalJson(value)}`);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2,'0')).join('') === hash.value;
}

export async function fetchDeliveryJson(path) {
  const response = await fetch(path, { redirect: 'error' });
  if (response.status === 404) return undefined;
  if (!response.ok) throw Error('Cup content unavailable');
  // Vite's local history fallback may answer missing data with HTML.
  if (!response.headers.get('content-type')?.includes('json')) return undefined;
  return response.json();
}

export async function loadTournamentManifest(fetchJson = fetchDeliveryJson) {
  const manifest = await fetchJson('/data/manifest.json');
  if (!manifest) return undefined;
  if (manifest.schemaVersion !== 1 || manifest.format !== 'scm-tournament-manifest' || !Array.isArray(manifest.entries) ||
      (manifest.withdrawnSlugs !== undefined && !Array.isArray(manifest.withdrawnSlugs))) throw Error('Unsupported tournament manifest');
  const slugs = [...manifest.entries.map(entry => entry.slug), ...(manifest.withdrawnSlugs ?? [])];
  if (new Set(slugs).size !== slugs.length || slugs.some(slug => typeof slug !== 'string' || !/^[a-z0-9][a-z0-9-]{1,79}$/.test(slug)))
    throw Error('Invalid tournament manifest identity');
  return manifest;
}

export async function loadDeliveredCup(slug, fetchJson = fetchDeliveryJson, global) {

  if (!/^[a-z0-9][a-z0-9-]{1,79}$/.test(slug)) return undefined;
  global ??= await loadTournamentManifest(fetchJson);
  if (!global) return undefined;
  const entry = global.entries.find((value) => value.slug === slug);
  if (!entry) return undefined;
  const path = `/data/cups/${slug}/manifest.json`;
  const editorial = `/data/cups/${slug}/editorial.json`;
  if (entry.pageManifest?.path !== path || entry.pageManifest.schemaVersion !== 1) throw Error('Invalid cup manifest reference');
  const page = await fetchJson(path);
  if (page?.format !== 'scm-cup-page-manifest' || page.schemaVersion !== 1 || page.slug !== slug ||
      page.editorial?.path !== editorial || page.editorial.schemaVersion !== 1 ||
      !await verifyPayload(page, entry.pageManifest.payloadHash, 'scm-cup-page-manifest-v1'))
    throw Error('Cup manifest verification failed');
  const content = await fetchJson(editorial);
  if (content?.format !== 'scm-editorial-artifact' || content.schemaVersion !== 1 || content.slug !== slug ||
      content.visibility !== entry.visibility || content.canonicalUrl !== entry.canonicalUrl ||
      !await verifyPayload(content, page.editorial.payloadHash, 'scm-editorial-artifact-v1'))
    throw Error('Editorial artifact verification failed');
  return content;
}
