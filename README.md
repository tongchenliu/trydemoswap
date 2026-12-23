# DemoSwap

[trydemoswap.com](https://trydemoswap.com): indie developers list game demos, players play them on Steam, write feedback and earn points for Steam keys.

## How it runs

One Cloudflare Worker serves the pages in `public/` and the account API in `src/`. Data lives in a D1 database; its tables are created on first use.

    npm install
    npm run dev      # http://localhost:8787
    npm test

## Settings

Add these in Cloudflare under the Worker's Settings > Variables and Secrets. Never commit them. Email sign-up and Steam sign-in work without any of them.

| Name | What it turns on |
| --- | --- |
| `RESEND_API_KEY` | Emailed sign-up codes and password reset |
| `OWNER_EMAIL` | Sends visitor feedback to this address (needs Resend) |
| `STEAM_API_KEY` | Steam nicknames and pictures |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | "Continue with Google" |
| `ADMIN_STEAM_ID` | The Steam account that can read feedback on its account page |
