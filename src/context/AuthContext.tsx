import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";

import { getMe } from "../api/authApi";
import type { User } from "../types";

interface AuthContextType {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean; // true while we re-check the saved login on page load
  login: (token: string, userData: User) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

const AuthProvider = ({ children }: AuthProviderProps) => {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token"),
  );

  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [loading, setLoading] = useState<boolean>(
    !!localStorage.getItem("token"),
  );

  const login = (token: string, userData: User) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setToken(token);
    setUser(userData);
  };

  // useCallback keeps the same function between renders, so pages can use it in useEffect.
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  // Loads the latest user from the backend (role or approval may have changed).
  const refreshUser = useCallback(async () => {
    try {
      const response = await getMe();
      localStorage.setItem("user", JSON.stringify(response.data));
      setUser(response.data);
    } catch {
      logout();
    }
  }, [logout]);

  // On page load: if a token is saved, check it is still valid.
  useEffect(() => {
    if (!localStorage.getItem("token")) return;

    const checkSavedLogin = async () => {
      try {
        const response = await getMe();
        localStorage.setItem("user", JSON.stringify(response.data));
        setUser(response.data);
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    checkSavedLogin();
  }, [logout]);

  const value: AuthContextType = {
    token,
    user,
    isAuthenticated: !!token && !!user,
    loading,
    login,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export { AuthProvider, useAuth };
