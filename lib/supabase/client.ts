import type { NexoSyncKey } from "./sync-keys";
export { NEXO_SYNC_KEYS, type NexoSyncKey } from "./sync-keys";

/**
 * Cliente do NEXO para suas rotas seguras de autenticação e sincronização.
 * Os tokens Supabase permanecem em cookies HttpOnly no servidor.
 */
export type NexoSession = {
  user: { id: string; email?: string; user_metadata?: Record<string, unknown> };
  expires_at: number;
};

export type RemoteCollection = {
  data_key: string;
  payload: unknown;
  revision: number;
  updated_at: string;
};

async function request<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    credentials: "same-origin",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Não foi possível concluir a solicitação.");
  return data as T;
}

export async function getCurrentSession(): Promise<NexoSession | null> {
  const result = await request<{ session: NexoSession | null }>("/api/auth");
  return result.session;
}

export async function signInWithPassword(email: string, password: string) {
  const result = await request<{ session: NexoSession }>("/api/auth", "POST", { action: "login", email, password });
  if (!result.session) throw new Error("Não foi possível iniciar a sessão.");
  return result.session;
}

export type NexoSignupProfile = {
  fullName: string;
  birthDate: string;
  profession?: string;
  monthlyIncome?: string | null;
};

export async function signUpWithPassword(email: string, password: string, profile: NexoSignupProfile) {
  return request<{ session: NexoSession | null; confirmationRequired: boolean; profileSaved: boolean }>("/api/auth", "POST", {
    action: "signup", email, password,
    fullName: profile.fullName,
    birthDate: profile.birthDate,
    profession: profile.profession || null,
    monthlyIncome: profile.monthlyIncome || null,
  });
}

export async function signOutSession() {
  await request<{ ok: boolean }>("/api/auth", "POST", { action: "logout" });
}

export async function requestPasswordReset(email: string) {
  await request<{ ok: boolean }>("/api/auth", "POST", { action: "recovery", email });
}

export async function setRecoverySession(accessToken: string, refreshToken: string, expiresIn: number) {
  const result = await request<{ session: NexoSession }>("/api/auth", "POST", {
    action: "recovery-session", access_token: accessToken, refresh_token: refreshToken, expires_in: expiresIn,
  });
  return result.session;
}

export async function updatePassword(password: string) {
  await request<{ ok: boolean }>("/api/auth", "POST", { action: "change-password", password });
}

export async function fetchRemoteCollections(keys?: readonly NexoSyncKey[]): Promise<RemoteCollection[]> {
  const query = keys?.length ? `?keys=${encodeURIComponent(keys.join(","))}` : "";
  const result = await request<{ data: RemoteCollection[] }>(`/api/sync${query}`);
  return result.data;
}

export async function saveRemoteCollection(
  dataKey: string, payload: unknown, expectedRevision: number
): Promise<{ saved: boolean; current_revision: number | null; current_updated_at: string | null }> {
  const result = await request<{ result: { saved: boolean; current_revision: number | null; current_updated_at: string | null } }>(
    "/api/sync", "POST", { data_key: dataKey, payload, expected_revision: expectedRevision }
  );
  return result.result;
}

