import { Motivo } from "@/types/api";

const API_BASE = "/api/proxy";

// GET /api/motivos?soloActivos=true
export async function getMotivos(
  soloActivos: boolean = true,
  token: string,
  tipo?: string
): Promise<{ data: Motivo[] } | { error: { message: string } }> {
  try {
    const params = new URLSearchParams({ soloActivos: String(soloActivos) });
    if (tipo) params.set("tipo", tipo);
    const res = await fetch(
      `${API_BASE}/api/motivos?${params}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const data = await res.json();
    if (!res.ok) return { error: { message: data.message ?? "Error obteniendo motivos" } };
    return { data };
  } catch {
    return { error: { message: "No se pudo conectar con el servidor." } };
  }
}

// POST /api/motivos
export async function createMotivo(
  payload: { descripcion: string; tipo: string; activo: boolean },
  token: string
): Promise<{ success: boolean; message: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/motivos`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    return { success: res.ok, message: data.message ?? "Motivo creado." };
  } catch {
    return { success: false, message: "No se pudo conectar con el servidor." };
  }
}

// PUT /api/motivos/{id}
export async function updateMotivo(
  id: number,
  payload: { descripcion: string; tipo: string; activo: boolean },
  token: string
): Promise<{ success: boolean; message: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/motivos/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    return { success: res.ok, message: data.message ?? "Motivo actualizado." };
  } catch {
    return { success: false, message: "No se pudo conectar con el servidor." };
  }
}

