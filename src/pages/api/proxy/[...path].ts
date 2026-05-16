import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { handleMockRequest } from "@/lib/mock/data";

const API_BASE_URL = process.env.API_BASE_URL;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: "No autenticado" });
  }

  const pathSegments = req.query.path;
  const path = Array.isArray(pathSegments) ? pathSegments.join("/") : pathSegments;

  const queryString = new URLSearchParams(req.query as Record<string, string>);
  queryString.delete("path");

  // Modo demo: sin token de backend o sin URL configurada
  if (!session.user?.appToken || !API_BASE_URL) {
    return handleMockRequest(req, res, path, queryString);
  }

  const qs = queryString.toString();
  const targetUrl = `${API_BASE_URL}/${path}${qs ? `?${qs}` : ""}`;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.user.appToken}`,
  };

  const fetchOptions: RequestInit = { method: req.method, headers };
  if (req.method !== "GET" && req.method !== "HEAD") {
    fetchOptions.body = JSON.stringify(req.body);
  }

  try {
    const backendRes = await fetch(targetUrl, fetchOptions);
    const contentType = backendRes.headers.get("content-type") ?? "";
    res.status(backendRes.status);
    if (contentType.includes("application/json")) {
      return res.json(await backendRes.json());
    }
    return res.send(await backendRes.text());
  } catch (error) {
    console.error("Proxy error:", error);
    return res.status(502).json({ error: "Error al comunicarse con el backend" });
  }
}
