

// ─────────────────────────────────────────
// EVENTS  —  POST /api/invitations
// ─────────────────────────────────────────

export interface GuestInvitationDto {
  tipoDocumento: string;
  numeroDocumento: string;
  firstName: string;
  lastName: string;
  carLicensePlate?: string;
}

export interface CreateEventRequest {
  asunto: string;
  idMotivoVisita: number;
  areaDestino: string;
  anexo: string;
  fechaEvento: string;
  guests: GuestInvitationDto[];
}

export interface CreateEventResponse {
  eventoId: number;
  asunto: string;
  totalInvitados: number;
  status: InvitationStatus;
}

// ─────────────────────────────────────────
// INVITATIONS  —  GET /api/invitations
// ─────────────────────────────────────────

export interface GetInvitationsParams {
  date?: string;
  status?: InvitationStatus;
}

export interface InvitationHost {
  id: number;
  name: string;
  phoneExtension: string;
}

export interface Invitation {
  invitationId: number;
  eventoId: number;
  guestName: string;
  tipoDocumento: string;
  numeroDocumento: string;
  fechaEvento?: string;
  evento?: string;
  motivoVisita?: string;
  anexo?: string;
  carLicensePlate?: string;
  status: InvitationStatus;
  entryTime?: string;
  authorizedByName?: string;
  medioDeIngreso?: string;
  puntoDeAcceso?: string;
  host: InvitationHost;
}

// ─────────────────────────────────────────
// INVITATIONS  —  PATCH /api/invitations/{id}/status
// ─────────────────────────────────────────

export interface UpdateInvitationStatusRequest {
  status: "Ingresó";
  authorizedByName: string;
  medioDeIngreso: string;
  puntoDeAcceso: string;
  nuevaPatente?: string;
}

export interface UpdateInvitationStatusResponse {
  invitationId: number;
  status: InvitationStatus;
  entryTime: string;
  authorizedByName: string;
}

// ─────────────────────────────────────────
// SHARED
// ─────────────────────────────────────────

export type InvitationStatus = "Pendiente" | "Ingresó" | "Cancelada";

export interface ApiError {
  message: string;
  statusCode?: number;
}

export interface Guest {
  id: number;
  rut: string;
  firstName: string;
  lastName: string;
}


export interface Motivo {
  id: number;
  descripcion: string;
  activo: boolean;
  tipo: "Visita" | "Proveedor";
}

export interface GuiaDespachoDto {
  numeroGuia: string;
  tipoMovimiento: string;
}

export interface AcompananteDto {
  nombre: string;
  rut: string;
}