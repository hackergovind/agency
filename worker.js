const MAX_MESSAGE_LENGTH = 3000;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[character]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/contact') {
      const asset = await env.ASSETS.fetch(request);
      if (asset.status !== 404 || url.pathname.includes('.')) return asset;
      return env.ASSETS.fetch(new Request(new URL('/index.html', url), request));
    }
    if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

    let data;
    try { data = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim();
    const message = String(data.message || '').trim();
    const company = String(data.company || '').trim();
    const website = String(data.website || '').trim();
    const services = Array.isArray(data.services) ? data.services.slice(0, 5).map(item => String(item).slice(0, 80)) : [];
    if (data.company_site || !name || !email || !message) return json({ error: 'Please complete the required fields.' }, 400);
    if (!/^\S+@\S+\.\S+$/.test(email) || name.length > 100 || email.length > 254 || message.length > MAX_MESSAGE_LENGTH) return json({ error: 'Please check the details you entered.' }, 400);
    if (!env.RESEND_API_KEY || !env.CONTACT_RECIPIENT || !env.CONTACT_FROM) return json({ error: 'Email delivery has not been configured yet.' }, 503);

    const fields = [['Name', name], ['Email', email], ['Company', company || 'Not provided'], ['Website', website || 'Not provided'], ['Services', services.join(', ') || 'Not selected'], ['Message', message]];
    const html = `<h1>New lemonic project brief</h1>${fields.map(([label, value]) => `<p><strong>${escapeHtml(label)}:</strong><br>${escapeHtml(value).replace(/\n/g, '<br>')}</p>`).join('')}`;
    const sent = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: env.CONTACT_FROM, to: [env.CONTACT_RECIPIENT], reply_to: email, subject: `New project brief from ${name}`, html }) });
    if (!sent.ok) { console.error('Resend rejected contact request', await sent.text()); return json({ error: 'Unable to deliver your brief. Please try again shortly.' }, 502); }
    return json({ ok: true });
  }
};
