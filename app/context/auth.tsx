import * as React from "react";

export type Role = "admin" | "patient" | "physician";
type AuthState = { role: Role; patientId?: string; physicianId?: string };

const AuthCtx = React.createContext<{
    auth: AuthState;
    setAuth: React.Dispatch<React.SetStateAction<AuthState>>;
    isLoggedIn: boolean;
} | null>(null);

const KEY = "auth:v1";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = React.useState<AuthState>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || "") as AuthState }
    catch { return { role: "admin" } }
  });

  React.useEffect(() => { localStorage.setItem(KEY, JSON.stringify(auth)); }, [auth]);

  const isLoggedIn = !!auth.role;
  return <AuthCtx.Provider value={{ auth, setAuth, isLoggedIn }}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
