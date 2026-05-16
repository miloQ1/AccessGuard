import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import AdminLayout from "@/layouts/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { CloudUpload, Loader2, Pencil, Trash2, Plus } from "lucide-react";
import { createInvitation } from "@/lib/api/invitations";
import type { GuestInvitationDto, Motivo } from "@/types/api";
import type { GuestForm } from "@/types/forms";
import { descargarPlantilla, leerExcelInvitados } from "@/lib/excel/invitados";
import { getMotivos } from "@/lib/api/motivos";

const emptyGuest = (): GuestForm => ({
  id: crypto.randomUUID(),
  tipoDocumento: "RUT",
  numeroDocumento: "", 
  firstName: "",
  lastName: "",
  carLicensePlate: "",
});

const validarRut = (rut: string): boolean => {
  return /^\d{7,8}-[\dkK]$/.test(rut);
};

const validarPatente = (patente: string): boolean => {
  const nuevo = /^[A-Za-z]{4}\d{2}$/.test(patente);
  const antiguo = /^[A-Za-z]{2}\d{4}$/.test(patente);
  return nuevo || antiguo;
};

export default function InvitePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [evento, setEvento] = useState("");
  const [idMotivoVisita, setIdMotivoVisita] = useState<number | null>(null);
  const [motivos, setMotivos] = useState<Motivo[]>([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [anexo, setAnexo] = useState("");
  const [guests, setGuests] = useState<GuestForm[]>([]);

  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<GuestForm>(emptyGuest());
  const [isEditing, setIsEditing] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [areaDestino, setAreaDestino] = useState("");

  useEffect(() => {
    if (status !== "authenticated") return;
    const cargarMotivos = async () => {
      const result = await getMotivos(true, session?.user?.appToken ?? "", "Visita");
      if ("data" in result) setMotivos(result.data);
    };
    cargarMotivos();
  }, [status]);

  if (status === "loading") return <p className="text-center mt-10">Cargando...</p>;
  if (!session) {
    if (typeof window !== "undefined") router.push("/");
    return null;
  }

  const openAddGuest = () => {
    setEditingGuest(emptyGuest());
    setIsEditing(false);
    setGuestModalOpen(true);
  };

  const openEditGuest = (guest: GuestForm) => {
    setEditingGuest({ ...guest });
    setIsEditing(true);
    setGuestModalOpen(true);
  };

  const handleSaveGuest = () => {
    const { numeroDocumento, firstName, lastName } = editingGuest;
    if (!numeroDocumento || !firstName || !lastName) {
      toast.error("Completa todos los campos del invitado.");
      return;
    }
    // if (editingGuest.tipoDocumento === "RUT" && !validarRut(numeroDocumento)) {
    //   toast.error("El RUT debe tener el formato 12345678-9 o 1234567-8");
    //   return;
    // }
    if (editingGuest.carLicensePlate && !validarPatente(editingGuest.carLicensePlate)) {
      toast.error("La patente debe tener formato ABCD12 o AB1234");
      return;
    }
    if (isEditing) {
      setGuests((prev) => prev.map((g) => (g.id === editingGuest.id ? editingGuest : g)));
      toast.success("Invitado actualizado.");
    } else {
      setGuests((prev) => [...prev, editingGuest]);
      toast.success("Invitado agregado.");
    }
    setGuestModalOpen(false);
  };

  const handleRemoveGuest = (id: string) => {
    setGuests((prev) => prev.filter((g) => g.id !== id));
  };

  const handleConfirm = () => {
    if (!evento.trim()) {
      toast.error("Ingresa el asunto del evento.");
      return;
    }
    if (!idMotivoVisita) {
      toast.error("Selecciona un motivo de visita.");
      return;
    }
    if (!date || !time) {
      toast.error("Ingresa la fecha y hora del evento.");
      return;
    }
    if (guests.length === 0) {
      toast.error("Agrega al menos un invitado.");
      return;
    }
    setError(null);
    setConfirmOpen(true);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    const payload = {
        asunto: evento,
        anexo,
        areaDestino,
        idMotivoVisita: idMotivoVisita!,
        fechaEvento: `${date}T${time}:00-04:00`,
        guests: guests.map((g): GuestInvitationDto => ({
          tipoDocumento: g.tipoDocumento,
          numeroDocumento: g.numeroDocumento,
          firstName: g.firstName,
          lastName: g.lastName,
          carLicensePlate: g.carLicensePlate || undefined,
        })),
      };

    const result = await createInvitation(payload, session?.user?.appToken ?? "");
    setLoading(false);

    if ("error" in result) {
      setError(result.error.message);
      return;
    }

    setConfirmOpen(false);
    toast.success(`Evento creado con ${result.data.totalInvitados} invitado(s).`);
    setEvento("");
    setIdMotivoVisita(null);
    setDate("");
    setTime("");
    setAnexo("");
    setAreaDestino("");
    setGuests([]);
  };

  const handleArchivoExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    leerExcelInvitados(
      file,
      (nuevos) => {
        setGuests((prev) => [...prev, ...nuevos]);
        toast.success(`${nuevos.length} invitado(s) cargados desde Excel.`);
      },
      (msg) => toast.error(msg)
    );
  };

  const motivoSeleccionado = motivos.find((m) => m.id === idMotivoVisita);

  return (
    <AdminLayout title="Invitar | AccessGuard">
      <div className="space-y-8 p-6">
        <section>
          <h2 className="text-xl font-bold mb-6">Formulario Invitados</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <div>
                <Label className="font-semibold text-xs text-gray-700">Evento</Label>
                <Input
                  className="mt-1 bg-gray-50/50"
                  value={evento}
                  onChange={(e) => setEvento(e.target.value)}
                  placeholder="Ej: Reunión de Pauta Matinal"
                />
              </div>

              <div>
                <Label className="font-semibold text-xs text-gray-700">Motivo de visita</Label>
                <select
                  className="mt-1 w-full h-10 rounded-md border border-input bg-gray-50/50 px-3 text-sm"
                  value={idMotivoVisita ?? ""}
                  onChange={(e) => setIdMotivoVisita(Number(e.target.value))}
                >
                  <option value="">Selecciona un motivo...</option>
                  {motivos.map((m) => (
                    <option key={m.id} value={m.id}>{m.descripcion}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="font-semibold text-xs text-gray-700">Área destino</Label>
                <Input
                  className="mt-1 bg-gray-50/50"
                  value={areaDestino}
                  onChange={(e) => setAreaDestino(e.target.value)}
                  placeholder="Ej: Oficinas de Gerencia"
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <Label className="font-semibold text-xs text-gray-700">Fecha del evento</Label>
                  <Input
                    type="date"
                    className="mt-1 bg-gray-50/50"
                    value={date}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <Label className="font-semibold text-xs text-gray-700">Hora del evento</Label>
                  <Input
                    type="time"
                    className="mt-1 bg-gray-50/50"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label className="font-semibold text-xs text-gray-700">Anexo/Contacto</Label>
                <Input
                  className="mt-1 bg-gray-50/50"
                  value={anexo}
                  onChange={(e) => setAnexo(e.target.value)}
                  placeholder="Ej: 4501 o +56912345678"
                />
              </div>
              

              <div>
                <Label className="font-semibold text-xs text-gray-700 mb-2 block">
                  Invitados ({guests.length})
                </Label>
                <div className="space-y-2 mb-3">
                  {guests.length === 0 && (
                    <p className="text-sm text-gray-400 py-4 text-center border border-dashed border-gray-200 rounded-lg">
                      No hay invitados agregados aún
                    </p>
                  )}
                  {guests.map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-lg px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-medium">{`${g.firstName} ${g.lastName}`}</p>
                        <p className="text-xs text-gray-400">
                          {g.numeroDocumento}
                          {g.carLicensePlate ? ` · ${g.carLicensePlate}` : ""}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => openEditGuest(g)}>
                          <Pencil className="w-4 h-4 text-gray-500" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleRemoveGuest(g.id)}>
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="w-full border-dashed" onClick={openAddGuest}>
                  <Plus className="w-4 h-4 mr-2" /> Agregar invitado
                </Button>
              </div>
            </div>

            <div>
              <Card className="h-full relative shadow-sm border-gray-200 min-h-[250px]">
                <CardContent className="p-6 h-full flex flex-col">
                  <h3 className="font-bold text-sm mb-6">Detalle invitación</h3>
                  <div className="space-y-3 text-sm flex-1 text-gray-600">
                    <p>
                      <span className="text-gray-400">Evento: </span>
                      {evento || "—"}
                    </p>
                    <p>
                      <span className="text-gray-400">Motivo: </span>
                      {motivoSeleccionado?.descripcion ?? "—"}
                    </p>
                    <p>
                      <span className="text-gray-400">Fecha: </span>
                      {date || "—"}
                    </p>
                    <p>
                      <span className="text-gray-400">Área destino: </span>
                      {areaDestino || "—"}
                    </p>
                    <p>
                      <span className="text-gray-400">Hora: </span>
                      {time || "—"}
                    </p>
                    <p>
                      <span className="text-gray-400">Invitados: </span>
                      {guests.length === 0 ? "—" : `${guests.length} persona(s)`}
                    </p>
                    {guests.length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {guests.map((g) => (
                          <li key={g.id} className="text-xs text-gray-500">
                            · {g.firstName} {g.lastName} — {g.tipoDocumento} {g.numeroDocumento}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="absolute bottom-6 right-6">
                    <Button
                      onClick={handleConfirm}
                      className="bg-[#7ded66] hover:bg-[#68db51] text-black font-semibold rounded-xl px-8 py-2 shadow-sm"
                    >
                      Confirmar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-200">
            <div className="flex flex-col items-center justify-center text-center">
              <p className="text-sm font-medium text-gray-700 mb-6">
                Tienes una lista de invitados? Descarga la plantilla{" "}
                <button onClick={descargarPlantilla} className="text-blue-500 hover:underline">
                  aquí
                </button>{" "}
                y subelos directamente
              </p>
              <label className="flex flex-col items-center justify-center cursor-pointer hover:opacity-80 transition-opacity">
                <CloudUpload className="w-24 h-24 text-gray-700 mb-2 stroke-[1.5]" />
                <p className="text-xs text-gray-500 font-medium">(Archivos tipo .xlsx)</p>
                <input type="file" accept=".xlsx" className="hidden" onChange={handleArchivoExcel} />
              </label>
            </div>
          </div>
        </section>
      </div>

      {/* Modal agregar/editar invitado */}
      <Dialog open={guestModalOpen} onOpenChange={setGuestModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Editar invitado" : "Agregar invitado"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">

            <div className= "flex gap-3">
              <div className="w-1/3">
              <Label className="text-xs text-gray-700">Tipo Documento</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 mt-1"
                value={editingGuest.tipoDocumento || "RUT"}
                onChange={(e) => setEditingGuest((p) => ({ ...p, tipoDocumento: e.target.value }))}
              >
                <option value="RUT">RUT</option>
                <option value="DNI">DNI</option>
                <option value="Pasaporte">Pasaporte</option>
              </select>
            </div>
            <div className="flex-1">
              <Label className="text-xs text-gray-700">Número</Label>
              <Input
                className="mt-1"
                value={editingGuest.numeroDocumento} 
                onChange={(e) => setEditingGuest((p) => ({ ...p, numeroDocumento: e.target.value }))}
                placeholder={
                  editingGuest.tipoDocumento === "RUT" || !editingGuest.tipoDocumento 
                    ? "12345678-9" 
                    : "Ej: A1234567"
                }
              />
            </div>
            </div>
            

            <div className="flex gap-3">
              <div className="flex-1">
                <Label className="text-xs text-gray-700">Nombre</Label>
                <Input
                  className="mt-1"
                  value={editingGuest.firstName}
                  onChange={(e) => setEditingGuest((p) => ({ ...p, firstName: e.target.value }))}
                  placeholder="Nombre"
                />
              </div>
              <div className="flex-1">
                <Label className="text-xs text-gray-700">Apellido</Label>
                <Input
                  className="mt-1"
                  value={editingGuest.lastName}
                  onChange={(e) => setEditingGuest((p) => ({ ...p, lastName: e.target.value }))}
                  placeholder="Apellido"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs text-gray-700">Patente (opcional)</Label>
              <Input
                className="mt-1"
                value={editingGuest.carLicensePlate}
                onChange={(e) => setEditingGuest((p) => ({ ...p, carLicensePlate: e.target.value }))}
                placeholder="Ej: ABCD12"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setGuestModalOpen(false)}>Cancelar</Button>
            <Button onClick={handleSaveGuest} className="bg-[#7ded66] hover:bg-[#68db51] text-black font-semibold">
              {isEditing ? "Guardar cambios" : "Agregar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal confirmación */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar evento</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm py-2">
            <div className="flex justify-between">
              <span className="text-gray-500">Evento</span>
              <span className="font-medium">{evento}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Motivo</span>
              <span className="font-medium">{motivoSeleccionado?.descripcion ?? "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Fecha</span>
              <span className="font-medium">{date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Hora</span>
              <span className="font-medium">{time}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Total invitados</span>
              <span className="font-medium">{guests.length}</span>
            </div>
            <div className="border-t border-gray-100 pt-3 space-y-2">
              {guests.map((g) => (
                <div key={g.id} className="text-xs text-gray-500">
                  · {g.firstName} {g.lastName} — {g.numeroDocumento}
                  {g.carLicensePlate ? ` · ${g.carLicensePlate}` : ""}
                </div>
              ))}
            </div>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-[#7ded66] hover:bg-[#68db51] text-black font-semibold"
            >
              {loading
                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Enviando...</>
                : "Enviar"
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}