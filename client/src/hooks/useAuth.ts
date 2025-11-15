import { useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { login as loginApi, me as meApi, logout as logoutApi } from "../services/authService";
import { useAuthStore } from "../stores/auth";

export function useAuth() {
  const navigate = useNavigate();
  const { admin, accessToken, setAuth, clearAuth, isLoading, setLoading, hydrateFromStorage } =
    useAuthStore();

  useEffect(() => {
    hydrateFromStorage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await loginApi(email, password);
      setAuth({ accessToken: res.accessToken, admin: res.admin });
      navigate("/admin", { replace: true });
    } finally {
      setLoading(false);
    }
  }, [navigate, setAuth, setLoading]);

  const fetchMe = useCallback(async () => {
    if (!accessToken) return;
    try {
      const user = await meApi();
      setAuth({ accessToken, admin: user });
    } catch {}
  }, [accessToken, setAuth]);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch {}
    clearAuth();
    navigate("/login", { replace: true });
  }, [clearAuth, navigate]);

  return { admin, accessToken, isLoading, login, fetchMe, logout };
}
