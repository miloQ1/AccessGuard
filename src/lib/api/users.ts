const API_BASE = "/api/proxy";

export interface AssignRoleRequest {
  email: string;
  rol: "Admin" | "Empleado" | "Portero";
}

export interface Usuario {
  id: number;
  email: string;
  nombre: string;
  rol: "Admin" | "Empleado" | "Portero";
}

export interface AssignRoleResult {
  success: boolean;
  message: string;
}

export async function assignRole(
  payload: AssignRoleRequest,
  token: string
): Promise<AssignRoleResult> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/users/assign-role`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    return { success: res.ok, message: data.message };
  } catch {
    return { success: false, message: "No se pudo conectar con el servidor." };
  }
}

export async function getUsuarios(token: string): Promise<{ data: Usuario[] } | { error: { message: string } }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) return { error: { message: data.message ?? "Error obteniendo usuarios" } };
    return { data };
  } catch {
    return { error: { message: "No se pudo conectar con el servidor." } };
  }
}
