import { apiRequest, tokenStore } from "./client";

export type AuthTokens = {
  accessToken: string; refreshToken: string; tokenType: string;
  expiresInSeconds: number; userId: string; role: string;
};
export type AdminProfile = {
  id: string; login: string; firstName: string; lastName: string; role: string; createdAt: string;
};

export async function login(login: string, password: string) {
  const tokens = await apiRequest<AuthTokens>("/auth/login", {
    method: "POST", body: JSON.stringify({ login, password }),
  });
  if (tokens.role !== "ADMIN") throw new Error("У этой учётной записи нет прав администратора.");
  tokenStore.save(tokens);
  return tokens;
}
export function getCurrentUser() { return apiRequest<AdminProfile>("/auth/me"); }
export function logout() { tokenStore.clear(); }
