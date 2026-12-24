import { useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContext.js";
import { authService } from "./authService.js";
import { apiRequest } from "../../shared/services/api.js";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => authService.getSession());
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const handleUnauthorized = (event) => {
      const expiredToken = event.detail?.token;
      if (!expiredToken || authService.getSession()?.token !== expiredToken) {
        return;
      }

      authService.logout();
      setSession((current) =>
        current?.token === expiredToken ? null : current,
      );
      setUsers([]);
    };

    window.addEventListener("patient-care:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("patient-care:unauthorized", handleUnauthorized);
  }, []);

  useEffect(() => {
    const token = session?.token;
    if (!token) return undefined;
    let active = true;
    apiRequest("/auth/me")
      .then(({ user }) => {
        if (active) {
          setSession((current) => {
            if (current?.token !== token) return current;
            const nextSession = { ...current, user };
            window.localStorage.setItem(
              "patient-care-session",
              JSON.stringify(nextSession),
            );
            return nextSession;
          });
          return user.role === "Doctor" ? apiRequest("/users") : { users: [] };
        }
        return { users: [] };
      })
      .then(({ users: nextUsers }) => {
        if (active) setUsers(nextUsers);
      })
      .catch((error) => {
        if (active) {
          if (error.status === 401) {
            authService.logout();
            setSession(null);
          }
          setUsers([]);
        }
      });

    return () => {
      active = false;
    };
  }, [session?.token]);

  const value = useMemo(
    () => ({
      async login(credentials) {
        const nextSession = await authService.login(credentials);
        setSession(nextSession);
        return nextSession;
      },
      logout() {
        authService.logout();
        setSession(null);
        setUsers([]);
      },
      async signup(payload) {
        const nextSession = await authService.signup(payload);
        setSession(nextSession);
        setUsers([]);
        return nextSession;
      },
      token: session?.token ?? null,
      user: session?.user ?? null,
      users,
    }),
    [session, users],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
