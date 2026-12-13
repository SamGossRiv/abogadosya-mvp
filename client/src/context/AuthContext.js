import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as SecureStore from "expo-secure-store";
import { AuthAPI } from "../api/endpoints";
import { setToken, setUnauthorizedHandler } from "../api/client";

const TOKEN_KEY = "abogadosya_token";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  const logout = useCallback(async () => {
    setToken(null);
    setUser(null);
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } catch {}
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    (async () => {
      try {
        const saved = await SecureStore.getItemAsync(TOKEN_KEY);
        if (saved) {
          setToken(saved);
          setUser(await AuthAPI.me()); // GET /auth/me
        }
      } catch {
        setToken(null);
      } finally {
        setBooting(false);
      }
    })();
  }, [logout]);

  const login = useCallback(async (username, password) => {
    const data = await AuthAPI.login(username, password);
    setToken(data.access_token);
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, data.access_token);
    } catch {}
    setUser(data.usuario);
    return data.usuario;
  }, []);

  const updateUser = useCallback(
    (patch) => setUser((u) => (u ? { ...u, ...patch } : u)),
    [],
  );

  const value = useMemo(
    () => ({ user, booting, login, logout, updateUser }),
    [user, booting, login, logout, updateUser],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
