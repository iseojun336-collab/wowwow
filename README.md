<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.
https://ai.studio/apps/1f430ffa-2589-4809-bc7b-84000075366c

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy to Netlify

This project is fully configured for deployment on Netlify using the included `netlify.toml` file.

### Option 1: Continuous Deployment via Git (Recommended)
1. Push this project to a Git repository (GitHub, GitLab, or Bitbucket).
2. Connect your repository to Netlify via the Netlify Dashboard.
3. Netlify will automatically detect `netlify.toml` and configure the build settings (`npm run build` and `dist` directory) and routing.

### Option 2: Deploy using Netlify CLI
1. Install the Netlify CLI:
   `npm install -g netlify-cli`
2. Log in to your Netlify account:
   `netlify login`
3. Initialize and deploy:
   `netlify init`
   `netlify deploy --prod`