import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";

const AuthContext = createContext({ user: null, setUser: () => {} });

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  // null = checking, false = not authenticated, object = authenticated
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Only owner pages need a session; skip the 401 round-trips for public visitors.
    if (!window.location.pathname.startsWith("/owner")) {
      setUser(false);
      return;
    }
    api
      .get("/auth/me")
      .then(({ data }) => setUser(data))
      .catch(() => {
        api
          .post("/auth/refresh")
          .then(() => api.get("/auth/me").then(({ data }) => setUser(data)))
          .catch(() => setUser(false));
      });
  }, []);

  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>;
}
