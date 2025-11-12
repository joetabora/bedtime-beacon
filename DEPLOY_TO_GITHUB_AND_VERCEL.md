# 🚀 Deploy Bedtime Beacon (StoryNest) to GitHub & Vercel

Your StoryNest project exists locally but needs to be pushed to GitHub and deployed to Vercel.

---

## Step 1: Create GitHub Repository

1. **Go to GitHub:**
   - Visit [github.com/new](https://github.com/new)
   - Or click the "+" icon in the top right → "New repository"

2. **Create the repository:**
   - **Repository name:** `bedtime-beacon` (or `storynest` - your choice)
   - **Description:** "AI-powered bedtime story generator for children"
   - **Visibility:** Public (or Private if you prefer)
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
   - Click **"Create repository"**

3. **Copy the repository URL:**
   - GitHub will show you a URL like: `https://github.com/joetabora/bedtime-beacon.git`
   - Copy this URL - you'll need it in the next step

---

## Step 2: Connect Local Project to GitHub

Run these commands in Cursor's terminal (make sure you're in the storynest folder):

```bash
# Navigate to storynest folder (if not already there)
cd /Users/josephtabora/git/storynest

# Add all your changes
git add .

# Commit everything
git commit -m "Initial commit: Bedtime Beacon - AI bedtime story generator"

# Add the GitHub remote (replace YOUR-USERNAME and REPO-NAME with your actual values)
git remote add origin https://github.com/joetabora/bedtime-beacon.git

# Push to GitHub
git push -u origin main
```

**Note:** If you get an error about the branch name, try:
```bash
git branch -M main
git push -u origin main
```

---

## Step 3: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard (Easiest)

1. **Go to Vercel:**
   - Visit [vercel.com/new](https://vercel.com/new)
   - Sign in with your GitHub account

2. **Import your repository:**
   - Click **"Import Git Repository"**
   - Find and select your `bedtime-beacon` (or `storynest`) repository
   - Click **"Import"**

3. **Configure the project:**
   - **Project Name:** `bedtime-beacon` (or leave as is)
   - **Framework Preset:** Next.js (should auto-detect)
   - **Root Directory:** `./` (leave as default)
   - Click **"Deploy"**

4. **Add Environment Variables (if needed):**
   - After deployment starts, go to **Settings** → **Environment Variables**
   - Add any API keys your project needs:
     - `OPENAI_API_KEY` (if using OpenAI)
     - `PROVIDER_API_URL` (if using OpenRouter)
     - `PROVIDER_API_KEY` (if using OpenRouter)
     - `GEMINI_API_KEY` (if using Gemini)
   - Click **"Save"** and redeploy

5. **Get your deployment URL:**
   - Once deployed, Vercel will show your live URL
   - It will be something like: `https://bedtime-beacon.vercel.app`
   - **Copy this URL!**

### Option B: Deploy via Vercel CLI (Advanced)

```bash
# Install Vercel CLI (if not already installed)
npm i -g vercel

# Deploy
cd /Users/josephtabora/git/storynest
vercel

# Follow the prompts to link your project
```

---

## Step 4: Update Guerrilla Playground

Once you have your Vercel deployment URL:

1. **Open:** `/Users/josephtabora/git/guerrilla-playground/data/projects.json`

2. **Update the Bedtime Beacon entry:**
   ```json
   {
     "title": "Bedtime Beacon",
     "description": "An AI bedtime story generator with interactive tales for children.",
     "tech": ["Next.js", "Vercel", "OpenRouter"],
     "image": "/bedtimebeacon.png",
     "url": "https://YOUR-VERCEL-URL-HERE.vercel.app",
     "liveUrl": "https://YOUR-VERCEL-URL-HERE.vercel.app",
     "category": "AI",
     "featured": true
   }
   ```

3. **Commit and push:**
   ```bash
   cd /Users/josephtabora/git/guerrilla-playground
   git add data/projects.json
   git commit -m "Update Bedtime Beacon URL with correct Vercel deployment"
   git push origin main
   ```

---

## Quick Command Reference

**For StoryNest/Bedtime Beacon:**
```bash
cd /Users/josephtabora/git/storynest
git add .
git commit -m "Your commit message"
git push origin main
```

**For Guerrilla Playground:**
```bash
cd /Users/josephtabora/git/guerrilla-playground
git add .
git commit -m "Your commit message"
git push origin main
```

---

## Troubleshooting

### "Repository not found" error
- Make sure you created the GitHub repo first
- Check that the remote URL is correct
- Verify you have access to the repository

### "Permission denied" error
- Make sure you're authenticated with GitHub
- Try: `gh auth login` (if you have GitHub CLI)
- Or use SSH instead of HTTPS for the remote URL

### Vercel deployment fails
- Check the build logs in Vercel dashboard
- Make sure all environment variables are set
- Verify `package.json` has correct build scripts

---

**Once deployed, your Bedtime Beacon will be live and the Launch button in Guerrilla Playground will work!** 🎉

