# Patient Care by Nurses

Patient Care is a React/Vite application with an Express, MongoDB, and Mongoose API.

## Project layout

```text
backend/
  config/          MongoDB connection
  controllers/     Auth, users, patients, and care-log request handlers
  middleware/      JWT authentication, role checks, and error responses
  models/          Mongoose User, Patient, and CareLog models
  routes/          API route definitions
  utils/           JWT helpers
  server.js        Express entry point
frontend/
  public/
  src/
  index.html
  package.json
  vite.config.js
```

The frontend is a standalone Vite app under `frontend/`, and the backend is a
standalone Node/Express app under `backend/`.

## Local setup

1. Install MongoDB locally or create a MongoDB Atlas database.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` and a
   long, private `JWT_SECRET`.
3. Install API dependencies and seed development data:

   ```sh
   npm --prefix backend install
   npm --prefix backend run seed
   ```

4. Start the API:

   ```sh
   npm --prefix backend run dev
   ```

5. In another terminal, start the frontend:

   ```sh
   npm --prefix frontend run dev
   ```

The Vite development server proxies `/api` requests to `http://localhost:5000`.
The health endpoint is `GET /api/health`.

## API

- `POST /api/auth/signup` and `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/users`
- `GET|POST /api/patients`, `GET /api/patients/:patientId`, and
  `PATCH /api/patients/:patientId` (Doctor only)
- `GET|POST /api/care-logs`

Protected endpoints require `Authorization: Bearer <token>`. Patient creation is
restricted to Doctor accounts. Nurse patient and care-log access is restricted
to records assigned to that nurse.

Public signup currently preserves the frontend's role selector, including
Doctor. For a deployed system, restrict Doctor account creation to an
administrator or another trusted provisioning process.

## Development seed accounts

Run `npm --prefix backend run seed`; the credentials and sample records are in
[DUMMY_DATA.md](./DUMMY_DATA.md). The seed is non-destructive and idempotent.
