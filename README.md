# Patient Care by Nurses

A web application for managing ward patients, reviewing vital signs, and
recording daily care reports. It is built with React and Vite on the frontend,
and Express, MongoDB, and Mongoose on the backend.

> **Important:** This project is a development/demo application, not a
> production clinical-record system. Do not enter real patient information until
> you have implemented appropriate security, privacy, access auditing, backups,
> and regulatory requirements for your environment. The app does not replace
> clinical judgement.

## Contents

- [Features](#features)
- [Roles and access](#roles-and-access)
- [Project structure](#project-structure)
- [Requirements](#requirements)
- [Local setup](#local-setup)
- [Using the application](#using-the-application)
- [Development seed data](#development-seed-data)
- [API reference](#api-reference)
- [Redux state and care supplies](#redux-state-and-care-supplies)
- [Scripts](#scripts)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)

## Features

- User signup and login with JWT-based authentication.
- Doctor and Nurse roles, with role and patient-assignment checks on the API.
- Doctor patient management:
  - Create a patient record.
  - Search the patient list by name, room, condition, diagnosis, assigned
    nurse, attending doctor, risk level, or status.
  - Browse results with pagination (10 rows per page in management).
  - Open patient details and edit demographics, diagnosis, assignments, risk,
    status, and care plan.
- Patient dashboard:
  - Overview cards for active patients, today's reports, follow-ups, and
    high-risk patients.
  - Search patients and browse cards with pagination (6 cards per page).
- Patient detail page:
  - Review the patient's care plan, assignments, current status, and latest
    vitals.
  - Review the patient's report timeline.
  - Add a new report with vital signs, care activities, notes, alert level, and
    doctor follow-up status.
- Care history with patient filtering and a chronological report timeline.
- A Redux Toolkit care-supplies basket with patient-linked requests saved by the API.
- MongoDB persistence for users, patients, and care reports.
- A development seed command to create demo accounts and sample records.

Patient keyword search, status/risk filters, and sorting are handled by the
API. Pagination is performed in the frontend over the matching result set.

## Current limitations

- Care reports can be created and viewed, but not edited or deleted.
- Patient deletion permanently deletes its linked care reports in the same
  MongoDB transaction.
- There is no user deletion, password reset, or in-app user administration
  workflow.
- Pagination is client-side; the API returns all results matching the
  authorized user's filters.

## Roles and access

| Action | Doctor | Nurse |
| --- | --- | --- |
| View dashboard and reports | All ward patients | Patients assigned to that nurse |
| Search and paginate dashboard patients | Yes | Yes, assigned patients only |
| Create or edit patient records | Yes | No |
| Permanently delete a patient and linked reports | Yes | No |
| View patient details | All patients | Assigned patients only |
| Add a patient care report | Yes | Assigned patients only |
| View patient-management directory | Yes | No |

Public signup lets registrants choose Nurse or Doctor. Doctor accounts have
access to all ward records, so restrict Doctor account provisioning before
using this app with real or sensitive patient data.

## Project structure

```text
patient-care-by-nurses/
├── backend/
│   ├── config/             MongoDB connection
│   ├── controllers/        Auth, user, patient, and care-log handlers
│   ├── middleware/         JWT auth, role checks, and error handling
│   ├── models/             User, Patient, and CareLog Mongoose models
│   ├── routes/             Express API routes
│   ├── utils/              JWT helper
│   ├── .env.example        Backend configuration template
│   ├── package.json
│   ├── seed.js             Non-destructive development data seed
│   └── server.js           Express entry point
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/            Hash routing, layouts, and route protection
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── careLogs/
│   │   │   └── patients/
│   │   └── shared/         Components, hooks, constants, and API client
│   ├── .env.example        Frontend API URL template
│   ├── index.html
│   ├── package.json
│   └── vite.config.js      Vite dev server and API proxy
├── .gitignore
├── DUMMY_DATA.md
└── README.md
```

The frontend uses hash routes, so application pages appear after `#` in the
address bar (for example `/#/dashboard`).

## Requirements

- Node.js 20.19 or newer (Node.js 22 LTS or newer recommended).
- npm.
- MongoDB Community Server running locally, or a MongoDB Atlas database.

## Local setup

### 1. Configure MongoDB and the API

From the repository root, copy the backend environment template:

```powershell
Copy-Item backend\.env.example backend\.env
```

Edit `backend\.env` and set:

- `MONGO_URI`: your MongoDB connection string.
- `JWT_SECRET`: a long, unique secret. Do not use the example placeholder.
- `PORT`: API port (defaults to `5000`).
- `CLIENT_ORIGIN`: frontend origin allowed by CORS (defaults to
  `http://localhost:5173`).

For local MongoDB, the example URI is:

```text
mongodb://127.0.0.1:27017/patient-care
```

For MongoDB Atlas, use the connection string provided by Atlas, ensure your
current IP is allowed in the cluster network settings, and URL-encode special
characters in the database username or password.

Install backend dependencies and add the sample records:

```powershell
Push-Location backend
npm install
npm run seed
Pop-Location
```

Start the API in its own terminal:

```powershell
Set-Location backend
npm run dev
```

The API connects to MongoDB before it starts listening. Keep this terminal
running.

### 2. Configure and start the frontend

The frontend defaults to the Vite `/api` proxy, so no frontend environment file
is needed for local development. The optional `frontend\.env.example` contains
`VITE_API_URL=/api`.

In another terminal, install dependencies and start Vite:

```powershell
Set-Location frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally
`http://localhost:5173`). The frontend proxies API requests to
`http://localhost:5000`.

### 3. Sign in

After running the seed command, use either development account:

| Role | Email | Password |
| --- | --- | --- |
| Doctor | `dr.smith@hospital.com` | `password123` |
| Nurse | `nurse.sarah@hospital.com` | `password123` |

Change these credentials before any shared or deployed use. Running the seed
command again resets the passwords for these two sample accounts to
`password123`.

## Using the application

### Sign up and log in

Use the Signup page to create an account with a name, email, password (at least
6 characters), and role. Use Login to return to an existing account. The
frontend stores the returned JWT session in browser local storage; use **Log
out** to remove it from this browser.

### Dashboard

The dashboard shows ward summary counts and patient cards. Search by patient
name, room, condition, diagnosis, assignment, risk, or status. Use **Previous**
and **Next** to browse the results. Nurses see only their assigned patients.
Select **Patient details** on a card to open that patient's record.

### Manage patients (Doctor)

Choose **Patients** in the navigation. Select **Add patient** to enter
demographics, condition, diagnosis, risk, current status, nurse and doctor
assignments, and care plan. Use the search field and page controls to find
existing records. Select a patient's name to open the detail page and **Edit
details** to make changes.

### Patient details and reports

Patient details include demographics, condition, diagnosis, risk, assignments,
care plan, latest vital signs, and report history.

- Doctors can edit patient details.
- Doctors can add reports for ward patients.
- Nurses can add reports only for patients assigned to them.
- Saving a report adds it to the timeline and updates the patient's current
  status and latest vitals.

A report captures recorded time, blood pressure, pulse, temperature, oxygen
saturation, alert level, medication, meals, hygiene, mobility, notes, and
whether doctor follow-up is needed. Temperature is entered in Fahrenheit in the
current form.

### Care log and history

Use **Care log** to create a report for an authorized patient. Use **History**
to review reports chronologically and filter by patient. Care report authorship
is recorded by the API based on the authenticated user; it is not trusted from
the browser request.

## Development seed data

The seed command creates or updates two sample users, adds one sample patient
if it is not already present, and adds one sample report if it is not already
present. It is non-destructive: it does not clear other database records.

```powershell
Set-Location backend
npm run seed
```

See [DUMMY_DATA.md](./DUMMY_DATA.md) for seed account details. The old
browser-local-storage demo seeder has been removed; demo data now belongs in
MongoDB.

## API reference

All paths are relative to the API origin, normally `http://localhost:5000`.

### Health

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | No | API status and MongoDB connection state |

### Authentication and users

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/signup` | No | Create an account and return a JWT session |
| `POST` | `/api/auth/login` | No | Verify credentials and return a JWT session |
| `GET` | `/api/auth/me` | Yes | Return the current account |
| `GET` | `/api/users` | Doctor | List users for patient assignment forms |

Signup expects JSON with `name`, `email`, `password`, and `role` (`Doctor` or
`Nurse`). Passwords are hashed by the API and are never returned in user
responses. Login expects `email` and `password`. Both endpoints return a
session with a JWT token and public user details.

Example login request:

```json
{
  "email": "dr.smith@hospital.com",
  "password": "password123"
}
```

### Patients

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/patients` | Yes | List authorized patients; supports `q`, `status`, `riskLevel`, `sortBy`, and `sortOrder` query parameters |
| `POST` | `/api/patients` | Doctor | Create a patient |
| `GET` | `/api/patients/:patientId` | Yes | Read an authorized patient |
| `PATCH` | `/api/patients/:patientId` | Doctor | Update editable patient details |
| `DELETE` | `/api/patients/:patientId` | Doctor | Permanently delete a patient and all linked care reports |

`q` searches patient name, room, condition, diagnosis, assigned nurse, attending
doctor, status, and risk level. `status` accepts `Stable`, `Needs review`, or
`Critical`; `riskLevel` accepts `Low`, `Moderate`, or `High`. `sortBy` accepts
`name`, `room`, `riskLevel`, `status`, `createdAt`, or `updatedAt`;
`sortOrder` accepts `asc` or `desc`.

Patient deletion uses a MongoDB transaction so the patient and linked reports
are removed together. The database must support transactions (a replica set or
MongoDB Atlas).

Patient records include `name`, `age`, `gender`, `room`, `condition`,
`diagnosis`, `riskLevel`, `status`, `assignedNurse`, `attendingDoctor`,
`carePlan`, and `lastVitals`.

### Care reports

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/care-logs` | Yes | List reports for authorized patients |
| `POST` | `/api/care-logs` | Yes | Add a report to an authorized patient's record |

### Care supplies

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/supplies/catalog` | Yes | List available care supplies |
| `GET` | `/api/supplies/requests` | Yes | List requests for patients assigned to the current nurse, or all requests for a doctor |
| `POST` | `/api/supplies/requests` | Yes | Submit a patient-linked supply request |
| `PATCH` | `/api/supplies/requests/:requestId` | Yes | Accept with patient consent or decline a pending request |
| `GET` | `/api/supplies/patients/:patientId/requests` | Yes | List a patient's requests for their profile |

Requests accept a `patientId` and an `items` array containing `supplyId` and
integer `quantity` values. Nurses can request supplies only for patients
assigned to them. The API validates item IDs and quantities before saving.
Acceptance uses `{ "decision": "Accepted", "patientConsent": true }` after
staff ask the patient or authorized representative. Declining uses
`{ "decision": "Declined" }`. The API records who made the decision and when.
Accepted requests appear on the patient detail page with itemized and total
demo INR estimates.

Example request body for a new report (the API fills in author fields):

```json
{
  "patientId": "PATIENT_MONGODB_OBJECT_ID",
  "recordedAt": "2026-01-01T10:00:00.000Z",
  "alertLevel": "Stable",
  "followUpNeeded": false,
  "vitals": {
    "bloodPressure": "120/80",
    "pulse": 72,
    "temperature": 98.6,
    "oxygen": 98
  },
  "activities": {
    "medication": "Medication administered",
    "meals": "Meal completed",
    "hygiene": "Assisted with hygiene",
    "mobility": "Walked with assistance"
  },
  "notes": "Patient comfortable; no new concerns."
}
```

Protected API requests require this header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Scripts

Run each command from its application directory.

### Frontend (`frontend/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production build in `frontend/dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

### Backend (`backend/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start/restart the API with Node watch mode |
| `npm start` | Start the API |
| `npm run seed` | Add or update the development seed records |
| `npm test` | Run backend unit tests |

## Configuration

### Backend environment (`backend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `MONGO_URI` | Yes | — | MongoDB connection string |
| `JWT_SECRET` | Yes | — | Secret used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | No | `12h` | Token lifetime |
| `PORT` | No | `5000` | API listening port |
| `CLIENT_ORIGIN` | No | `http://localhost:5173` | Allowed browser origin for CORS |

### Frontend environment (`frontend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `/api` | API base URL used by the frontend |

Do not commit either `.env` file. The `.env.example` files contain placeholders,
not deployable secrets.

## Deployment notes

The repository does not include production hosting or database migration
configuration. For a deployment, build the frontend and host its static output
from `frontend/dist/`, run the backend as a separate service, and configure
`VITE_API_URL` to point to the deployed API. Set `CLIENT_ORIGIN` to the exact
frontend origin and configure a production MongoDB URI and strong secrets. Do
not run the development seed command in production. Public signup currently
allows anyone to choose Doctor, which grants access to all ward records; add
controlled Doctor provisioning before using this app with real or sensitive
patient data. Never expose database credentials.

## Redux state and care supplies

Redux Toolkit is configured in `frontend/src/app/store.js` and provided around
the React app in `frontend/src/app/App.jsx`.

- `auth` stores the current session, user list, loading state, and login errors.
  Async thunks call the existing auth service and shared API helper. `useAuth`
  remains the feature-facing hook, so pages do not need to know Redux details.
- `careSupplies` stores the selected patient and basket item IDs/quantities.
  The basket is in-memory and clears on logout. Submitting it calls the API,
  which validates authorization and persists a supply request in MongoDB.
  Staff can accept requests after confirming patient or representative consent,
  or decline them. Accepted requests appear on the patient profile with an
  estimated bill. Catalogue prices are demo INR estimates, not hospital charges.

To follow the flow, read `authSlice.js`, then `careSuppliesSlice.js`, then
`CareSuppliesPage.jsx`. The corresponding request API lives in
`backend/controllers/supplyController.js` and `backend/models/SupplyRequest.js`.

## Troubleshooting

- **API exits with `MONGO_URI is required` or `JWT_SECRET is required`:**
  check that `backend/.env` exists and has both values.
- **MongoDB connection fails:** ensure MongoDB is running, verify the URI and
  credentials, and check Atlas network access if using Atlas.
- **The UI says it cannot reach the server:** keep the backend running and
  check that it is listening on port `5000`; keep the frontend Vite server
  running separately.
- **CORS errors:** set `CLIENT_ORIGIN` to the exact frontend origin, including
  port, then restart the backend.
- **A Nurse cannot find a patient:** the Nurse can only access records whose
  `assignedNurse` matches that user's name.
- **Doctor assignment lists are empty:** register at least one Nurse and one
  Doctor, then reload the Doctor's page.
- **Demo login fails:** run `npm run seed` from `backend/` and use the exact
  sample email and password listed above.
