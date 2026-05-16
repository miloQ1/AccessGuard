//src/pages/index.tsx
import { getSession, signIn } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import AuthLayout from "@/layouts/AuthLayout";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import AppLogo from "@/components/ui/AppLogo";
import { ShieldCheck, CalendarCheck, Users } from "lucide-react";

const features = [
  { icon: CalendarCheck, label: "Invitaciones anticipadas" },
  { icon: ShieldCheck,   label: "Control de acceso en tiempo real de invitados y proveedores" },
  { icon: Users,         label: "Roles diferenciados por función" },
];

export default function Login() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (router.query.error === "AccessDenied") {
      setErrorMessage("Acceso denegado. Tu cuenta no está autorizada.");
    }
  }, [router.query.error]);

  return (
    <AuthLayout>
      <div className="w-full lg:grid lg:min-h-screen lg:grid-cols-2">

        {/* Panel izquierdo — branding */}
        <div
          className="hidden lg:flex flex-col items-center justify-center h-screen px-14"
          style={{ backgroundColor: "#0f766e" }}
        >
          <AppLogo width={80} inverted />
          <h1 className="mt-6 text-4xl font-bold text-white tracking-tight">
            AccessGuard
          </h1>
          <p className="mt-2 text-sm" style={{ color: "#99f6e4" }}>
            Sistema de control de acceso
          </p>

          <div className="mt-12 w-full max-w-xs space-y-5">
            {features.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-4">
                <div
                  className="flex items-center justify-center w-9 h-9 rounded-lg shrink-0"
                  style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
                >
                  <Icon size={18} color="white" />
                </div>
                <span className="text-sm text-white">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Panel derecho — formulario */}
        <div className="flex items-center justify-center h-screen p-8 bg-white">
          <div className="w-full max-w-sm space-y-8">

            {/* Logo móvil */}
            <div className="flex flex-col items-center lg:hidden space-y-2">
              <AppLogo width={56} />
              <span className="text-lg font-semibold" style={{ color: "#0d9488" }}>
                AccessGuard
              </span>
            </div>

            {/* Encabezado */}
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-gray-900">Iniciar sesión</h2>
              <p className="text-sm text-gray-500">
                Usa tu cuenta Google para acceder a la plataforma
              </p>
            </div>

            {/* Error */}
            {errorMessage && (
              <Alert variant="destructive">
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            )}

            {/* Botón Google */}
            <Button
              className="w-full flex items-center justify-center gap-3 text-white"
              style={{ backgroundColor: "#0d9488" }}
              onClick={() => signIn("google", { callbackUrl: "/" })}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 50 50"
                width="20px"
                height="20px"
                fill="white"
              >
                <path d="M 25.996094 48 C 13.3125 48 2.992188 37.683594 2.992188 25 C 2.992188 12.316406 13.3125 2 25.996094 2 C 31.742188 2 37.242188 4.128906 41.488281 7.996094 L 42.261719 8.703125 L 34.675781 16.289063 L 33.972656 15.6875 C 31.746094 13.78125 28.914063 12.730469 25.996094 12.730469 C 19.230469 12.730469 13.722656 18.234375 13.722656 25 C 13.722656 31.765625 19.230469 37.269531 25.996094 37.269531 C 30.875 37.269531 34.730469 34.777344 36.546875 30.53125 L 24.996094 30.53125 L 24.996094 20.175781 L 47.546875 20.207031 L 47.714844 21 C 48.890625 26.582031 47.949219 34.792969 43.183594 40.667969 C 39.238281 45.53125 33.457031 48 25.996094 48 Z" />
              </svg>
              Continuar con Google
            </Button>

            <p className="text-center text-xs text-gray-400">
              Solo cuentas autorizadas tienen acceso
            </p>
          </div>
        </div>

      </div>
    </AuthLayout>
  );
}

export async function getServerSideProps(context: any) {
  const session = await getSession(context);
  if (session) {
    const rol = (session.user as any)?.role;
    return {
      redirect: {
        destination: rol === "Empleado" ? "/invite" : "/list",
        permanent: false,
      },
    };
  }
  return { props: {} };
}
