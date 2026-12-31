<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/f0bcd34a-c2b1-4e12-bdeb-608324e8b07c

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Running with the Spring Boot Backend

See [backend/README.md](backend/README.md) for MySQL setup instructions.

1. Start the backend API (Java 17+):
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   Set `DB_PASSWORD` if your MySQL `root` password is not `root`.
2. In the project root, start Vite with the database bridge:
   ```bash
   npm install
   npx vite --config backend/vite.bridge.config.mjs
   ```
3. Open `http://localhost:3000`.
