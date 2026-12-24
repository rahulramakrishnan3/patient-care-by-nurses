import assert from "node:assert/strict";
import test from "node:test";
import { buildPatientQueryOptions } from "../utils/patientQuery.js";

test("patient search is escaped and remains scoped to the signed-in nurse", () => {
  const options = buildPatientQueryOptions(
    { q: "Room.*" },
    { name: "Nurse Sarah", role: "Nurse" },
  );

  assert.equal(options.query.assignedNurse, "Nurse Sarah");
  assert.equal(options.query.$or[0].name.test("Patient in Room.*"), true);
  assert.equal(options.query.$or[0].name.test("Patient in Room 101"), false);
});

test("patient filters and sorting use validated values", () => {
  const options = buildPatientQueryOptions(
    {
      riskLevel: "High",
      sortBy: "updatedAt",
      sortOrder: "desc",
      status: "Critical",
    },
    { role: "Doctor" },
  );

  assert.deepEqual(options.query, {
    riskLevel: "High",
    status: "Critical",
  });
  assert.deepEqual(options.sort, { _id: 1, updatedAt: -1 });
});

test("invalid patient query values are rejected", () => {
  assert.match(
    buildPatientQueryOptions({ status: "Unknown" }, { role: "Doctor" }).error,
    /status filter/,
  );
  assert.match(
    buildPatientQueryOptions({ sortBy: "password" }, { role: "Doctor" }).error,
    /sort field/,
  );
  assert.match(
    buildPatientQueryOptions({ q: "x".repeat(101) }, { role: "Doctor" }).error,
    /100 characters/,
  );
});
