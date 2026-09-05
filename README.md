# MoneyMind

Single-user personal finance web app. See `MoneyMind_PRD.docx` for full product scope.

Stack: React 18 + Context API (Vite), Node/Express, PostgreSQL via Prisma, JWT + bcrypt auth. Plain JavaScript throughout.

## Status

Foundational scaffold: auth, accounts, categories, and transactions (with filtering) are fully implemented end-to-end. Recurring transactions, budgets, savings goals, dashboard charts, export, and settings exist as stub routes/pages to be filled in next.

## Local development (without Docker)

```bash
npm install                          # installs both workspaces

# start Postgres only
docker compose up -d postgres

cp server/.env.example server/.env
cp client/.env.example client/.env

npm run prisma:migrate               # creates the schema
npm run dev:server                   # http://localhost:4000
npm run dev:client                   # http://localhost:5173
```

## Local development (fully Dockerized)

```bash
docker compose up --build
```

This brings up Postgres, the API (port 4000, runs migrations on boot), and the Vite dev server (port 5173).

## Useful commands

- `npm run prisma:studio` — browse the database in Prisma Studio
- `npm run prisma:migrate` — create/apply a new migration after editing `server/prisma/schema.prisma`
