import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { signup } from "../controllers/authController.js";
import { User } from "../models/User.js";

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("public signup creates Doctor and Nurse roles", async (context) => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-only-jwt-secret";
  const create = context.mock.method(User, "create", async (details) => ({
    id: "507f1f77bcf86cd799439011",
    toJSON() {
      return {
        email: details.email,
        id: this.id,
        name: details.name,
        role: details.role,
      };
    },
  }));

  try {
    for (const role of ["Doctor", "Nurse"]) {
      const response = createResponse();
      await signup(
        {
          body: {
            email: `${role.toLowerCase()}@example.test`,
            name: `Test ${role}`,
            password: "test-password",
            role,
          },
        },
        response,
        (error) => {
          throw error;
        },
      );

      assert.equal(response.statusCode, 201);
      assert.equal(response.body.user.role, role);
    }

    assert.deepEqual(
      create.mock.calls.map((call) => call.arguments[0].role),
      ["Doctor", "Nurse"],
    );
  } finally {
    create.mock.restore();
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  }
});
