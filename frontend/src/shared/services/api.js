const SESSION_KEY = "patient-care-session";
const API_URL = import.meta.env.VITE_API_URL || "/api";

export async function apiRequest(path, options = {}) {
  const session = readSession();
  const headers = new Headers(options.headers || {});
  headers.set("Accept", "application/json");

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (session?.token) {
    headers.set("Authorization", `Bearer ${session.token}`);
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("Unable to reach the server. Check that the backend is running.");
  }

  if (
    response.status === 401 &&
    session?.token &&
    path !== "/auth/login" &&
    path !== "/auth/signup"
  ) {
    window.dispatchEvent(
      new CustomEvent("patient-care:unauthorized", {
        detail: { token: session.token },
      }),
    );
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(
      body.message || `Request failed with status ${response.status}.`,
    );
    error.status = response.status;
    throw error;
  }

  return body;
}

function readSession() {
  try {
    const stored = window.localStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}
