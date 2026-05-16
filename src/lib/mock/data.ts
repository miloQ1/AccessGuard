import type { NextApiRequest, NextApiResponse } from "next";
import type { Invitation, Motivo, Guest, CreateEventResponse } from "@/types/api";
import type { Usuario } from "@/lib/api/users";

// ─── Estado en memoria (persiste durante la sesión de desarrollo) ───────────

let mockInvitations: Invitation[] = [
  {
    invitationId: 1, eventoId: 1,
    guestName: "Carlos Mendoza",
    tipoDocumento: "RUT", numeroDocumento: "12.345.678-9",
    fechaEvento: "2026-05-16",
    evento: "Reunión de proyecto Q2",
    motivoVisita: "Reunión de trabajo",
    anexo: "305",
    status: "Pendiente",
    host: { id: 2, name: "Ana García", phoneExtension: "2301" },
  },
  {
    invitationId: 2, eventoId: 1,
    guestName: "Isabel Rojas",
    tipoDocumento: "RUT", numeroDocumento: "9.876.543-2",
    fechaEvento: "2026-05-16",
    evento: "Reunión de proyecto Q2",
    motivoVisita: "Reunión de trabajo",
    anexo: "305",
    status: "Ingresó",
    entryTime: "2026-05-16T09:15:00Z",
    authorizedByName: "Juan Portero",
    medioDeIngreso: "Peatonal",
    puntoDeAcceso: "Acceso Principal",
    host: { id: 2, name: "Ana García", phoneExtension: "2301" },
  },
  {
    invitationId: 3, eventoId: 2,
    guestName: "Pablo Torres",
    tipoDocumento: "Pasaporte", numeroDocumento: "AAB123456",
    fechaEvento: "2026-05-16",
    evento: "Entrevista desarrollador senior",
    motivoVisita: "Entrevista laboral",
    anexo: "102",
    status: "Pendiente",
    host: { id: 3, name: "Camila Reyes", phoneExtension: "2450" },
  },
  {
    invitationId: 4, eventoId: 3,
    guestName: "Valentina Castro",
    tipoDocumento: "RUT", numeroDocumento: "15.678.901-K",
    fechaEvento: "2026-05-15",
    evento: "Auditoría de sistemas",
    motivoVisita: "Auditoría interna",
    anexo: "201",
    status: "Cancelada",
    host: { id: 2, name: "Ana García", phoneExtension: "2301" },
  },
  {
    invitationId: 5, eventoId: 4,
    guestName: "Martín Silva",
    tipoDocumento: "RUT", numeroDocumento: "8.234.567-1",
    fechaEvento: "2026-05-15",
    evento: "Mantención UPS sala servidores",
    motivoVisita: "Mantención de equipos",
    anexo: "B1",
    carLicensePlate: "GHJK78",
    status: "Ingresó",
    entryTime: "2026-05-15T10:30:00Z",
    authorizedByName: "Juan Portero",
    medioDeIngreso: "Vehicular",
    puntoDeAcceso: "Acceso Bodega",
    host: { id: 4, name: "Diego Morales", phoneExtension: "2180" },
  },
  {
    invitationId: 6, eventoId: 5,
    guestName: "Camila Fernández",
    tipoDocumento: "RUT", numeroDocumento: "17.890.123-5",
    fechaEvento: "2026-05-17",
    evento: "Presentación propuesta comercial",
    motivoVisita: "Reunión de trabajo",
    anexo: "Sala Reuniones 2",
    status: "Pendiente",
    host: { id: 3, name: "Camila Reyes", phoneExtension: "2450" },
  },
];

let mockMotivos: Motivo[] = [
  { id: 1, descripcion: "Reunión de trabajo",    activo: true,  tipo: "Visita" },
  { id: 2, descripcion: "Entrevista laboral",     activo: true,  tipo: "Visita" },
  { id: 3, descripcion: "Visita técnica",         activo: true,  tipo: "Visita" },
  { id: 4, descripcion: "Auditoría interna",      activo: true,  tipo: "Visita" },
  { id: 5, descripcion: "Entrega de materiales",  activo: true,  tipo: "Proveedor" },
  { id: 6, descripcion: "Mantención de equipos",  activo: true,  tipo: "Proveedor" },
  { id: 7, descripcion: "Capacitación interna",   activo: false, tipo: "Visita" },
];

let mockUsers: Usuario[] = [
  { id: 1, email: "admin@accessguard.dev",     nombre: "Admin Demo",   rol: "Admin" },
  { id: 2, email: "portero@accessguard.dev",   nombre: "Juan Portero", rol: "Portero" },
  { id: 3, email: "empleado@accessguard.dev",  nombre: "María López",  rol: "Empleado" },
];

