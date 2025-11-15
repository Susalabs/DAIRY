import api from "../lib/axios";
import type { AdminUser } from "../stores/auth";

export type LoginResponse = {
  message: string;
  accessToken: string;
  admin: AdminUser;
};

export async function login(email: string, password: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>("/admin/login", { email, password });
  return data;
}

export async function me(): Promise<AdminUser> {
  const { data } = await api.get<{ admin: AdminUser }>("/admin/me");
  return (data as any).admin ?? data;
}

export async function logout(): Promise<void> {
  await api.post("/admin/logout");
}
