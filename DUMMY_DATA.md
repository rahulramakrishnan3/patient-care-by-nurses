# Dummy Data for Testing

This application includes test data generation capabilities to help with development and testing.

## Quick Start

1. **On the login page**, click the "📋 Seed demo data" button under "For testing"
2. Wait for the confirmation dialog and click OK
3. The app will populate with sample users, patients, and care logs
4. Login with the demo credentials provided

## Demo Credentials

After seeding, you can login with any of these accounts:

### Doctors

- **Email:** `dr.smith@hospital.com`
- **Password:** `password123`

Or

- **Email:** `dr.johnson@hospital.com`
- **Password:** `password123`

### Nurses

- **Email:** `nurse.sarah@hospital.com`
- **Password:** `password123`

- **Email:** `nurse.james@hospital.com`
- **Password:** `password123`

- **Email:** `nurse.emily@hospital.com`
- **Password:** `password123`

## Seeded Data

### Users (5 total)

- 2 Doctors with full patient management access
- 3 Nurses with patient-specific views

### Patients (5 total)

- **John Martinez** (Room 101) - Hypertension, Moderate risk
- **Margaret Thompson** (Room 102) - Type 2 Diabetes, High risk
- **Robert Wilson** (Room 103) - Post-operative, Low risk
- **Patricia Anderson** (Room 104) - CHF, Critical
- **Michael Chen** (Room 105) - Pneumonia, Moderate risk

Each patient includes:

- Demographics (age, gender, room assignment)
- Clinical info (diagnosis, condition, care plan)
- Current vital signs
- Assigned nurse and attending doctor

### Care Logs (5 total)

- Historical logs with various alert levels (Stable, Needs Review, Critical)
- Sample vitals, activities, and notes
- Associated with different patients and nurses

## Clearing Data

Click the "🗑️ Clear all data" button on the login page to remove all seeded data. This will also clear any manually entered data.

## Technical Details

- All data is stored in browser localStorage
- Seeding is non-destructive - running it again will add duplicate data
- For a fresh start, clear all data first, then reseed
- Demo users are marked as demo accounts to facilitate testing

## Programmatic Access

You can also seed data programmatically:

```javascript
import { seedDummyData, clearAllData } from "./shared/utils/seedData.js";

// Seed dummy data
seedDummyData();

// Clear all data
clearAllData();
```
