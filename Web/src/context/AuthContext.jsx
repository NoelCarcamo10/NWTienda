import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getProfileRequest,
  loginRequest,
  registerRequest,
} from "../api/authApi.js";
import { getStoredToken, setStoredToken } from "../api/client.js";
import { AuthContext } from "./useAuth.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  const loadProfile = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    setLoading(true);
    try {
      const profile = await getProfileRequest();
      setUser(profile);
      return profile;
    } catch {
      setStoredToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      return undefined;
    }

    let cancelled = false;
    getProfileRequest()
      .then((profile) => {
        if (!cancelled) {
          setUser(profile);
        }
      })
      .catch(() => {
        setStoredToken(null);
        if (!cancelled) {
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (credentials) => {
      const session = await loginRequest(credentials);
      setStoredToken(session.accessToken);
      const profile = await loadProfile();
      return profile ?? session.user;
    },
    [loadProfile]
  );

  const register = useCallback(
    async (payload) => {
      await registerRequest(payload);
      return login({
        email: payload.email,
        password: payload.password,
      });
    },
    [login]
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
  }, []);

  const hasPermission = useCallback(
    (permissionKey) => {
      if (!user) return false;
      return (
        Array.isArray(user.permissions) &&
        user.permissions.includes(permissionKey)
      );
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshProfile: loadProfile,
      hasPermission,
    }),
    [user, loading, login, register, logout, loadProfile, hasPermission]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
