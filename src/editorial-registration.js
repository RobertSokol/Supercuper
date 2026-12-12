const endpoint = '/integration/registration-form/v1';
const words = {
  sv: {
    title: {registration:'Laganmälan', interest:'Intresseanmälan'}, className:'Åldersklass',
    name:'Kontaktperson', email:'E-post', phone:'Telefon', club:'Klubb', team:'Lag',
    consent:'Jag har läst integritetspolicyn.', privacy:'Integritetspolicy', send:'Skicka',
    received:'Vi har tagit emot din anmälan. En cupplats är ännu inte bekräftad.',
    unavailable:'Anmälan är inte tillgänglig just nu. Försök igen senare.',
  },
  en: {
    title: {registration:'Team registration', interest:'Expression of interest'}, className:'Age group',
    name:'Contact person', email:'Email', phone:'Phone', club:'Club', team:'Team',
    consent:'I have read the privacy policy.', privacy:'Privacy policy', send:'Submit',
    received:'We received your submission. A tournament place has yet to be confirmed.',
    unavailable:'Registration is currently unavailable. Please try again later.',
  },
};

export async function mountEditorialRegistration(main, slug, mode, language, escapeText) {
  const copy = words[language] ?? words.sv;
  const status = document.createElement('p');
  status.setAttribute('role','status');
  main.append(status);
  const request = async payload => {
    const response = await fetch(endpoint, {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({slug,...payload}),
    });
    if (!response.ok) throw Error('Registration unavailable');
    return response.json();
  };
  let live;
  try {
    live = await request({action:'read'});
    if (live.mode !== mode || !Array.isArray(live.classes) || (mode === 'registration' && !live.classes.length)) throw Error('Registration unavailable');
  } catch {
    status.textContent = copy.unavailable;
    return;
  }
  const field = (label, name, type, max) =>
    `<label>${label}<input name="${name}" type="${type}" required maxlength="${max}" /></label>`;
  const form = document.createElement('form');
  form.className = 'priority-form';
  form.innerHTML = `<h1>${copy.title[mode]} – ${escapeText(live.title)}</h1>
    ${live.classes.length ? `<label>${copy.className}<select name="classKey" ${mode === "registration" ? "required" : ""}>
      ${mode === "interest" ? `<option value="">${language === "en" ? "No class selected" : "Ingen vald klass"}</option>` : ""}
      ${live.classes.map(({key,label}) => `<option value="${escapeText(key)}">${escapeText(label)}</option>`).join('')}
    </select></label>` : ""}
    ${field(copy.name,'contactName','text',120)}
    ${field(copy.email,'email','email',160)}
    ${field(copy.phone,'phone','tel',40)}
    ${field(copy.club,'clubName','text',160)}
    ${field(copy.team,'teamName','text',160)}
    <div hidden><label>Website<input name="website" tabindex="-1" autocomplete="off" /></label></div>
    <label><input name="consent" type="checkbox" required /> ${copy.consent}</label>
    <a href="/integritet/">${copy.privacy}</a>
    <button class="primary" type="submit">${copy.send}</button>`;
  main.insertBefore(form,status);
  let attempt = crypto.randomUUID();
  form.addEventListener('input',()=> { attempt = crypto.randomUUID(); });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    if (button.disabled) return;
    button.disabled = true;
    const values = Object.fromEntries(new FormData(form));
    if (!values.classKey) delete values.classKey;
    try {
      const result = await request({...values, action:'submit', mode, attempt, consent: values.consent === 'on'});
      if (!result.received) throw Error('Registration unavailable');
      form.reset();
      form.hidden = true;
      status.textContent = copy.received;
    } catch {
      status.textContent = copy.unavailable;
      button.disabled = false;
    }
  });
}