interface Proveedor {
  id: number;
  empresa: string;
  nombreConductor: string;
  rutConductor: string;
  patenteVehiculo: string;
  motivo: string;
  cantidadAcompanantes: number;
  fechaHoraIngreso: string;
  fechaHoraSalida: string | null;
  puntoDeAcceso: string;
  registradoPorNombre: string;
  guiasDespacho: { numeroGuia: string; tipoMovimiento: string }[];
  datosAcompanantes: { nombre: string; rut: string }[];
}

let mockProveedores: Proveedor[] = [
  {
    id: 1,
    empresa: "TechServ Ltda.",
    nombreConductor: "Roberto Fuentes",
    rutConductor: "11.223.344-5",
    patenteVehiculo: "BCTK45",
    motivo: "Mantención de equipos",
    cantidadAcompanantes: 1,
    fechaHoraIngreso: "2026-05-16T08:30:00Z",
    fechaHoraSalida: null,
    puntoDeAcceso: "Portón A",
    registradoPorNombre: "Juan Portero",
    guiasDespacho: [{ numeroGuia: "GUIA-4421", tipoMovimiento: "Entrada" }],
    datosAcompanantes: [{ nombre: "Felipe Muñoz", rut: "14.556.789-K" }],
  },
  {
    id: 2,
    empresa: "Distribuidora Norte S.A.",
    nombreConductor: "Luis Castillo",
    rutConductor: "13.445.667-8",
    patenteVehiculo: "FGHJ90",
    motivo: "Entrega de materiales",
    cantidadAcompanantes: 0,
    fechaHoraIngreso: "2026-05-16T09:45:00Z",
    fechaHoraSalida: "2026-05-16T10:20:00Z",
    puntoDeAcceso: "Portón B",
    registradoPorNombre: "Juan Portero",
    guiasDespacho: [
      { numeroGuia: "GUIA-9981", tipoMovimiento: "Entrada" },
      { numeroGuia: "GUIA-9982", tipoMovimiento: "Salida" },
    ],
    datosAcompanantes: [],
  },
  {
    id: 3,
    empresa: "Climatización Sur",
    nombreConductor: "Andrea Vega",
    rutConductor: "16.778.990-1",
    patenteVehiculo: "KLMN34",
    motivo: "Mantención de equipos",
    cantidadAcompanantes: 2,
    fechaHoraIngreso: "2026-05-16T11:00:00Z",
    fechaHoraSalida: null,
    puntoDeAcceso: "Portón A",
    registradoPorNombre: "Juan Portero",
    guiasDespacho: [],
    datosAcompanantes: [
      { nombre: "Carlos Ríos", rut: "17.112.334-5" },
      { nombre: "Sandra Mora", rut: "18.223.445-6" },
    ],
  },
];

const mockGuests: Guest[] = [
  { id: 1, rut: "12.345.678-9", firstName: "Carlos",    lastName: "Mendoza" },
  { id: 2, rut: "9.876.543-2",  firstName: "Isabel",    lastName: "Rojas" },
  { id: 3, rut: "8.234.567-1",  firstName: "Martín",    lastName: "Silva" },
  { id: 4, rut: "15.678.901-K", firstName: "Valentina", lastName: "Castro" },
];

// ─── Router de mock ──────────────────────────────────────────────────────────

