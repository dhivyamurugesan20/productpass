# Contributing to ProductPass

Thank you for contributing to ProductPass!

## Local Setup

### Frontend only (localStorage mode)

```bash
npm install
npm run dev
```

### Fullstack (Spring Boot + MySQL)

1. Start MySQL 8 and create/import the `productpass` schema.
2. Run the backend (Java 17+):
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   Set `DB_PASSWORD` if your MySQL root password is not `root`.
3. In the project root, start Vite with the database bridge:
   ```bash
   npx vite --config backend/vite.bridge.config.mjs
   ```

## Branch & Commit Conventions

- Branch naming: `feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `chore/<topic>`.
- Commit messages: short imperative summary using conventional prefixes (e.g., `fix(warranty): prevent month-end rollover`).

## Pull Request Checklist

1. Keep each pull request focused on a single concern.
2. Run `npm run lint` and verify changed behavior before opening a PR.
3. Never commit secrets, `.env` files, or build artifacts (`dist/`, `backend/target/`).
