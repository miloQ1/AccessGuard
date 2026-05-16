import * as XLSX from "xlsx";
import type { GuestForm } from "@/types/forms";

export const descargarPlantilla = () => {
  const datos = [
    ["TipoDocumento", "NumeroDocumento", "Nombre", "Apellido", "Patente"],
    ["RUT/DNI/Pasaporte","RUT → con guión, sin puntos. Ej: 12345678-9","","","Ej: XXVV44"],
  ];

  const ws = XLSX.utils.aoa_to_sheet(datos);

  ws["!cols"] = [
    { wch: 45 },
    { wch: 35 },
    { wch: 20 },
    { wch: 20 },
    { wch: 15 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Invitados");
  XLSX.writeFile(wb, "plantilla_invitados.xlsx");
};

export const leerExcelInvitados = (
  file: File,
  onSuccess: (guests: GuestForm[]) => void,
  onError: (msg: string) => void
) => {
  const reader = new FileReader();
  reader.onload = (event) => {
    const data = event.target?.result;
    const wb = XLSX.read(data, { type: "binary" });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 });

    const nuevos: GuestForm[] = rows
      .slice(2) // ← salta encabezado y fila de instrucciones
      .filter((row) => row[0] && row[1] && row[2] && row[3])
      .map((row) => ({
        id: crypto.randomUUID(),
        tipoDocumento: (String(row[0] ?? "").trim() as "RUT" | "DNI" | "Pasaporte") || "RUT",
        numeroDocumento: String(row[1] ?? "").trim(),
        firstName: String(row[2] ?? "").trim(),
        lastName: String(row[3] ?? "").trim(),
        carLicensePlate: String(row[4] ?? "").trim(),
      }));

    if (nuevos.length === 0) {
      onError("No se encontraron invitados válidos en el archivo.");
      return;
    }

    onSuccess(nuevos);
  };
  reader.readAsBinaryString(file);
};