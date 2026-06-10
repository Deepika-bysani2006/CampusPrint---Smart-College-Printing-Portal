import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ user: null, shop: null, loading: true });

  useEffect(() => {
    api.get("/auth/me")
      .then(({ data }) => setSession({ user: data.user, shop: data.shop, loading: false }))
      .catch(() => setSession({ user: null, shop: null, loading: false }));
  }, []);

  const value = useMemo(() => ({
    ...session,
    setSession,
    login(data) {
      localStorage.setItem("campusprint_token", data.token);
      setSession({ user: data.user, shop: data.shop || null, loading: false });
    },
    logout() {
      localStorage.removeItem("campusprint_token");
      setSession({ user: null, shop: null, loading: false });
    }
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
