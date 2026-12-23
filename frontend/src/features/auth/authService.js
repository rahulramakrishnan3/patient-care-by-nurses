import { apiRequest } from "../../shared/services/api.js";

const SESSION_KEY = "patient-care-session";

function readSession() {
  try {
    const session = window.localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  } catch {
    return null;
  }
}

export const authService = {
  getSession() {
    return readSession();
  },

  async login(credentials) {
    const session = await apiRequest("/auth/login", {
      body: JSON.stringify(credentials),
      method: "POST",
    });
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  },

  logout() {
    window.localStorage.removeItem(SESSION_KEY);
  },

  async signup(payload) {
    const session = await apiRequest("/auth/signup", {
      body: JSON.stringify(payload),
      method: "POST",
    });
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  },
};
