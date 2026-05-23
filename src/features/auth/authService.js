import { createId } from "../../shared/utils/id.js";

const USERS_KEY = "patient-care-users";
const SESSION_KEY = "patient-care-session";
const LEGACY_DEMO_USER_IDS = new Set(["user-doctor-demo", "user-nurse-demo"]);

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
  const users = readJson(USERS_KEY, []);
  const dynamicUsers = users.filter((user) => !LEGACY_DEMO_USER_IDS.has(user.id));

  if (dynamicUsers.length !== users.length) {
    writeJson(USERS_KEY, dynamicUsers);
  }

  return dynamicUsers;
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

function createLocalJwt(user) {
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

  return `${encodePart(header)}.${encodePart(payload)}.local-signature`;
}

function saveSession(user) {
  const session = {
    token: createLocalJwt(user),
    user: publicUser(user),
  };

  writeJson(SESSION_KEY, session);
  return session;
}

export const authService = {
  getUsers() {
    return getUsers().map(publicUser);
  },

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
