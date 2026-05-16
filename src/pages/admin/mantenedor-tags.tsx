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
import { Loader2, Pencil, PowerOff } from "lucide-react";
import { getMotivos, createMotivo, updateMotivo} from "@/lib/api/motivos";
import { Motivo } from "@/types/api";

export default function MantenedorTagsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [motivos, setMotivos] = useState<Motivo[]>([]);
  const [loadingMotivos, setLoadingMotivos] = useState(true);
  const [filtroTipo, setFiltroTipo] = useState<"" | "Visita" | "Proveedor">("");
  const [descripcion, setDescripcion] = useState("");
  const [tipo, setTipo] = useState<"Visita" | "Proveedor">("Visita");
  const [loading, setLoading] = useState(false);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingMotivo, setEditingMotivo] = useState<Motivo | null>(null);
  const [editDescripcion, setEditDescripcion] = useState("");
  const [editTipo, setEditTipo] = useState<"Visita" | "Proveedor">("Visita");
  const [editActivo, setEditActivo] = useState(true);
  const [loadingEdit, setLoadingEdit] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetchMotivos();
  }, [status]);

  const fetchMotivos = async () => {
    setLoadingMotivos(true);
    const result = await getMotivos(false, session?.user?.appToken ?? "");
    setLoadingMotivos(false);
    if ("data" in result) setMotivos(result.data);
    else toast.error(result.error.message);
  };

  if (status === "loading") return <p className="text-center mt-10">Cargando...</p>;
  if (!session) {
    if (typeof window !== "undefined") router.push("/");
    return null;
  }

  if (session.user?.role !== "Admin") {
    if (typeof window !== "undefined") router.push("/invite");
    return null;
  }

  const handleCrear = async () => {
    if (!descripcion.trim()) {
      toast.error("Ingresa una descripción.");
      return;
    }
    setLoading(true);
    const result = await createMotivo(
      { descripcion, tipo, activo: true },
      session?.user?.appToken ?? ""
    );
    setLoading(false);
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    toast.success("Motivo creado.");
    setDescripcion("");
    setTipo("Visita");
    fetchMotivos();
  };

  const openEdit = (motivo: Motivo) => {
    setEditingMotivo(motivo);
    setEditDescripcion(motivo.descripcion);
    setEditTipo(motivo.tipo);
    setEditActivo(motivo.activo);
    setEditModalOpen(true);
  };

  const handleGuardarEdit = async () => {
    if (!editingMotivo) return;
    if (!editDescripcion.trim()) {
      toast.error("Ingresa una descripción.");
      return;
    }
    setLoadingEdit(true);
    const result = await updateMotivo(
      editingMotivo.id,
      { descripcion: editDescripcion, tipo: editTipo, activo: editActivo },
      session?.user?.appToken ?? ""
    );
    setLoadingEdit(false);
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    toast.success("Motivo actualizado.");
    setEditModalOpen(false);
    fetchMotivos();
  };

  const handleToggleActivo = async (motivo: Motivo) => {
    const result = await updateMotivo(
      motivo.id,
      { descripcion: motivo.descripcion, tipo: motivo.tipo, activo: !motivo.activo },
      session?.user?.appToken ?? ""
    );
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    toast.success(motivo.activo ? "Motivo desactivado." : "Motivo activado.");
    fetchMotivos();
  };

  return (
    <AdminLayout title="Mantenedor Tags | AccessGuard">
      <div className="space-y-8 p-6">
        <h2 className="text-xl font-bold">Mantenedor de Motivos </h2>

        {/* Crear nuevo motivo */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-end">
              <div className="flex-1 space-y-2">
                <Label>Descripción del motivo</Label>
                <Input
                  placeholder="Ej: Reunión Empresa"
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCrear()}
                />
              </div>
              <div className="space-y-2">
                <Label>Tipo</Label>
                <select
                  title="Tipo de motivo"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as "Visita" | "Proveedor")}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="Visita">Visita</option>
                  <option value="Proveedor">Proveedor</option>
                </select>
              </div>
              <Button
                onClick={handleCrear}
                disabled={loading}
                className="bg-[#7ded66] hover:bg-[#68db51] text-black font-semibold"
              >
                {loading
                  ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creando...</>
                  : "Agregar motivo"
                }
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Lista de motivos */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 mb-4">
              <Label className="shrink-0">Filtrar por tipo</Label>
              <select
                title="Filtrar por tipo"
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value as "" | "Visita" | "Proveedor")}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Todos</option>
                <option value="Visita">Visita</option>
                <option value="Proveedor">Proveedor</option>
              </select>
            </div>
            {loadingMotivos ? (
              <div className="flex justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
              </div>
            ) : motivos.length === 0 ? (
              <p className="text-center text-gray-400 py-8">No hay motivos registrados.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Descripción</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(filtroTipo ? motivos.filter((m) => m.tipo === filtroTipo) : motivos).map((m) => (
                    <TableRow key={m.id} className={!m.activo ? "opacity-50" : ""}>
                      <TableCell className="font-medium">{m.descripcion}</TableCell>
                      <TableCell>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          m.tipo === "Proveedor"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-purple-100 text-purple-700"
                        }`}>
                          {m.tipo}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          m.activo
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}>
                          {m.activo ? "Activo" : "Inactivo"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(m)}
                          >
                            <Pencil className="w-4 h-4 text-gray-500" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleActivo(m)}
                          >
                            <PowerOff className={`w-4 h-4 ${m.activo ? "text-red-400" : "text-green-500"}`} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal editar */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar motivo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Descripción</Label>
              <Input
                className="mt-1"
                value={editDescripcion}
                onChange={(e) => setEditDescripcion(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-3">
              <Label>Tipo</Label>
              <select
                title="Tipo de motivo"
                value={editTipo}
                onChange={(e) => setEditTipo(e.target.value as "Visita" | "Proveedor")}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="Visita">Visita</option>
                <option value="Proveedor">Proveedor</option>
              </select>
            </div>
            <div className="flex items-center gap-3">
              <Label>Estado</Label>
              <select
                title="Estado del motivo"
                value={editActivo ? "activo" : "inactivo"}
                onChange={(e) => setEditActivo(e.target.value === "activo")}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setEditModalOpen(false)} disabled={loadingEdit}>
              Cancelar
            </Button>
            <Button
              onClick={handleGuardarEdit}
              disabled={loadingEdit}
              className="bg-[#7ded66] hover:bg-[#68db51] text-black font-semibold"
            >
              {loadingEdit
                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Guardando...</>
                : "Guardar"
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}