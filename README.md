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

## Site owner

The accounts listed in the `owners` table can read visitor messages on their account page and open `/stats`. Add one with the account's id: `INSERT INTO owners(user_id) VALUES('...')`. Owners are not counted in the stats. From `/stats` an owner can create a link that shows only the totals.

## Free assets

`/assets` is the shop for developers. `public/files/` holds `catalog.json`, a picture per asset, a turnaround picture per model (`spin` in the catalog), two sizes of video per motion (`film`, in `public/clips/`), and the asset itself as `<id>.bin`. Motions marked `soon` are hidden until their video is recorded. This repository is public, so each `.bin` is encrypted (AES-GCM: 12-byte IV, then data; the id is the additional data). Its key is HMAC-SHA256 of `asset:<id>` with the `asset_key` value in the database's `settings` table. The site hands the key only to site owners and to accounts in the `developers` table:

    INSERT INTO developers(user_id, created_at) VALUES('...', unixepoch())

Only add assets you made yourself. Fab, Megascans and MetaHuman content can't be given away.

## Google Analytics and consent

Put the Measurement ID (`G-…`) in `public/analytics.js`; empty means off. It loads only after a visitor says yes, and never on the login, sign-up, reset or stats pages.

Creating an account needs the personal-data tick. Each tick is stored in `consents` with the version of the privacy page. When `public/privacy.html` changes, update its date and `PRIVACY` in `src/worker.js`.

## Uploaded games

Developers upload a web build as a .zip at `/upload`. The browser unpacks it and sends the files one by one; `src/games.js` checks each one and stores it in the R2 bucket `trydemoswap-games`. `play/` is a second Worker that serves those files inside a sandbox, each copy at an address of its own (`https://<build>-<number>.trydemoswap.com`), so a game can't reach accounts, other games or other sites. The format is described at `/format`. Limits: 300 MB and 1,000 files per game, 5 games per account, and uploads stop at 8 GB in total to stay inside the free storage.

## Games sent by an AI

`src/ai.js` lets a developer's AI hand in a game, through MCP at `/mcp` (no sign-in, both the 2026-07-28 protocol and older clients) or with `curl -T` to `/api/ai/upload` (explained in `public/llms.txt`). It only stores a draft and returns a secret link. The developer opens the link at `/upload?draft=…`, signs in, checks the game and publishes it, so an AI never gets account access. Drafts live two days, at most 1.4 GB in total, and a daily job deletes the old ones. `/ai` explains the setup to people.

To run both parts locally, start them one after the other:

    npx wrangler dev --port 8799 --persist-to /tmp/ds --var "PLAY_ORIGIN:http://*.localhost:8798"
    npx wrangler dev -c play/wrangler.dev.jsonc --port 8798 --persist-to /tmp/ds

## Two players

`Room` in `play/worker.js` is a Durable Object that passes short messages between two people in the same game: `wss://<game address>/_room/<5 digits>` (add `?new=1` to open the room). There's no chat and nothing is stored. It only works for the game numbers in `ROOM_GAMES`. A link like `/g/1001?room=12345` takes a friend straight into the room.

## Our own small games

Their source is in `games/`, with a copy in `public/files/house/` that is used when a new version is published. `tail-fling/game.js` uses the physics library Planck.js 1.4.2 (MIT) and is packed into one page with `esbuild game.js --bundle --minify --format=iife`.
