import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import AdminLayout from "@/layouts/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2, ChevronDown, ChevronRight } from "lucide-react";
import { getInvitations, checkInInvitation } from "@/lib/api/invitations";
import type { Invitation, InvitationHost, UpdateInvitationStatusRequest } from "@/types/api";

interface EventoAgrupado {
  eventoId: number;
  evento: string;
  motivoVisita: string;
  fechaEvento: string;
  anexo: string;
  host: InvitationHost;
  invitaciones: Invitation[];
}

export default function ListPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [searchNombre, setSearchNombre] = useState("");
  const [searchNumeroDocumento, setSearchNumeroDocumento] = useState("");
  const [searchPatente, setSearchPatente] = useState("");
  const [expandedEventos, setExpandedEventos] = useState<Set<number>>(new Set());

  const [selected, setSelected] = useState<Invitation | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [authorizedBy, setAuthorizedBy] = useState("");
  const [loadingCheckin, setLoadingCheckin] = useState(false);

  const [medioDeIngreso, setMedioDeIngreso] = useState("");
  const [ puntoDeAcceso , setPuntoDeAcceso] = useState("");
  const [nuevaPatente, setNuevaPatente] = useState("");

    const [filterDate, setFilterDate] = useState(
  new Date().toISOString().slice(0, 10) // default: hoy
);

  useEffect(() => {
  if (status !== "authenticated") return;
  fetchInvitations();
}, [status, filterDate]);

  const fetchInvitations = async (): Promise<Invitation[] | null> => {
    setLoadingList(true);
    const result = await getInvitations(
      { date: filterDate },
      session?.user?.appToken ?? ""
    );
    setLoadingList(false);
    if ("error" in result) {
      toast.error(result.error.message);
      return null;
    }
    setInvitations(result.data);
    return result.data;
  };

  const eventosAgrupados: EventoAgrupado[] = Object.values(
    invitations.reduce<Record<number, EventoAgrupado>>((acc, inv) => {
      const id = inv.eventoId;
      if (!acc[id]) {
        acc[id] = {
          eventoId: id,
          evento: inv.evento ?? "—",
          motivoVisita: inv.motivoVisita ?? "—",
          fechaEvento: inv.fechaEvento ?? "",
          anexo: inv.anexo ?? "—",
          host: inv.host,
          invitaciones: [],
        };
      }
      acc[id].invitaciones.push(inv);
      return acc;
    }, {})
  );

  const hasFilter = !!(searchNombre || searchNumeroDocumento || searchPatente);

  const eventosFiltrados = eventosAgrupados
    .map((ev) => ({
      ...ev,
      invitaciones: ev.invitaciones.filter((inv) => {
        const matchNombre = inv.guestName.toLowerCase().includes(searchNombre.toLowerCase());
        const matchNumeroDocumento = (inv.numeroDocumento ?? "")
          .toLowerCase()
          .includes(searchNumeroDocumento.toLowerCase());
        const matchPatente = (inv.carLicensePlate ?? "")
          .toLowerCase()
          .includes(searchPatente.toLowerCase());
        return matchNombre && matchNumeroDocumento && matchPatente;
      }),
    }))
    .filter((ev) => ev.invitaciones.length > 0 || !hasFilter);

  useEffect(() => {
    if (!hasFilter) {
      setExpandedEventos(new Set());
      return;
    }
    const idsConCoincidencia = new Set(eventosFiltrados.map((ev) => ev.eventoId));
    setExpandedEventos(idsConCoincidencia);
  }, [searchNombre, searchNumeroDocumento, searchPatente, invitations]);

  const toggleEvento = (id: number) => {
    setExpandedEventos((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const openModal = (inv: Invitation) => {
    setSelected(inv);
    setAuthorizedBy("");
    setMedioDeIngreso("");
    setPuntoDeAcceso("");
    setNuevaPatente("");
    setModalOpen(true);
  };

  const handleCheckin = async () => {
    if (!selected) return;
    if (!authorizedBy.trim()) {
      toast.error("Escribe quién recibe al invitado.");
      return;
    }
    if (!puntoDeAcceso) {
      toast.error("Selecciona el punto de acceso.");
      return;
    }
    if (!medioDeIngreso) {
      toast.error("Selecciona el medio de ingreso.");
      return;
    }
    
    setLoadingCheckin(true);
    const result = await checkInInvitation(
      selected.invitationId,
      {
        status: "Ingresó",
        authorizedByName: authorizedBy,
        medioDeIngreso,
        puntoDeAcceso,
        nuevaPatente: nuevaPatente || undefined,
      },
      session?.user?.appToken ?? ""
    );
    setLoadingCheckin(false);
    if ("error" in result) {
      toast.error(result.error.message);
      return;
    }
    toast.success(`Ingreso marcado para ${selected.guestName}`);
    const checkedInId = selected.invitationId;
    const overrides = {
      status: "Ingresó" as const,
      authorizedByName: authorizedBy,
      medioDeIngreso,
      puntoDeAcceso,
      carLicensePlate: nuevaPatente.trim() || selected.carLicensePlate,
      entryTime: result.data.entryTime,
    };
    setModalOpen(false);
    const fresh = await fetchInvitations();
    if (fresh) {
      setInvitations(fresh.map((inv) =>
        inv.invitationId === checkedInId ? { ...inv, ...overrides } : inv
      ));
    }
  };

  const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    const fecha = d.toLocaleDateString("es-CL", { day: "2-digit", month: "2-digit", year: "2-digit" });
    const hora = d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
    return { fecha, hora };
  };

  const statusColor = (s: Invitation["status"]) => {
    if (s === "Ingresó") return "text-green-600";
    if (s === "Cancelada") return "text-gray-400";
    return "text-red-500";
  };

  if (status === "loading") return <p className="text-center mt-10">Cargando...</p>;
  if (!session) {
    if (typeof window !== "undefined") router.push("/");
    return null;
  }

  const rol = session?.user?.role ?? "";

  if (!["Admin", "Portero", "Empleado"].includes(rol)) {
    if (typeof window !== "undefined") router.push("/invite");
    return null;
  }

  return (
    <AdminLayout title="Lista | AccessGuard">
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">
            Bienvenido, {session.user?.name || "Usuario"}
          </h1>
        </div>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Búsqueda Invitados</h2>
          <Card>
            <CardContent className="pt-4">
              <div className="grid gap-4 md:grid-cols-4">
                <div className="space-y-2">
                  <Label>Número de documento (RUT, DNI, Pasaporte):</Label>
                  <Input
                    placeholder="Escriba el número de documento"
                    value={searchNumeroDocumento}
                    onChange={(e) => setSearchNumeroDocumento(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nombre</Label>
                  <Input
                    placeholder="Escribe el nombre"
                    value={searchNombre}
                    onChange={(e) => setSearchNombre(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Patente</Label>
                  <Input
                    placeholder="Ej: AB-CD-12"
                    value={searchPatente}
                    onChange={(e) => setSearchPatente(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Fecha</Label>
                  <Input
                    type="date"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Eventos</h2>
          <Card>
            <CardContent className="pt-6">
              {loadingList ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                </div>
              ) : eventosFiltrados.length === 0 ? (
                <p className="text-center text-gray-400 py-8">No hay eventos para mostrar</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-8"></TableHead>
                      <TableHead>Evento</TableHead>
                      <TableHead>Responsable</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Hora</TableHead>
                      <TableHead>Invitados</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                  {eventosFiltrados.map((ev) => {
                    const { fecha, hora } = formatDateTime(ev.fechaEvento);
                    const isExpanded = expandedEventos.has(ev.eventoId);
                    return (
                      <>
                        <TableRow
                          key={`evento-${ev.eventoId}`}
                          className="bg-gray-50 cursor-pointer hover:bg-gray-100"
                          onClick={() => toggleEvento(ev.eventoId)}
                        >
                          <TableCell>
                            {isExpanded
                              ? <ChevronDown className="w-4 h-4 text-gray-500" />
                              : <ChevronRight className="w-4 h-4 text-gray-500" />
                            }
                          </TableCell>
                          <TableCell>
                            <p className="font-semibold">{ev.evento}</p>
                            <p className="text-xs text-gray-400 font-normal mt-0.5">
                              Motivo: {ev.motivoVisita || "—"}
                            </p>
                          </TableCell>
                          <TableCell className="text-sm">
                            <p className="font-medium text-gray-700">{ev.host.name}</p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              Anexo/Contacto: {ev.anexo || ev.host.phoneExtension || "—"}
                            </p>
                          </TableCell>
                          <TableCell>{fecha}</TableCell>
                          <TableCell>{hora}</TableCell>
                          <TableCell>
                            <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">
                              {ev.invitaciones.length} persona(s)
                            </span>
                          </TableCell>
                        </TableRow>

                        {isExpanded && (
                          <TableRow className="bg-gray-100 border-l-2 border-l-gray-300">
                            <TableCell></TableCell>
                            <TableCell className="text-xs font-semibold text-gray-500 py-1">Nombre</TableCell>
                            <TableCell className="text-xs font-semibold text-gray-500 py-1">Nro. Documento</TableCell>
                            <TableCell className="text-xs font-semibold text-gray-500 py-1">Estado</TableCell>
                            <TableCell className="text-xs font-semibold text-gray-500 py-1">Hora ingreso</TableCell>
                            <TableCell></TableCell>
                          </TableRow>
                        )}

                        {isExpanded && ev.invitaciones.map((inv) => (
                          <TableRow
                            key={inv.invitationId}
                            className={`border-l-2 ${
                              inv.status === "Ingresó"
                                ? "bg-green-100 border-l-green-500"
                                : "bg-white border-l-gray-200"
                            }`}
                          >
                            <TableCell></TableCell>
                            <TableCell className="pl-6 font-medium">{inv.guestName}</TableCell>
                            <TableCell className="text-xs">
                              <p className="text-gray-700">{inv.numeroDocumento || "—"}</p>
                              {inv.tipoDocumento && (
                                <p className="text-gray-400 mt-0.5">{inv.tipoDocumento}</p>
                              )}
                            </TableCell>
                            <TableCell>
                              <span className={`text-sm ${statusColor(inv.status)}`}>
                                {inv.status}
                              </span>
                            </TableCell>
                            <TableCell className="text-sm text-gray-500">
                              {inv.status === "Ingresó" && inv.entryTime
                                ? formatDateTime(inv.entryTime).hora
                                : "—"
                              }
                            </TableCell>
                            {rol !== "Empleado" ? (
                              <TableCell className="text-right">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openModal(inv);
                                  }}
                                >
                                  Detalles
                                </Button>
                              </TableCell>
                            ) : (
                              <TableCell></TableCell>
                            )}
                          </TableRow>
                        ))}
                      </>
                    );
                  })}
                </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </section>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detalle Invitación</DialogTitle>
          </DialogHeader>

          {selected && (() => (
            <Card>
              <CardContent className="pt-4 text-sm">
                <div className="flex flex-col gap-4">
                  <div>
                    <Label>Nombre:</Label>
                    <p className="mt-1">{selected.guestName}</p>
                  </div>
                  <div>
                    <Label>{selected.tipoDocumento ?? "Documento"}:</Label>
                    <p className="mt-1">{selected.numeroDocumento}</p>
                  </div>
                  {selected.carLicensePlate && (
                    <div>
                      <Label>Patente:</Label>
                      <p className="mt-1">{selected.carLicensePlate?.toUpperCase()}</p>
                    </div>
                  )}
                  <div>
                    <Label>Recibido por:</Label>
                    {selected.status === "Ingresó" ? (
                      <p className="mt-1">{selected.authorizedByName || "—"}</p>
                    ) : (
                      <Input
                        className="mt-1"
                        placeholder="Escribe el nombre"
                        value={authorizedBy}
                        onChange={(e) => setAuthorizedBy(e.target.value)}
                      />
                    )}
                  </div>
                  <div>
                    <Label>Punto de acceso:</Label>
                    {selected.status === "Ingresó" ? (
                      <p className="mt-1">{selected.puntoDeAcceso || "—"}</p>
                    ) : (
                      <select
                        title="Punto de acceso"
                        className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                        value={puntoDeAcceso}
                        onChange={(e) => setPuntoDeAcceso(e.target.value)}
                      >
                        <option value="">Selecciona...</option>
                        <option value="Portón A">Portón A</option>
                        <option value="Portón B">Portón B</option>
                      </select>
                    )}
                  </div>
                  <div>
                    <Label>Medio de ingreso:</Label>
                    {selected.status === "Ingresó" ? (
                      <p className="mt-1">{selected.medioDeIngreso || "—"}</p>
                    ) : (
                      <>
                        <select
                          title="Medio de ingreso"
                          className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                          value={medioDeIngreso}
                          onChange={(e) => setMedioDeIngreso(e.target.value)}
                        >
                          <option value="">Selecciona...</option>
                          {selected?.carLicensePlate && (
                            <option value="Vehículo">Vehículo ({selected.carLicensePlate?.toUpperCase()})</option>
                          )}
                          <option value="Peatón">Peatón</option>
                          <option value="Bicicleta">Bicicleta</option>
                        </select>
                        {medioDeIngreso === "Vehículo" && (
                          <div className="mt-3">
                            <Label>Nueva patente (opcional)</Label>
                            <Input
                              className="mt-1"
                              placeholder="Ej: XX-YY-12"
                              value={nuevaPatente}
                              onChange={(e) => setNuevaPatente(e.target.value.toUpperCase())}
                            />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  {selected.status === "Ingresó" && (
                    <div>
                      <Label>Hora de ingreso:</Label>
                      <p className="mt-1">{selected.entryTime ? formatDateTime(selected.entryTime).hora : "—"}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))()}

          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cerrar
            </Button>
            <Button
              onClick={handleCheckin}
              disabled={loadingCheckin || selected?.status === "Ingresó" || rol === "Empleado"}
            >
              {rol === "Empleado"
                ? "Solo porteros pueden marcar ingreso"
                : loadingCheckin
                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Marcando...</>
                : selected?.status === "Ingresó"
                ? "Ya ingresó"
                : "Marcar Ingreso"
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}