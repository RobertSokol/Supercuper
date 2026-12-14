const sportsApiOrigin = import.meta.env?.VITE_SCM_PUBLIC_API_ORIGIN ?? '';

export async function mountEditorialSports(container, slug, language, text) {
  const copy = language === 'en'
    ? {sports:'Fixtures and results', teams:'Teams', standings:'Standings', points:'Points', ranks:'Final ranking', qualified:'Qualified teams', date:'Time to be announced'}
    : {sports:'Spelschema och resultat', teams:'Lag', standings:'Tabell', points:'Poäng', ranks:'Slutplacering', qualified:'Kvalificerade lag', date:'Tid meddelas'};
  try {
    const request = version => fetch(`${sportsApiOrigin}/public/cups/${version}/${encodeURIComponent(slug)}/sports`, {
      headers:{Accept:'application/json'}, redirect:'error', signal:AbortSignal.timeout(4000),
    });
    let response = await request('v2');
    if (response.status === 404) response = await request('v1');
    if (!response.ok || !response.headers.get('content-type')?.includes('json')) return;
    const {data} = await response.json();
    if (!data?.classes?.length) return;
    const date = new Intl.DateTimeFormat(language, {
      dateStyle:'short',timeStyle:'short',timeZone:data.tournament.timezone,
    });
    const classes = data.classes.map(group => {
      const flags = group.channels;
      const phases = group.phases.map(phase => {
        const pools = phase.pools.map(pool => {
          const teams = pool.teams || [];
          const schedule = flags.schedule || flags.results ? pool.matches.map(match => {
            const start = flags.schedule ? match.scheduledAt ? date.format(new Date(match.scheduledAt)) : copy.date : '';
            const score = flags.results && match.score ? ` · ${text(match.score.home)}–${text(match.score.away)}` : '';
            return `<li>${text(match.home)} – ${text(match.away)}${score}${start ? ` · ${text(start)}` : ''}${flags.schedule && match.pitch ? ` · ${text(match.pitch)}` : ''}</li>`;
          }).join('') : '';
          const rows = flags.results && flags.standings && pool.standings?.rows.map(row =>
            `<tr><td>${text(row.team)}</td><td>${text(row.points)}</td></tr>`).join('');
          const order = !flags.results && flags.standings && pool.standingsOrder?.length
            ? `<p>${copy.standings}</p><ul>${pool.standingsOrder.map(team => `<li>${text(team)}</li>`).join('')}</ul>` : '';
          return `<details class="faq-item"><summary><span class="faq-question">${text(pool.name)}</span><span class="faq-toggle" aria-hidden="true"></span></summary><div class="faq-answer">
            ${teams.length ? `<p>${copy.teams} · ${teams.map(text).join(', ')}</p>` : ''}
            ${schedule ? `<ul>${schedule}</ul>` : ''}
            ${order}
            ${rows ? `<table><thead><tr><th>${copy.teams}</th><th>${copy.points}</th></tr></thead><tbody>${rows}</tbody></table>` : ''}</div></details>`;
        }).join('');
        return pools ? `<h4>${text(phase.name)}</h4><div class="faq-list">${pools}</div>` : '';
      }).join('');
      const qualified = flags.qualification && group.qualifiedTeams?.length
        ? `<p>${copy.qualified} · ${group.qualifiedTeams.map(text).join(', ')}</p>` : '';
      const ranks = flags.results && flags.ranking && group.ranking?.length ? `<h4>${copy.ranks}</h4><ul>${group.ranking.map(row =>
        `<li>${text(row.first)}${row.last === row.first ? '' : `–${text(row.last)}`} · ${text(row.team)}</li>`).join('')}</ul>` : '';
      return phases || qualified || ranks ? `<div><h3>${text(group.name)}</h3>${phases}${qualified}${ranks}</div>` : '';
    }).join('');
    if (classes) container.insertAdjacentHTML('beforeend', `<section class="faq-section editorial-sports"><div class="faq-inner"><div class="faq-heading"><h2>${copy.sports}</h2></div>${classes}</div></section>`);
  } catch {
    // Editorial publication remains readable while sports delivery is unavailable.
  }
}
