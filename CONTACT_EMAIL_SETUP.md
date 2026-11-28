# Contact form email setup

The contact endpoint is a Cloudflare Worker and uses Resend to deliver each project brief to a Gmail inbox. Cloudflare Workers and Resend both offer free tiers suitable for a small agency contact form.

1. Create a free [Resend](https://resend.com) account. The current setup sends from Resend's free test identity and delivers to the account's Gmail inbox.
2. Create a Resend API key with send permission.
3. Set the Worker secrets (use your Gmail inbox and verified sender address):

```powershell
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put CONTACT_RECIPIENT
npx wrangler secret put CONTACT_FROM
npx wrangler deploy
```

The visitor's address is sent as `reply_to`, so replying in Gmail replies directly to the customer. Secrets are never committed. To send as `hello@lemonic.tech` instead of the Resend test address, verify `lemonic.tech` in Resend and set `CONTACT_FROM` to `Lemonic <hello@lemonic.tech>`.
