import { ROLES } from "../../shared/constants/roles.js";
import { createId } from "../../shared/utils/id.js";

const USERS_KEY = "patient-care-users";
const SESSION_KEY = "patient-care-session";

const defaultUsers = [
  {
    email: "doctor@care.local",
    id: "user-doctor-demo",
    name: "Dr. Asha Mehta",
    password: "Doctor@123",
    role: ROLES.DOCTOR,
  },
  {
    email: "nurse@care.local",
    id: "user-nurse-demo",
    name: "Nisha Rao",
    password: "Nurse@123",
    role: ROLES.NURSE,
  },
];

function readJson(key, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function getUsers() {
  const users = readJson(USERS_KEY, null);

  if (users?.length) {
    return users;
  }

  writeJson(USERS_KEY, defaultUsers);
  return defaultUsers;
}

function publicUser(user) {
  return {
    email: user.email,
    id: user.id,
    name: user.name,
    role: user.role,
  };
}

function encodePart(value) {
  return window.btoa(JSON.stringify(value)).replaceAll("=", "");
}

function createDemoJwt(user) {
  const now = Date.now();
  const header = { alg: "HS256", typ: "JWT" };
  const payload = {
    email: user.email,
    exp: now + 1000 * 60 * 60 * 12,
    iat: now,
    name: user.name,
    role: user.role,
    sub: user.id,
  };

  return `${encodePart(header)}.${encodePart(payload)}.demo-signature`;
}

function saveSession(user) {
  const session = {
    token: createDemoJwt(user),
    user: publicUser(user),
  };

  writeJson(SESSION_KEY, session);
  return session;
}

export const authService = {
  getSession() {
    return readJson(SESSION_KEY, null);
  },

  login({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = getUsers().find(
      (item) => item.email === normalizedEmail && item.password === password,
    );

    if (!user) {
      throw new Error("Invalid email or password.");
    }

    return saveSession(user);
  },

  logout() {
    window.localStorage.removeItem(SESSION_KEY);
  },

  signup({ email, name, password, role }) {
    const normalizedEmail = email.trim().toLowerCase();
    const users = getUsers();

    if (users.some((user) => user.email === normalizedEmail)) {
      throw new Error("An account already exists for this email.");
    }

    const newUser = {
      email: normalizedEmail,
      id: createId("user"),
      name: name.trim(),
      password,
      role,
    };

    writeJson(USERS_KEY, [...users, newUser]);
    return saveSession(newUser);
  },
};
