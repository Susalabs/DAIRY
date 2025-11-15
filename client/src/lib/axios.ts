import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { useAuthStore } from "../stores/auth";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "https://suvandairy.onrender.com/api",
  withCredentials: true, // refresh token likely as httpOnly cookie
});

// Attach access token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers = config.headers ?? {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 -> try refresh once then retry
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (v: any) => void;
  reject: (e: any) => void;
  config: AxiosRequestConfig;
}> = [];

const flushQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((p) => {
    if (error) p.reject(error);
    else {
      if (token) {
        p.config.headers = p.config.headers ?? {};
        (p.config.headers as any).Authorization = `Bearer ${token}`;
      }
      p.resolve(api(p.config));
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config!;
    const status = error.response?.status;

    if (status === 401 && !(original as any)._retry) {
      (original as any)._retry = true;

      const store = useAuthStore.getState();

      if (isRefreshing) {
        // queue while refresh in progress
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject, config: original });
        });
      }

      isRefreshing = true;
      try {
        const refreshRes = await axios.post(
          `${api.defaults.baseURL}/admin/refresh`,
          {},
          { withCredentials: true }
        );
        // backend should return new access token + maybe admin
        const newToken = (refreshRes.data as any)?.accessToken as string;
        const newAdmin = (refreshRes.data as any)?.admin ?? store.admin;

        if (!newToken) throw new Error("No accessToken from refresh");

        useAuthStore.getState().setAuth({
          accessToken: newToken,
          admin: newAdmin,
        });

        flushQueue(null, newToken);
        return api(original);
      } catch (e) {
        useAuthStore.getState().clearAuth();
        flushQueue(e, null);
        // optional: redirect to login
        window.location.href = "/login";
        return Promise.reject(e);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
