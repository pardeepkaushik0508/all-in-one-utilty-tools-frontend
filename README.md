# All-in-One Utility Tools — Frontend

Next.js site for [utilitytools.in](https://utilitytools.in) — 200+ free online tools and admin CMS.

## Local setup

```bash
cp .env.example .env
npm install
npm run dev
```

Runs at `http://localhost:3000`. Set `NEXT_PUBLIC_BACKEND_URL=http://127.0.0.1:5000` for local API calls.

## Deploy (Render)

Connect this repository to a Render web service:

| Setting | Value |
|---------|--------|
| Build Command | `npm install && npm run build` |
| Start Command | `bash start.sh` |

Set `BACKEND_URL` and `NEXT_PUBLIC_BACKEND_URL` to your backend Render URL at **build time**.

Or use the included `render.yaml` blueprint.

## Git remote

Must use the **pardeepkaushik0508** GitHub account (`gh auth login`). Push scripts will fail if logged in as any other user.

```bash
git remote add origin https://github.com/pardeepkaushik0508/all-in-one-utilty-tools-frontend.git
```

Push from the monorepo root with: `bash scripts/push-frontend.sh`
