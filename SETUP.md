# DSA Tracker Bot — Complete Setup & Run Guide

## Prerequisites

You need these installed on your machine:
- **Node.js 18+** — check with `node -v`
- **npm** — comes with Node.js, check with `npm -v`
- A **Telegram account**

---

## Step 1: Create a Cloudflare Account

1. Go to https://dash.cloudflare.com/sign-up
2. Sign up with email — **no credit card required**
3. Verify your email

---

## Step 2: Create a Telegram Bot

1. Open Telegram and search for **@BotFather**
2. Send `/newbot`
3. Choose a **name** (e.g., `DSA Tracker`)
4. Choose a **username** (must end in `bot`, e.g., `dsa_progress_tracker_bot`)
5. BotFather will reply with a **token** like:
   ```
   7123456789:AAHxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```
6. **Copy this token** — you'll need it in Step 6
7. Send `/mybots` → select your bot → **Bot Settings** → **Group Privacy** → **Turn OFF**
   (This lets the bot read commands in group chats)

---

## Step 3: Get Your Group Chat ID

You need the Telegram chat ID of your friends group. Two options:

### Option A: Using @raw_data_bot
1. Add **@raw_data_bot** to your Telegram group
2. It will post a JSON message — look for `"chat": { "id": -100XXXXXXXXXX }`
3. Copy that negative number (including the minus sign)
4. Remove @raw_data_bot from the group

### Option B: Using the Telegram API
1. Add your bot to the group
2. Send any message in the group
3. Open this URL in your browser (replace YOUR_TOKEN):
   ```
   https://api.telegram.org/botYOUR_TOKEN/getUpdates
   ```
4. Look for `"chat":{"id":-100XXXXXXXXXX` in the JSON response
5. Copy that negative number

---

## Step 4: Log in to Cloudflare via Wrangler

Open a terminal in the project directory:

```bash
cd "/Users/piyush/Desktop/Whatsappp dsa"
```

Log in to Cloudflare:

```bash
npx wrangler login
```

This opens a browser window. Click **Allow** to authorize Wrangler.

Verify it worked:

```bash
npx wrangler whoami
```

You should see your Cloudflare account name.

---

## Step 5: Create the D1 Database

```bash
npx wrangler d1 create dsa-tracker
```

This outputs something like:

```
✅ Successfully created DB 'dsa-tracker'

[[d1_databases]]
binding = "DB"
database_name = "dsa-tracker"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

**Copy the `database_id` value** (the UUID).

---

## Step 6: Configure the Project

### 6a. Update wrangler.toml

Open `wrangler.toml` and replace the placeholders:

```toml
name = "dsa-bot"
main = "src/index.ts"
compatibility_date = "2024-12-01"

[triggers]
crons = ["0/15 * * * *", "5/15 * * * *", "10/15 * * * *"]

[[d1_databases]]
binding = "DB"
database_name = "dsa-tracker"
database_id = "PASTE_YOUR_DATABASE_ID_HERE"

[vars]
WEBHOOK_SECRET = "PICK_ANY_RANDOM_STRING_HERE"
```

For `WEBHOOK_SECRET`, use any random string. You can generate one:

```bash
openssl rand -hex 16
```

Example result: `a3f8b2c1d4e5f67890abcdef12345678`

### 6b. Update .dev.vars (for local development)

Open `.dev.vars` and fill in:

```
BOT_TOKEN=7123456789:AAHxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
GROUP_CHAT_ID=-100XXXXXXXXXX
```

Replace with your actual bot token (Step 2) and group chat ID (Step 3).

---

## Step 7: Apply the Database Schema

### For remote (production):

```bash
npx wrangler d1 execute dsa-tracker --file=schema.sql --remote
```

### For local development:

```bash
npx wrangler d1 execute dsa-tracker --file=schema.sql --local
```

You should see output confirming the tables were created.

---

## Step 8: Set Secrets on Cloudflare

Secrets are stored securely on Cloudflare (not in your code):

```bash
npx wrangler secret put BOT_TOKEN
```

When prompted, paste your Telegram bot token and press Enter.

```bash
npx wrangler secret put GROUP_CHAT_ID
```

When prompted, paste your group chat ID (e.g., `-100XXXXXXXXXX`) and press Enter.

---

## Step 9: Deploy

```bash
npx wrangler deploy
```

You should see output like:

```
Total Upload: 174 KiB / gzip: 36 KiB
Uploaded dsa-bot
Published dsa-bot
  https://dsa-bot.YOUR_SUBDOMAIN.workers.dev
  schedule: 0/15 * * * * 5/15 * * * * 10/15 * * * *
