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
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";
import { assignRole, getUsuarios, type Usuario } from "@/lib/api/users";

type Rol = "Admin" | "Empleado" | "Portero";

export default function MantenedorPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loadingUsuarios, setLoadingUsuarios] = useState(true);
  const [email, setEmail] = useState("");
  const [rol, setRol] = useState<Rol>("Portero");
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetchUsuarios();
  }, [status]);

  const fetchUsuarios = async () => {
    setLoadingUsuarios(true);
    const result = await getUsuarios(session?.user?.appToken ?? "");
    setLoadingUsuarios(false);
    if ("error" in result) {
      toast.error(result.error.message);
      return;
    }
    setUsuarios(result.data);
  };

  if (status === "loading") return <p className="text-center mt-10">Cargando...</p>;
  if (!session) {
    if (typeof window !== "undefined") router.push("/");
    return null;
  }

  const handleRegistrar = async () => {
    if (!email.trim()) { toast.error("Ingresa un correo."); return; }
    if (usuarios.find((u) => u.email === email)) { toast.error("Este correo ya está registrado."); return; }

    setLoading(true);
    const result = await assignRole(
      { email, rol },
      session?.user?.appToken ?? ""
    );
    setLoading(false);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    setEmail("");
    setRol("Portero");
    toast.success(result.message);
    await fetchUsuarios();
  };

  const handleEliminar = (id: number) => {
    setDeleting(id);
    setUsuarios((prev) => prev.filter((u) => u.id !== id));
    toast.success("Usuario eliminado.");
    setDeleting(null);
  };

  return (
    <AdminLayout title="Mantenedor | AccessGuard">
      <div className="space-y-8 p-6">
        <h2 className="text-xl font-bold">Mantenedor de Usuarios</h2>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-end">
              <div className="flex-1 space-y-2">
                <Label>Correo corporativo</Label>
                <Input
                  placeholder="usuario@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleRegistrar()}
                />
              </div>
              <div className="space-y-2">
                <Label>Rol</Label>
                <select
                  value={rol}
                  onChange={(e) => setRol(e.target.value as Rol)}
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="Portero">Portero</option>
                  <option value="Empleado">Empleado</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <Button
                onClick={handleRegistrar}
                disabled={loading}
                className="bg-[#7ded66] hover:bg-[#68db51] text-black font-semibold"
              >
                {loading
                  ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Registrando...</>
                  : "Registrar"
                }
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            {loadingUsuarios ? (
              <div className="flex justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
              </div>
            ) : usuarios.length === 0 ? (
              <p className="text-center text-gray-400 py-8">No hay usuarios registrados.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Correo</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usuarios.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell>{u.email}</TableCell>
                      <TableCell className="font-medium">{u.nombre}</TableCell>
                      <TableCell>{u.rol}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEliminar(u.id)}
                          disabled={deleting === u.id}
                        >
                          {deleting === u.id
                            ? <Loader2 className="w-4 h-4 animate-spin" />
                            : <Trash2 className="w-4 h-4 text-red-500" />
                          }
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}