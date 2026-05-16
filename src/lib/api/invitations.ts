import type {
  Invitation,
  GetInvitationsParams,
  UpdateInvitationStatusRequest,
  UpdateInvitationStatusResponse,
  ApiError,
  CreateEventRequest,
  CreateEventResponse,
} from "@/types/api";

const API_BASE = "/api/proxy";

// ── GET /api/invitations ──────────────────

export type GetInvitationsResult = { data: Invitation[] } | { error: ApiError };

export async function getInvitations(
  params: GetInvitationsParams = {},
  token: string
): Promise<GetInvitationsResult> {
  try {
    const query = new URLSearchParams();
    if (params.date) query.set("date", params.date);
    if (params.status) query.set("status", params.status);
    const res = await fetch(`${API_BASE}/api/invitations?${query}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { error: { message: body.message ?? "Error obteniendo invitaciones", statusCode: res.status } };
    }
    return { data: await res.json() };
  } catch {
    return { error: { message: "No se pudo conectar con el servidor" } };
  }
}

// ── POST /api/invitations ─────────────────

export type CreateInvitationResult = { data: CreateEventResponse } | { error: ApiError };

export async function createInvitation(
  payload: CreateEventRequest,
  token: string
): Promise<CreateInvitationResult> {
  try {
    const res = await fetch(`${API_BASE}/api/invitations`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { error: { message: body.message ?? "Error creando evento", statusCode: res.status } };
    }
    return { data: await res.json() };
  } catch {
    return { error: { message: "No se pudo conectar con el servidor" } };
  }
}

// ── PATCH /api/invitations/{id}/status ───

export type UpdateStatusResult = { data: UpdateInvitationStatusResponse } | { error: ApiError };

export async function checkInInvitation(
  invitationId: number,
  payload: UpdateInvitationStatusRequest,
  token: string
): Promise<UpdateStatusResult> {
  try {
    const res = await fetch(`${API_BASE}/api/invitations/${invitationId}/status`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { error: { message: body.message ?? "Error actualizando estado", statusCode: res.status } };
    }
    return { data: await res.json() };
  } catch {
    return { error: { message: "No se pudo conectar con el servidor" } };
  }
}
