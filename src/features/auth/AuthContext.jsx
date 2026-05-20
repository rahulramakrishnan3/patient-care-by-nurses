import { useMemo, useState } from "react";
import { AuthContext } from "./authContext.js";
import { authService } from "./authService.js";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => authService.getSession());

  const value = useMemo(
    () => ({
      login(credentials) {
        const nextSession = authService.login(credentials);
        setSession(nextSession);
        return nextSession;
      },
      logout() {
        authService.logout();
        setSession(null);
      },
      signup(payload) {
        const nextSession = authService.signup(payload);
        setSession(nextSession);
        return nextSession;
      },
      token: session?.token ?? null,
      user: session?.user ?? null,
    }),
    [session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
