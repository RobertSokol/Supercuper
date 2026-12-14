const path = '/integration/registration-form/v1';
const slugPattern = /^[a-z0-9][a-z0-9-]{1,79}$/;

export function createScmRegistrationWorker({origin, upstream, secret, limiter, transport = fetch}) {
  if (!origin || !upstream || !secret || typeof limiter?.limit !== 'function')
    throw Error('Registration Worker bindings are required');

  const reply = (status, body) => Response.json(body, {
    status,
    headers: {'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'},
  });
  return async request => {
    if (new URL(request.url).pathname !== path || request.method !== 'POST')
      return reply(404, {code: 'NOT_FOUND'});
    if (request.headers.get('Origin') !== origin ||
        request.headers.get('Content-Type') !== 'application/json' ||
        request.headers.has('Content-Encoding')) return reply(403, {code: 'INVALID_REQUEST'});
    try {
      const ip = request.headers.get('CF-Connecting-IP');
      if (!ip || !(await limiter.limit({key: ip})).success)
        return reply(429, {code: 'RATE_LIMITED'});
      const reader = request.body?.getReader();
      if (!reader) return reply(422, {code: 'INVALID_REQUEST'});
      const decoder = new TextDecoder('utf-8', {fatal: true});
      let payload = '', total = 0;
      while (true) {
        const item = await reader.read();
        if (item.done) break;
        total += item.value.length;
        if (total > 8192) {
          await reader.cancel();
          return reply(413, {code: 'PAYLOAD_TOO_LARGE'});
        }
        payload += decoder.decode(item.value, {stream: true});
      }
      const input = JSON.parse(payload + decoder.decode());
      if (!input || !['read','submit'].includes(input.action) || typeof input.slug !== 'string' ||
          !slugPattern.test(input.slug) || (input.action === 'submit' && input.website !== ''))
        return reply(422, {code: 'INVALID_REQUEST'});
      delete input.website;
      const response = await transport(upstream, {
        method: 'POST', headers: {'Content-Type': 'application/json', Authorization: `Bearer ${secret}`},
        body: JSON.stringify(input), redirect: 'error', signal: AbortSignal.timeout(5000),
      });
      const body = await response.json();
      if (response.ok && input.action === 'read' && typeof body.title === 'string' &&
          ['registration','interest'].includes(body.mode) && Array.isArray(body.classes))
        return reply(200, {title: body.title, mode: body.mode, classes: body.classes.map(({key,label}) => ({key,label}))});
      if (response.ok && input.action === 'submit' && typeof body.receipt === 'string')
        return reply(200, {received: true});
      if ([404,409,422].includes(response.status))
        return reply(response.status, {code: 'REGISTRATION_UNAVAILABLE'});
      return reply(503, {code: 'REGISTRATION_UNAVAILABLE'});
    } catch {
      return reply(503, {code: 'REGISTRATION_UNAVAILABLE'});
    }
  };
}
