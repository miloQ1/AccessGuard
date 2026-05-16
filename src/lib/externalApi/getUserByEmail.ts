import { getApiToken } from "@/lib/apiClient";

export async function getUserByEmail(email: string): Promise<{ rut: string } | null> {
  try {
    const token = await getApiToken();

    const res = await fetch(
      `${process.env.API_BASE_URL}/api/users?email=${encodeURIComponent(email)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!res.ok) return null;

    const data = await res.json();
    return { rut: data.rut };
  } catch (error) {
    console.error("Error en getUserByEmail:", error);
    return null;
  }
}