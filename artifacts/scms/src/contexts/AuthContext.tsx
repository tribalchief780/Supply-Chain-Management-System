import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useGetCurrentUser, useLogin, useLogout } from "@workspace/api-client-react";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { useLocation } from "wouter";

const TOKEN_KEY = "scms_auth_token";

// Set up token getter immediately on module load
setAuthTokenGetter(() => localStorage.getItem(TOKEN_KEY));

interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "dealer" | "client";
  phone?: string | null;
  company?: string | null;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [, navigate] = useLocation();
  const [hasToken, setHasToken] = useState(() => !!localStorage.getItem(TOKEN_KEY));

  const { data: user, isLoading } = useGetCurrentUser({
    query: {
      retry: false,
      enabled: hasToken,
    },
  });

  const loginMutation = useLogin();
  const logoutMutation = useLogout();

  const login = async (email: string, password: string) => {
    const result = await loginMutation.mutateAsync({ data: { email, password } });
    // Store token for header-based auth (works in all iframe/proxy contexts)
    localStorage.setItem(TOKEN_KEY, result.token);
    setHasToken(true);

    const role = result.user.role;
    if (role === "admin") navigate("/admin/dashboard");
    else if (role === "dealer") navigate("/dealer/dashboard");
    else navigate("/client/dashboard");
  };

  const logout = async () => {
    try {
      await logoutMutation.mutateAsync({});
    } catch {
      // ignore logout errors
    }
    localStorage.removeItem(TOKEN_KEY);
    setHasToken(false);
    navigate("/login");
    window.location.reload();
  };

  return (
    <AuthContext.Provider value={{ user: user ?? null, isLoading: hasToken && isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
