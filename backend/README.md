# ProductPass backend

1. Import `database/productpass.sql` into MySQL 8.
2. `cd backend` then `mvn spring-boot:run` (Java 17+). Set DB_PASSWORD if it is not `root`.
3. In the project root: `npm install`, then `npx vite --config backend/vite.bridge.config.mjs`
4. Open http://localhost:3000

Use this command instead of `npm run dev`, which runs without the database.
Local demo only: login is checked in the browser and the API has no authentication.
