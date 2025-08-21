# Recipes Backend (Node.js + Express + PostgreSQL)

## Setup

1. Install Node.js (>=18) and PostgreSQL.
2. Create a database (example):
   ```sql
   CREATE DATABASE recipes;
   ```
3. Copy `.env.example` to `.env` and update `DATABASE_URL`, `PORT`, and `CORS_ORIGIN` as needed.
4. Install dependencies:
   ```bash
   npm install
   ```
5. Initialize DB schema:
   ```bash
   npm run db:init
   ```
6. Load data from JSON (adjust path if needed):
   ```bash
   npm run load:json
   ```
7. Start the API:
   ```bash
   npm run dev
   # or
   npm start
   ```

## API

- GET `/health` -> `{ status: 'ok' }`
- GET `/api/recipes?page=1&limit=10` -> paginated list sorted by rating desc
- GET `/api/recipes/search?calories=<=400&title=pie&rating=>=4.5` -> filtered list

## Schema

```sql
CREATE TABLE IF NOT EXISTS recipes (
  id SERIAL PRIMARY KEY,
  cuisine VARCHAR(255),
  title VARCHAR(255) NOT NULL,
  rating FLOAT,
  prep_time INTEGER,
  cook_time INTEGER,
  total_time INTEGER,
  description TEXT,
  nutrients JSONB,
  serves VARCHAR(255)
);
``` 