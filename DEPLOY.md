# Deploying SafeBite AI (free plans)

The website (frontend) goes to **Vercel**; the server that talks to Gemini (backend) goes to **Render**.
Both give you an **HTTPS** link automatically. Do the steps in this order.

## Step 1 - Put the project on GitHub

1. Create a free account at https://github.com and install **Git for Windows** from https://git-scm.com.
2. On GitHub: **New repository** -> name it `safebite-ai` -> leave "Add a README" **unticked** -> Create.
3. Open PowerShell in your project folder (the one that contains the `backend` and `frontend` folders) and run:

```powershell
git init
git add .
git status
```

**Check the list that `git status` prints: `.env` must NOT appear.** (It is already excluded, so your key stays private.) Then:

```powershell
git commit -m "SafeBite AI"
git branch -M main
git remote add origin https://github.com/YOUR-GITHUB-NAME/safebite-ai.git
git push -u origin main
```

## Step 2 - Deploy the backend on Render

1. Go to https://render.com, sign up with GitHub, then **New +** -> **Web Service** -> pick your `safebite-ai` repository.
2. Fill in:
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
3. Open **Environment Variables** and add:
   - `GEMINI_API_KEY` = your real key
   - `GEMINI_MODEL` = the model you use now (for example `gemini-3.5-flash-lite`)
   - (Do not add PORT - Render sets it.)
4. Click **Deploy**. When it is live, copy its address, for example `https://safebite-backend.onrender.com`.
5. Open that address in your browser. You should see: `{"status":"SafeBite AI backend is running"}`.

## Step 3 - Deploy the website on Vercel

1. Go to https://vercel.com, sign up with GitHub, then **Add New...** -> **Project** -> import `safebite-ai`.
2. Set **Root Directory** to `frontend`. Framework should show **Vite** (automatic).
3. Open **Environment Variables** and add:
   - Name: `VITE_API_URL`
   - Value: your Render address from Step 2, **without a slash at the end**
4. Click **Deploy**. Copy your website address, for example `https://safebite-ai.vercel.app`.

## Step 4 - Tell the backend which website may use it

1. Back on Render -> your service -> **Environment** -> add `FRONTEND_URL` = your Vercel address (no slash at the end).
2. Save. Render restarts (about a minute). If you later add your own domain, put both addresses separated by a comma.

## Step 5 - Test on your phone

Open your Vercel address on your phone and check: scroll the homepage, take a photo and analyse it, What Can I Cook?, open a recipe and tap a heart, ask the chat a question.

## Good to know

- **Free Render servers go to sleep** when unused. The first request after a break can take about a minute; the site then shows a friendly "server may be waking up" message - just press the button again.
- The backend limits each visitor to 30 AI requests per 10 minutes to protect your Gemini quota (change with `RATE_LIMIT_MAX` on Render).
- **Updating the site later:** change files, then `git add .`, `git commit -m "update"`, `git push`. Vercel and Render redeploy automatically.
- **Never** put your key in the frontend or in GitHub. It lives only in Render's environment settings.
- If a deployment fails, open its **Logs** page and send me the error text.
