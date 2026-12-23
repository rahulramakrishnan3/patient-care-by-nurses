# Development Seed Data

The backend seed command adds a sample doctor, nurse, patient, and care log to
MongoDB. It is safe to run more than once and does not delete existing records.

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `MONGO_URI` and a private `JWT_SECRET`.
3. From the repository root, run `npm --prefix backend install`.
4. Run `npm --prefix backend run seed`.

Sample login accounts:

- Doctor: `dr.smith@hospital.com` / `password123`
- Nurse: `nurse.sarah@hospital.com` / `password123`

These are development-only credentials. Do not use them in a deployed
environment.
