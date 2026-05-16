# AccessGuard — Sistema de Control de Acceso

## Problemática

Las organizaciones con oficinas físicas o recintos que reciben visitas frecuentes —clientes, proveedores, candidatos— enfrentan un problema común: el control de acceso se gestiona de forma manual o fragmentada, usando hojas de cálculo, registros en papel o sistemas desconectados entre sí.

Esto genera:

- **Falta de trazabilidad:** No se sabe quién autorizó una visita, a qué hora ingresó ni si fue registrada.
- **Cuellos de botella en portería:** El portero no tiene información previa sobre los visitantes esperados.
- **Sin distinción de roles:** Cualquier empleado puede registrar visitas sin control ni auditoría.
- **Proceso reactivo:** La visita llega y recién ahí se gestiona, en lugar de anticiparse con una invitación previa.

## Solución

**AccessGuard** es una plataforma web de gestión de visitas e invitaciones que digitaliza y centraliza el control de acceso. Los empleados registran sus visitas con anticipación, portería recibe la lista en tiempo real, y administración mantiene visibilidad total del flujo de personas.

### Funcionalidades principales

| Módulo | Descripción |
|---|---|
| **Invitaciones** | Los empleados registran visitas anticipadas con datos del visitante, motivo y fecha |
| **Lista de visitas** | Vista en tiempo real para portería con estado de cada visita (Pendiente, Ingresó, Cancelada) |
| **Proveedores** | Gestión separada para el ingreso de proveedores con sus propios flujos |
| **Mantenedor de usuarios** | Alta y asignación de roles a los usuarios del sistema |
| **Mantenedor de motivos** | Configuración de los tipos de visita disponibles |
| **Autenticación** | Login con Google OAuth, sesión gestionada con NextAuth.js |

### Roles del sistema

| Rol | Permisos |
|---|---|
| **Admin** | Acceso total — gestión de usuarios, motivos, lista e invitaciones |
| **Empleado** | Crear y ver sus propias invitaciones |
| **Portero** | Ver lista de visitas y proveedores en tiempo real |

---

## Stack tecnológico

| Tecnología | Versión | Uso |
|---|---|---|
| Next.js | 15 | Framework principal (Pages Router) |
| React | 19 | UI |
| TypeScript | 5 | Tipado estático |
| Tailwind CSS | 4 | Estilos |
| Shadcn UI | — | Componentes de interfaz |
| NextAuth.js | 4 | Autenticación con Google OAuth |
| Sonner | 2 | Notificaciones toast |
| Lucide React | — | Iconos |
| pnpm | 10 | Gestor de paquetes |

## Arquitectura

El frontend en Next.js actúa como intermediario entre el cliente y el backend mediante un proxy API dinámico. El cliente nunca llama al backend directamente — todas las peticiones pasan por `/api/proxy/[...path].ts`, que adjunta el Bearer token JWT automáticamente.

```
Cliente → /api/proxy/<ruta> → API_BASE_URL/<ruta>
```

El token JWT del backend se obtiene al momento del login (intercambiando el token de Google) y se almacena en la sesión de NextAuth. El rol del usuario se extrae del payload del JWT.

---

## Instalación

### Requisitos

- Node.js 18+
- pnpm 10+
- Backend REST compatible (configurable vía variables de entorno)

```bash
npm install -g pnpm
```

---

## Estructura del proyecto

```
src/
├── components/
│   ├── admin/Sidebar.tsx           # Menú lateral con control de roles
│   └── ui/                         # Componentes Shadcn UI + AppLogo
├── layouts/
│   ├── AdminLayout.tsx             # Layout autenticado (header + sidebar)
│   └── AuthLayout.tsx              # Layout de login
├── lib/
│   ├── api/                        # Funciones de acceso a la API proxy
│   ├── apiClient.ts                # Gestión de tokens JWT con caché y refresh
│   └── utils.ts                    # Función cn()
├── pages/
│   ├── api/
│   │   ├── auth/[...nextauth].ts   # Configuración NextAuth + intercambio de token
│   │   └── proxy/[...path].ts      # Proxy dinámico hacia el backend
│   ├── admin/                      # Panel de administración
│   ├── list/                       # Lista de visitas (portería)
│   ├── invite/                     # Crear invitaciones (empleados)
│   ├── proveedores/                # Gestión de proveedores
│   └── index.tsx                   # Login
├── types/
│   └── next-auth.d.ts              # Tipos extendidos de NextAuth
└── middleware.ts                   # Protección de rutas por sesión
```


