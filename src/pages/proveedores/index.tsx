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
import { Loader2, Plus, LogOut, Trash2, X } from "lucide-react";
import { getMotivos } from "@/lib/api/motivos";
import type { Motivo, GuiaDespachoDto, AcompananteDto } from "@/types/api";

const API_BASE = "/api/proxy";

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
  guiasDespacho: GuiaDespachoDto[];
  datosAcompanantes: AcompananteDto[];
}

export default function ProveedoresPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [soloEnPlanta, setSoloEnPlanta] = useState(true);
  const [motivos, setMotivos] = useState<Motivo[]>([]);

  // Filtros
  const [filtroEmpresa, setFiltroEmpresa] = useState("");
  const [filtroNombre, setFiltroNombre] = useState("");
  const [filtroRut, setFiltroRut] = useState("");
  const [filtroPatente, setFiltroPatente] = useState("");
  const [filtroFecha, setFiltroFecha] = useState("");

  // Modal ingreso
  const [ingresoOpen, setIngresoOpen] = useState(false);
  const [loadingIngreso, setLoadingIngreso] = useState(false);
  const [empresa, setEmpresa] = useState("");
  const [nombreConductor, setNombreConductor] = useState("");
  const [rutConductor, setRutConductor] = useState("");
  const [patenteVehiculo, setPatenteVehiculo] = useState("");
  const [idMotivo, setIdMotivo] = useState<number | "">("");
  const [puntoDeAcceso, setPuntoDeAcceso] = useState("");
  const [acompanantes, setAcompanantes] = useState<AcompananteDto[]>([]);

  // Guías de entrada (modal ingreso)
  const [guiasEntrada, setGuiasEntrada] = useState<string[]>([]);
  const [nuevaGuiaEntrada, setNuevaGuiaEntrada] = useState("");

  // Modal salida
  const [salidaOpen, setSalidaOpen] = useState(false);
  const [selectedProveedor, setSelectedProveedor] = useState<Proveedor | null>(null);
  const [guiasSalida, setGuiasSalida] = useState<string[]>([]);
  const [nuevaGuia, setNuevaGuia] = useState("");
  const [loadingSalida, setLoadingSalida] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetchProveedores();
    fetchMotivos();
  }, [status, soloEnPlanta]);

  const fetchProveedores = async () => {
    setLoadingList(true);
    try {
      const res = await fetch(
        `${API_BASE}/api/proveedores?soloEnPlanta=${soloEnPlanta}`,
        { headers: { Authorization: `Bearer ${session?.user?.appToken ?? ""}` } }
      );
      const data = await res.json();
      if (!res.ok) toast.error(data.message ?? "Error obteniendo proveedores");
      else setProveedores(data);
    } catch {
      toast.error("No se pudo conectar con el servidor.");
    }
    setLoadingList(false);
  };

  const fetchMotivos = async () => {
    const result = await getMotivos(true, session?.user?.appToken ?? "", "Proveedor");
    if ("data" in result) setMotivos(result.data);
  };

  const resetIngreso = () => {
    setEmpresa(""); setNombreConductor(""); setRutConductor("");
    setPatenteVehiculo(""); setIdMotivo(""); setPuntoDeAcceso("");
    setAcompanantes([]); setGuiasEntrada([]); setNuevaGuiaEntrada("");
  };

  const addGuiaEntrada = () => {
    if (!nuevaGuiaEntrada.trim()) return;
    setGuiasEntrada((prev) => [...prev, nuevaGuiaEntrada.trim()]);
    setNuevaGuiaEntrada("");
  };

  const removeGuiaEntrada = (i: number) =>
    setGuiasEntrada((prev) => prev.filter((_, idx) => idx !== i));

  const addAcompanante = () =>
    setAcompanantes((prev) => [...prev, { nombre: "", rut: "" }]);

  const removeAcompanante = (i: number) =>
    setAcompanantes((prev) => prev.filter((_, idx) => idx !== i));

  const updateAcompanante = (i: number, field: keyof AcompananteDto, value: string) =>
    setAcompanantes((prev) =>
      prev.map((a, idx) => (idx === i ? { ...a, [field]: value } : a))
    );

  const handleIngreso = async () => {
    if (!empresa || !nombreConductor || !rutConductor || !patenteVehiculo || !idMotivo || !puntoDeAcceso) {
      toast.error("Completa todos los campos obligatorios.");
      return;
    }
    const acompanantesValidos = acompanantes.filter((a) => a.nombre.trim());
    setLoadingIngreso(true);
    try {
      const res = await fetch(`${API_BASE}/api/proveedores/ingreso`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session?.user?.appToken ?? ""}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          empresa, nombreConductor, rutConductor, patenteVehiculo,
          idMotivo, puntoDeAcceso,
          cantidadAcompanantes: acompanantesValidos.length,
          guiasEntrada,
          acompanantes: acompanantesValidos,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message ?? "Error registrando ingreso.");
      } else {
        toast.success("Ingreso registrado.");
        setIngresoOpen(false);
        resetIngreso();
        fetchProveedores();
      }
    } catch {
      toast.error("No se pudo conectar con el servidor.");
    }
    setLoadingIngreso(false);
  };

  const openSalida = (p: Proveedor) => {
    setSelectedProveedor(p);
    setGuiasSalida([]);
    setNuevaGuia("");
    setSalidaOpen(true);
  };

  const addGuia = () => {
    if (!nuevaGuia.trim()) return;
    setGuiasSalida((prev) => [...prev, nuevaGuia.trim()]);
    setNuevaGuia("");
  };

  const removeGuia = (i: number) =>
    setGuiasSalida((prev) => prev.filter((_, idx) => idx !== i));

  const handleSalida = async () => {
    if (!selectedProveedor) return;
    setLoadingSalida(true);
    try {
      const res = await fetch(`${API_BASE}/api/proveedores/${selectedProveedor.id}/salida`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${session?.user?.appToken ?? ""}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ guiasSalida }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message ?? "Error registrando salida.");
      } else {
        toast.success("Salida registrada.");
        setSalidaOpen(false);
        fetchProveedores();
      }
    } catch {
      toast.error("No se pudo conectar con el servidor.");
    }
    setLoadingSalida(false);
  };

  const formatDateTime = (iso: string | null) => {
    if (!iso) return "—";
    const d = new Date(iso);
    return d.toLocaleString("es-CL", {
      day: "2-digit", month: "2-digit", year: "2-digit",
      hour: "2-digit", minute: "2-digit",
    });
  };

  const limpiarFiltros = () => {
    setFiltroEmpresa(""); setFiltroNombre(""); setFiltroRut("");
    setFiltroPatente(""); setFiltroFecha("");
  };

  const hayFiltros = filtroEmpresa || filtroNombre || filtroRut || filtroPatente || filtroFecha;

  const proveedoresFiltrados = proveedores.filter((p) => {
    const q = (s: string) => s.toLowerCase();
    if (filtroEmpresa && !q(p.empresa).includes(q(filtroEmpresa))) return false;
    if (filtroNombre && !q(p.nombreConductor).includes(q(filtroNombre))) return false;
    if (filtroRut && !q(p.rutConductor).includes(q(filtroRut))) return false;
    if (filtroPatente && !q(p.patenteVehiculo).includes(q(filtroPatente))) return false;
    if (filtroFecha && p.fechaHoraIngreso.slice(0, 10) !== filtroFecha) return false;
    return true;
  });

  if (status === "loading") return <p className="text-center mt-10">Cargando...</p>;
  if (!session) {
    if (typeof window !== "undefined") router.push("/");
    return null;
  }

  const rol = session.user?.role ?? "";
  if (!["Admin", "Portero"].includes(rol)) {
    if (typeof window !== "undefined") router.push("/invite");
    return null;
  }

  return (
    <AdminLayout title="Proveedores | AccessGuard">
      <div className="space-y-8 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Proveedores</h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="soloEnPlanta"
                checked={soloEnPlanta}
                onChange={(e) => setSoloEnPlanta(e.target.checked)}
                className="w-4 h-4"
              />
              <Label htmlFor="soloEnPlanta" className="text-sm cursor-pointer">Solo en planta</Label>
            </div>
            <Button
              onClick={() => setIngresoOpen(true)}
              className="bg-[#7ded66] hover:bg-[#68db51] text-black font-semibold"
            >
              <Plus className="w-4 h-4 mr-2" /> Registrar ingreso
            </Button>
          </div>
        </div>

        <Card>
          <CardContent className="pt-6">
            {/* Filtros */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-4">
              <Input
                placeholder="Empresa"
                value={filtroEmpresa}
                onChange={(e) => setFiltroEmpresa(e.target.value)}
              />
              <Input
                placeholder="Nombre conductor"
                value={filtroNombre}
                onChange={(e) => setFiltroNombre(e.target.value)}
              />
              <Input
                placeholder="RUT"
                value={filtroRut}
                onChange={(e) => setFiltroRut(e.target.value)}
              />
              <Input
                placeholder="Patente"
                value={filtroPatente}
                onChange={(e) => setFiltroPatente(e.target.value.toUpperCase())}
              />
              <div className="flex gap-1">
                <Input
                  type="date"
                  value={filtroFecha}
                  onChange={(e) => setFiltroFecha(e.target.value)}
                  className="flex-1"
                />
                {hayFiltros && (
                  <Button variant="ghost" size="icon" onClick={limpiarFiltros} title="Limpiar filtros">
                    <X className="w-4 h-4 text-gray-400" />
                  </Button>
                )}
              </div>
            </div>

            {loadingList ? (
              <div className="flex justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
              </div>
            ) : proveedoresFiltrados.length === 0 ? (
              <p className="text-center text-gray-400 py-8">
                {hayFiltros ? "No hay resultados para los filtros aplicados." : "No hay proveedores para mostrar."}
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Empresa</TableHead>
                    <TableHead>Conductor</TableHead>
                    <TableHead>Patente</TableHead>
                    <TableHead>Motivo</TableHead>
                    <TableHead>Punto acceso</TableHead>
                    <TableHead>Ingreso</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {proveedoresFiltrados.map((p) => {
                    const enPlanta = !p.fechaHoraSalida;
                    return (
                      <TableRow key={p.id} className={!enPlanta ? "opacity-60" : ""}>
                        <TableCell className="font-medium">{p.empresa}</TableCell>
                        <TableCell>
                          <p>{p.nombreConductor}</p>
                          <p className="text-xs text-gray-400">{p.rutConductor}</p>
                        </TableCell>
                        <TableCell>{p.patenteVehiculo?.toUpperCase()}</TableCell>
                        <TableCell className="text-sm text-gray-500 max-w-[200px] truncate">{p.motivo}</TableCell>
                        <TableCell className="text-sm">{p.puntoDeAcceso}</TableCell>
                        <TableCell className="text-sm">{formatDateTime(p.fechaHoraIngreso)}</TableCell>
                        <TableCell>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            enPlanta
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}>
                            {enPlanta ? "En Planta" : "Salió"}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          {enPlanta && (
                            <Button variant="outline" size="sm" onClick={() => openSalida(p)}>
                              <LogOut className="w-4 h-4 mr-1" /> Salida
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal ingreso */}
      <Dialog open={ingresoOpen} onOpenChange={(open) => { setIngresoOpen(open); if (!open) resetIngreso(); }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Registrar ingreso de proveedor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Empresa</Label>
              <Input className="mt-1" value={empresa} onChange={(e) => setEmpresa(e.target.value)} placeholder="Ej: Soprole" />
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <Label>Nombre conductor</Label>
                <Input className="mt-1" value={nombreConductor} onChange={(e) => setNombreConductor(e.target.value)} placeholder="Juan Pérez" />
              </div>
              <div className="flex-1">
                <Label>RUT conductor</Label>
                <Input className="mt-1" value={rutConductor} onChange={(e) => setRutConductor(e.target.value)} placeholder="11222333-4" />
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <Label>Patente vehículo</Label>
                <Input
                  className="mt-1"
                  value={patenteVehiculo}
                  onChange={(e) => setPatenteVehiculo(e.target.value.toUpperCase())}
                  placeholder="XT9988"
                />
              </div>
              <div className="flex-1">
                <Label>Punto de acceso</Label>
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
              </div>
            </div>
            <div>
              <Label>Motivo</Label>
              <select
                title="Motivo de visita"
                className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={idMotivo}
                onChange={(e) => setIdMotivo(e.target.value ? Number(e.target.value) : "")}
              >
                <option value="">Selecciona...</option>
                {motivos.map((m) => (
                  <option key={m.id} value={m.id}>{m.descripcion}</option>
                ))}
              </select>
            </div>

            {/* Guías de despacho de entrada */}
            <div>
              <Label>Guías de despacho de entrada (opcional)</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  placeholder="Ej: GUIA-1001"
                  value={nuevaGuiaEntrada}
                  onChange={(e) => setNuevaGuiaEntrada(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addGuiaEntrada()}
                />
                <Button type="button" variant="outline" onClick={addGuiaEntrada}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {guiasEntrada.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {guiasEntrada.map((g, i) => (
                    <li key={i} className="flex items-center justify-between bg-gray-50 rounded px-3 py-1 text-sm">
                      <span>{g}</span>
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeGuiaEntrada(i)}>
                        <Trash2 className="w-3 h-3 text-red-400" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Acompañantes */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Acompañantes (opcional)</Label>
                <Button type="button" variant="outline" size="sm" onClick={addAcompanante}>
                  <Plus className="w-3 h-3 mr-1" /> Agregar
                </Button>
              </div>
              {acompanantes.length === 0 ? (
                <p className="text-xs text-gray-400">Sin acompañantes</p>
              ) : (
                <div className="space-y-2">
                  {acompanantes.map((a, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <Input
                        placeholder="Nombre"
                        value={a.nombre}
                        onChange={(e) => updateAcompanante(i, "nombre", e.target.value)}
                        className="flex-1"
                      />
                      <Input
                        placeholder="RUT"
                        value={a.rut}
                        onChange={(e) => updateAcompanante(i, "rut", e.target.value)}
                        className="flex-1"
                      />
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeAcompanante(i)}>
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIngresoOpen(false)} disabled={loadingIngreso}>Cancelar</Button>
            <Button
              onClick={handleIngreso}
              disabled={loadingIngreso}
              className="bg-[#7ded66] hover:bg-[#68db51] text-black font-semibold"
            >
              {loadingIngreso
                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Registrando...</>
                : "Registrar ingreso"
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal salida */}
      <Dialog open={salidaOpen} onOpenChange={setSalidaOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Registrar salida</DialogTitle>
          </DialogHeader>
          {selectedProveedor && (
            <div className="space-y-4 py-2">
              <div className="bg-gray-50 rounded-lg p-4 text-sm space-y-1">
                <p><span className="text-gray-400">Empresa: </span>{selectedProveedor.empresa}</p>
                <p><span className="text-gray-400">Conductor: </span>{selectedProveedor.nombreConductor}</p>
                <p><span className="text-gray-400">Patente: </span>{selectedProveedor.patenteVehiculo?.toUpperCase()}</p>
              </div>

              <div>
                <Label>Guías de despacho (opcional)</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    placeholder="Ej: GUIA-123456"
                    value={nuevaGuia}
                    onChange={(e) => setNuevaGuia(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addGuia()}
                  />
                  <Button type="button" variant="outline" onClick={addGuia}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {guiasSalida.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {guiasSalida.map((g, i) => (
                      <li key={i} className="flex items-center justify-between bg-gray-50 rounded px-3 py-1 text-sm">
                        <span>{g}</span>
                        <Button type="button" variant="ghost" size="sm" onClick={() => removeGuia(i)}>
                          <Trash2 className="w-3 h-3 text-red-400" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setSalidaOpen(false)} disabled={loadingSalida}>Cancelar</Button>
            <Button
              onClick={handleSalida}
              disabled={loadingSalida}
              className="bg-[#7ded66] hover:bg-[#68db51] text-black font-semibold"
            >
              {loadingSalida
                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Registrando...</>
                : "Confirmar salida"
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
