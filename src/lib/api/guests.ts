import type { Guest, ApiError } from "@/types/api";

const API_BASE = "/api/proxy";

export type GetGuestResult =
  | { found: true; guest: Guest }
  | { found: false }
  | { error: ApiError };

export async function getGuestByRut(
  rut: string,
  token: string
): Promise<GetGuestResult> {
  try {
    const res = await fetch(
      `${API_BASE}/api/guests?rut=${encodeURIComponent(rut)}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (res.status === 404) return { found: false };
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { error: { message: body.message ?? "Error buscando invitado", statusCode: res.status } };
    }
    const guest: Guest = await res.json();
    return { found: true, guest };
  } catch {
    return { error: { message: "No se pudo conectar con el servidor" } };
  }
}
