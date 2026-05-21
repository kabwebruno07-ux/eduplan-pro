# EduPlan Pro

AI-powered educational planning tool for **Zambian CBC**, **Cambridge International**, and **IB** curricula.

Generates Schemes of Work, Weekly Forecasts, and Lesson Plans from Early Years to Secondary.

---

## Quick Start (Run Locally)

### Step 1 — Install Node.js
Download and install Node.js (v18 or higher) from https://nodejs.org

### Step 2 — Get your Anthropic API Key
1. Go to https://console.anthropic.com
2. Sign up or log in
3. Click **API Keys** → **Create Key**
4. Copy the key (starts with `sk-ant-...`)

### Step 3 — Set up the project
```bash
# Install dependencies
npm install

# Create your environment file
cp .env.local.example .env.local
```

Open `.env.local` and paste your API key:
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

### Step 4 — Run the app
```bash
npm run dev
```

Open http://localhost:3000 in your browser.

---

## Deploy to Vercel (Free — Recommended)

### Step 1 — Push to GitHub
1. Create a free account at https://github.com
2. Create a new repository called `eduplan-pro`
3. Upload all project files (or use Git):
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/eduplan-pro.git
git push -u origin main
```

### Step 2 — Deploy on Vercel
1. Go to https://vercel.com and sign up with your GitHub account
2. Click **Add New Project**
3. Select your `eduplan-pro` repository
4. Click **Deploy** — Vercel detects Next.js automatically

### Step 3 — Add your API Key to Vercel
1. In your Vercel project, go to **Settings → Environment Variables**
2. Click **Add New**
3. Name: `ANTHROPIC_API_KEY`
4. Value: `sk-ant-your-key-here`
5. Select **Production**, **Preview**, and **Development**
6. Click **Save**
7. Go to **Deployments** → click the three dots → **Redeploy**

Your app is now live at `https://your-project.vercel.app`

---

## Deploy to Netlify (Alternative)

1. Go to https://netlify.com and sign up
2. Click **Add new site → Import an existing project**
3. Connect to GitHub and select your repository
4. Build command: `npm run build`
5. Publish directory: `.next`
6. Go to **Site settings → Environment variables**
7. Add `ANTHROPIC_API_KEY` with your key
8. Trigger a new deploy

---

## Add a Custom Domain

On Vercel:
1. Go to your project → **Settings → Domains**
2. Type your domain (e.g. `eduplanpro.com`)
3. Follow the DNS instructions Vercel provides
4. Your registrar (Namecheap, GoDaddy, etc.) is where you update the DNS records

---

## Security

- Your Anthropic API key is stored as a server-side environment variable
- It is NEVER sent to the browser or exposed in the frontend code
- All AI requests go through `/api/generate` on the server
- The `.gitignore` file prevents `.env.local` from being pushed to GitHub

---

## Project Structure

```
eduplan-pro/
├── pages/
│   ├── index.js          # Main app UI
│   ├── _app.js           # App wrapper
│   └── api/
│       └── generate.js   # Secure server-side API route
├── styles/
│   └── globals.css       # Global styles
├── public/               # Static files (favicon etc.)
├── .env.local            # Your API key (never commit this)
├── .env.local.example    # Template for the env file
├── .gitignore            # Keeps secrets out of GitHub
├── next.config.js        # Next.js configuration
├── package.json          # Dependencies
└── README.md             # This file
```

---

## Customisation

- **Add more subjects**: Edit the `CURRICULA` object in `pages/index.js`
- **Change the AI model**: Edit `model:` in `pages/api/generate.js`
- **Adjust prompts**: Edit the `buildPrompt()` function in `pages/api/generate.js`
- **Change colours or branding**: Edit the `S` styles object in `pages/index.js`

---

## Cost Estimate

EduPlan Pro uses Claude Sonnet via the Anthropic API.
- Each document generation uses approximately 3,000–4,000 output tokens
- At current Anthropic pricing, this is roughly **$0.01–$0.05 per document**
- Monitor usage at https://console.anthropic.com/usage

---

## Support

Built with Next.js 14, React 18, and the Anthropic Claude API.
