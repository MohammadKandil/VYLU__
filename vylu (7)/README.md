# Insight Architect MVP

This is the MVP showcase for the Insight Architect platform. It is built with React, Vite, and Tailwind CSS, and uses the Gemini AI API for intelligent features.

## Local Development

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY="your_api_key_here"
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Deploying to Vercel

This project is fully optimized for deployment on Vercel.

1. Push your code to a GitHub repository.
2. Go to [Vercel](https://vercel.com/) and create a new project.
3. Import your GitHub repository.
4. Vercel will automatically detect that this is a Vite project. The default build settings are correct:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. **Crucial Step**: In the "Environment Variables" section of the Vercel deployment configuration, add the following variable:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: Your actual Gemini API key.
6. Click **Deploy**.

### Routing
A `vercel.json` file is included in the root directory to ensure that React Router (SPA routing) works correctly in production, preventing 404 errors on page refreshes.

### Environment Variables
The application uses `vite.config.ts` to securely inject the `GEMINI_API_KEY` at build time. Ensure the key is set in your Vercel project settings before deploying.
