export const seedDummyData = () => {
  const USERS_KEY = "patient-care-users";
  const PATIENTS_KEY = "patient-care-patients";
  const CARE_LOGS_KEY = "patient-care-logs";

  const dummyUsers = [
    {
      id: "user-doc-001",
      email: "dr.smith@hospital.com",
      name: "Dr. Smith",
      role: "Doctor",
      password: "password123",
    },
    {
      id: "user-doc-002",
      email: "dr.johnson@hospital.com",
      name: "Dr. Johnson",
      role: "Doctor",
      password: "password123",
    },
    {
      id: "user-nurse-001",
      email: "nurse.sarah@hospital.com",
      name: "Sarah Williams",
      role: "Nurse",
      password: "password123",
    },
    {
      id: "user-nurse-002",
      email: "nurse.james@hospital.com",
      name: "James Brown",
      role: "Nurse",
      password: "password123",
    },
    {
      id: "user-nurse-003",
      email: "nurse.emily@hospital.com",
      name: "Emily Davis",
      role: "Nurse",
      password: "password123",
    },
  ];

  const dummyPatients = [
    {
      id: "patient-2501",
      name: "John Martinez",
      age: 65,
      gender: "Male",
      room: "101",
      condition: "Hypertension",
      diagnosis: "Essential Hypertension",
      riskLevel: "Moderate",
      status: "Stable",
      assignedNurse: "Sarah Williams",
      attendingDoctor: "Dr. Smith",
      carePlan: "Daily blood pressure monitoring, medication compliance, low sodium diet",
      lastVitals: {
        bloodPressure: "138/85",
        temperature: 98.6,
        pulse: 72,
        oxygen: 98,
      },
    },
    {
      id: "patient-2502",
      name: "Margaret Thompson",
      age: 78,
      gender: "Female",
      room: "102",
      condition: "Type 2 Diabetes",
      diagnosis: "Diabetes Mellitus Type 2",
      riskLevel: "High",
      status: "Needs review",
      assignedNurse: "James Brown",
      attendingDoctor: "Dr. Johnson",
      carePlan: "Blood glucose monitoring 4x daily, insulin therapy, dietary management",
      lastVitals: {
        bloodPressure: "142/88",
        temperature: 99.1,
        pulse: 78,
        oxygen: 96,
      },
    },
    {
      id: "patient-2503",
      name: "Robert Wilson",
      age: 52,
      gender: "Male",
      room: "103",
      condition: "Post-operative recovery",
      diagnosis: "Appendectomy - Post-op Day 3",
      riskLevel: "Low",
      status: "Stable",
      assignedNurse: "Emily Davis",
      attendingDoctor: "Dr. Smith",
      carePlan: "Wound care, pain management, physical therapy initiation",
      lastVitals: {
        bloodPressure: "128/80",
        temperature: 98.4,
        pulse: 68,
        oxygen: 99,
      },
    },
    {
      id: "patient-2504",
      name: "Patricia Anderson",
      age: 71,
      gender: "Female",
      room: "104",
      condition: "Congestive Heart Failure",
      diagnosis: "CHF - NYHA Class III",
      riskLevel: "High",
      status: "Critical",
      assignedNurse: "Sarah Williams",
      attendingDoctor: "Dr. Johnson",
      carePlan: "Continuous cardiac monitoring, diuretic therapy, sodium restriction, daily weights",
      lastVitals: {
        bloodPressure: "145/92",
        temperature: 98.8,
        pulse: 88,
        oxygen: 94,
      },
    },
    {
      id: "patient-2505",
      name: "Michael Chen",
      age: 45,
      gender: "Male",
      room: "105",
      condition: "Pneumonia",
      diagnosis: "Community-acquired Pneumonia",
      riskLevel: "Moderate",
      status: "Stable",
      assignedNurse: "James Brown",
      attendingDoctor: "Dr. Smith",
      carePlan: "Antibiotic therapy, respiratory support, chest physiotherapy",
      lastVitals: {
        bloodPressure: "130/82",
        temperature: 99.5,
        pulse: 82,
        oxygen: 95,
      },
    },
  ];

  const now = new Date();
  const dummyCareLogs = [
    {
      id: "log-3001",
      patientId: "patient-2501",
      recordedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
      alertLevel: "Stable",
      followUpNeeded: false,
      vitals: {
        bloodPressure: "138/85",
        temperature: 98.6,
        pulse: 72,
        oxygen: 98,
      },
      activities: {
        hygiene: "Assisted bath completed",
        meals: "Full diet consumed",
        medication: "Lisinopril 10mg taken",
        mobility: "Ambulating independently",
      },
      notes: "Patient feeling well, no complaints. BP stable.",
      authorName: "Sarah Williams",
      authorRole: "Nurse",
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "log-3002",
      patientId: "patient-2502",
      recordedAt: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
      alertLevel: "Needs review",
      followUpNeeded: true,
      vitals: {
        bloodPressure: "145/90",
        temperature: 99.1,
        pulse: 78,
        oxygen: 96,
      },
      activities: {
        hygiene: "Self-care with assistance",
        meals: "Light diet, 60% consumed",
        medication: "Insulin 20 units given",
        mobility: "Limited, with walker",
      },
      notes: "Blood glucose readings elevated (285-310 mg/dL). May need medication adjustment.",
      authorName: "James Brown",
      authorRole: "Nurse",
      createdAt: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "log-3003",
      patientId: "patient-2503",
      recordedAt: new Date(now.getTime() - 6 * 60 * 60 * 1000).toISOString(),
      alertLevel: "Stable",
      followUpNeeded: false,
      vitals: {
        bloodPressure: "128/80",
        temperature: 98.4,
        pulse: 68,
        oxygen: 99,
      },
      activities: {
        hygiene: "Wound dressing changed",
        meals: "Full diet tolerated",
        medication: "Amoxicillin 500mg given",
        mobility: "Ambulating with assistance",
      },
      notes: "Surgical site healing well, no signs of infection. Pain controlled with acetaminophen.",
      authorName: "Emily Davis",
      authorRole: "Nurse",
      createdAt: new Date(now.getTime() - 6 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "log-3004",
      patientId: "patient-2504",
      recordedAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
      alertLevel: "Critical",
      followUpNeeded: true,
      vitals: {
        bloodPressure: "148/95",
        temperature: 98.8,
        pulse: 92,
        oxygen: 93,
      },
      activities: {
        hygiene: "Assistance required",
        meals: "Reduced intake, dyspneic during meals",
        medication: "Diuretics and cardioactive drugs given",
        mobility: "Bedbound due to dyspnea",
      },
      notes: "Patient experiencing increased dyspnea. Oxygen saturation dropped to 93%. Doctor notified. Recommend urgent assessment.",
      authorName: "Sarah Williams",
      authorRole: "Nurse",
      createdAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "log-3005",
      patientId: "patient-2505",
      recordedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
      alertLevel: "Stable",
      followUpNeeded: false,
      vitals: {
        bloodPressure: "130/82",
        temperature: 99.2,
        pulse: 80,
        oxygen: 96,
      },
      activities: {
        hygiene: "Self-care with minimal assistance",
        meals: "Regular diet, good appetite",
        medication: "Azithromycin 500mg given",
        mobility: "Ambulating in room",
      },
      notes: "Fever trending down. Respiratory symptoms improving. Continue current antibiotic regimen.",
      authorName: "James Brown",
      authorRole: "Nurse",
      createdAt: new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
    },
  ];

  localStorage.setItem(USERS_KEY, JSON.stringify(dummyUsers));
  localStorage.setItem(PATIENTS_KEY, JSON.stringify(dummyPatients));
  localStorage.setItem(CARE_LOGS_KEY, JSON.stringify(dummyCareLogs));

  console.log("✓ Dummy data seeded successfully!");
  console.log(`✓ ${dummyUsers.length} users created`);
  console.log(`✓ ${dummyPatients.length} patients created`);
  console.log(`✓ ${dummyCareLogs.length} care logs created`);
};

export const clearAllData = () => {
  const keys = [
    "patient-care-users",
    "patient-care-patients",
    "patient-care-logs",
    "patient-care-session",
  ];
  keys.forEach((key) => localStorage.removeItem(key));
  console.log("✓ All data cleared!");
};