Current Deployment ID: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
```

**Copy the URL** (e.g., `https://dsa-bot.YOUR_SUBDOMAIN.workers.dev`).

---

## Step 10: Set the Telegram Webhook

Tell Telegram to send bot updates to your Worker. Replace the placeholders:

```bash
curl "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook?url=https://dsa-bot.<YOUR_SUBDOMAIN>.workers.dev/webhook/<YOUR_WEBHOOK_SECRET>"
```

Full example:

```bash
curl "https://api.telegram.org/bot7123456789:AAHxxxxx/setWebhook?url=https://dsa-bot.piyush-abc.workers.dev/webhook/a3f8b2c1d4e5f67890abcdef12345678"
```

You should get:

```json
{"ok":true,"result":true,"description":"Webhook was set"}
```

---

## Step 11: Add the Bot to Your Group

1. Open your Telegram group
2. Tap the group name → **Add Members** → search for your bot username
3. Add it to the group

---

## Step 12: Test It

In your Telegram group, send:

```
/start
```

The bot should reply with a welcome message.

Now register your Codeforces account:

```
/register codeforces YOUR_CODEFORCES_HANDLE
```

The bot will validate the handle and confirm registration.

Try other commands:

```
/register leetcode YOUR_LEETCODE_USERNAME
/register atcoder YOUR_ATCODER_HANDLE
/leaderboard
/today
/whoslacking
/stats
/streak
/help
```

---

## Step 13: Verify Cron Polling

Watch the live logs:

```bash
npx wrangler tail
```

You'll see output every 5 minutes like:

```
Cron fired: polling codeforces at minute 0
Cron fired: polling leetcode at minute 5
Cron fired: polling atcoder at minute 10
```

When someone solves a problem, you'll see a notification in the group chat.

---

## Local Development

To run the bot locally for testing:

```bash
npx wrangler dev
```

This starts a local server (usually at `http://localhost:8787`).

**Note:** Cron triggers don't fire locally. To test polling manually, you can hit the endpoint in another terminal:

```bash
curl "http://localhost:8787/__scheduled?cron=0/15+*+*+*+*"
```

For the Telegram webhook to work locally, you'd need a tunnel (e.g., ngrok). For most development, deploy to Cloudflare directly — it's fast and free.

---

## Cron Schedule Reference

| Cron | Minutes | Platform | Frequency |
|------|---------|----------|-----------|
| `0/15 * * * *` | :00, :15, :30, :45 | Codeforces | Every 15 min |
| `5/15 * * * *` | :05, :20, :35, :50 | LeetCode | Every 15 min |
| `10/15 * * * *` | :10, :25, :40, :55 | AtCoder | Every 15 min |

---

## Troubleshooting

### Bot doesn't respond in group
- Make sure Group Privacy is **OFF** (Step 2, item 7)
- Make sure the bot is actually in the group
- Check `npx wrangler tail` for errors

### "Webhook was not set" error
- Verify your bot token is correct
- Verify the URL matches your deployed worker URL exactly
- Make sure the WEBHOOK_SECRET in the URL matches wrangler.toml

### Cron not firing
- Run `npx wrangler tail` and wait up to 15 minutes
- Check the Cloudflare dashboard → Workers → dsa-bot → Triggers → verify crons are listed

### Handle validation fails
- Codeforces: handle is case-sensitive
- LeetCode: use your profile URL username (not display name)
- AtCoder: use your login username
- The alfa-leetcode-api (LeetCode) is hosted on Render free tier and may have ~30 second cold starts. If validation times out, try again.

### "D1_ERROR: no such table" error
- You forgot to run the schema migration. Run:
  ```bash
  npx wrangler d1 execute dsa-tracker --file=schema.sql --remote
  ```

### Want to reset everything
```bash
# Delete and recreate the database
npx wrangler d1 delete dsa-tracker
npx wrangler d1 create dsa-tracker
# Update the new database_id in wrangler.toml
npx wrangler d1 execute dsa-tracker --file=schema.sql --remote
npx wrangler deploy
```

---

## Quick Command Reference (for your friends)

Share this with your group:

```
/register codeforces <handle>   — Link your Codeforces
/register leetcode <handle>     — Link your LeetCode
/register atcoder <handle>      — Link your AtCoder
/leaderboard                    — Weekly rankings
/leaderboard monthly            — Monthly rankings
/today                          — Today's solves
/whoslacking                    — Who hasn't solved today
/stats                          — Your personal stats
/streak                         — Your solving streak
/weekly                         — Weekly summary
```