export function handleMockRequest(
  req: NextApiRequest,
  res: NextApiResponse,
  path: string,
  query: URLSearchParams
) {
  const method = req.method ?? "GET";

  // GET /api/invitations
  if (path === "api/invitations" && method === "GET") {
    const status = query.get("status");
    const date = query.get("date");
    let data = [...mockInvitations];
    if (status) data = data.filter((i) => i.status === status);
    if (date) data = data.filter((i) => i.fechaEvento === date);
    return res.json(data);
  }

  // POST /api/invitations
  if (path === "api/invitations" && method === "POST") {
    const body = req.body as { asunto: string; guests: unknown[] };
    const response: CreateEventResponse = {
      eventoId: Date.now(),
      asunto: body.asunto,
      totalInvitados: body.guests?.length ?? 1,
      status: "Pendiente",
    };
    return res.status(201).json(response);
  }

  // PATCH /api/invitations/{id}/status
  if (/^api\/invitations\/\d+\/status$/.test(path) && method === "PATCH") {
    const id = parseInt(path.split("/")[2]);
    const inv = mockInvitations.find((i) => i.invitationId === id);
    if (!inv) return res.status(404).json({ message: "Invitación no encontrada" });
    const body = req.body as { status: "Ingresó"; authorizedByName: string; medioDeIngreso: string; puntoDeAcceso: string };
    inv.status = body.status;
    inv.entryTime = new Date().toISOString();
    inv.authorizedByName = body.authorizedByName;
    inv.medioDeIngreso = body.medioDeIngreso;
    inv.puntoDeAcceso = body.puntoDeAcceso;
    return res.json({ invitationId: id, status: inv.status, entryTime: inv.entryTime, authorizedByName: inv.authorizedByName });
  }

  // GET /api/motivos
  if (path === "api/motivos" && method === "GET") {
    const soloActivos = query.get("soloActivos") === "true";
    const tipo = query.get("tipo");
    let data = [...mockMotivos];
    if (soloActivos) data = data.filter((m) => m.activo);
    if (tipo) data = data.filter((m) => m.tipo === tipo);
    return res.json(data);
  }

  // POST /api/motivos
  if (path === "api/motivos" && method === "POST") {
    const body = req.body as Omit<Motivo, "id">;
    const newMotivo: Motivo = { id: mockMotivos.length + 1, ...body };
    mockMotivos.push(newMotivo);
    return res.status(201).json({ message: "Motivo creado correctamente" });
  }

  // PUT /api/motivos/{id}
  if (/^api\/motivos\/\d+$/.test(path) && method === "PUT") {
    const id = parseInt(path.split("/")[2]);
    const idx = mockMotivos.findIndex((m) => m.id === id);
    if (idx === -1) return res.status(404).json({ message: "Motivo no encontrado" });
    mockMotivos[idx] = { ...mockMotivos[idx], ...req.body };
    return res.json({ message: "Motivo actualizado correctamente" });
  }

  // GET /api/admin/users
  if (path === "api/admin/users" && method === "GET") {
    return res.json(mockUsers);
  }

  // POST /api/admin/users/assign-role
  if (path === "api/admin/users/assign-role" && method === "POST") {
    const { email, rol } = req.body as { email: string; rol: Usuario["rol"] };
    const existing = mockUsers.find((u) => u.email === email);
    if (existing) {
      existing.rol = rol;
      return res.json({ message: `Rol actualizado para ${email}` });
    }
    mockUsers.push({ id: mockUsers.length + 1, email, nombre: email.split("@")[0], rol });
    return res.status(201).json({ message: `Usuario ${email} registrado como ${rol}` });
  }

  // GET /api/guests?rut=...
  if (path === "api/guests" && method === "GET") {
    const rut = query.get("rut");
    const guest = mockGuests.find((g) => g.rut === rut);
    if (!guest) return res.status(404).json({ message: "Invitado no encontrado" });
    return res.json(guest);
  }

  // GET /api/proveedores
  if (path === "api/proveedores" && method === "GET") {
    const soloEnPlanta = query.get("soloEnPlanta") !== "false";
    const data = soloEnPlanta
      ? mockProveedores.filter((p) => p.fechaHoraSalida === null)
      : [...mockProveedores];
    return res.json(data);
  }

  // POST /api/proveedores/ingreso
  if (path === "api/proveedores/ingreso" && method === "POST") {
    const body = req.body as Omit<Proveedor, "id" | "fechaHoraSalida" | "registradoPorNombre" | "motivo"> & { idMotivo: number; guiasEntrada: string[]; acompanantes: { nombre: string; rut: string }[] };
    const motivo = mockMotivos.find((m) => m.id === body.idMotivo);
    const nuevo: Proveedor = {
      id: mockProveedores.length + 1,
      empresa: body.empresa,
      nombreConductor: body.nombreConductor,
      rutConductor: body.rutConductor,
      patenteVehiculo: body.patenteVehiculo,
      motivo: motivo?.descripcion ?? "Sin motivo",
      cantidadAcompanantes: body.acompanantes?.length ?? 0,
      fechaHoraIngreso: new Date().toISOString(),
      fechaHoraSalida: null,
      puntoDeAcceso: body.puntoDeAcceso,
      registradoPorNombre: "Demo User",
      guiasDespacho: (body.guiasEntrada ?? []).map((g) => ({ numeroGuia: g, tipoMovimiento: "Entrada" })),
      datosAcompanantes: body.acompanantes ?? [],
    };
    mockProveedores.push(nuevo);
    return res.status(201).json({ message: "Ingreso registrado correctamente", id: nuevo.id });
  }

  // PATCH /api/proveedores/{id}/salida
  if (/^api\/proveedores\/\d+\/salida$/.test(path) && method === "PATCH") {
    const id = parseInt(path.split("/")[2]);
    const prov = mockProveedores.find((p) => p.id === id);
    if (!prov) return res.status(404).json({ message: "Proveedor no encontrado" });
    const body = req.body as { guiasSalida: string[] };
    prov.fechaHoraSalida = new Date().toISOString();
    const guiasSalida = (body.guiasSalida ?? []).map((g) => ({ numeroGuia: g, tipoMovimiento: "Salida" }));
    prov.guiasDespacho = [...prov.guiasDespacho, ...guiasSalida];
    return res.json({ message: "Salida registrada correctamente", fechaHoraSalida: prov.fechaHoraSalida });
  }

  return res.status(404).json({ message: "Ruta no disponible en modo demo" });
}
