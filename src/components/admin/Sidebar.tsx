import { useSession, signOut } from "next-auth/react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Clipboard, List, LogOut, ChevronUp, Shield, Tag, Truck } from "lucide-react";
import Link from "next/link";
import AppLogo from "@/components/ui/AppLogo";

const menuItems = [
  { title: "Lista",                url: "/list",                     icon: List,      roles: ["Admin", "Portero"] },
  { title: "Mis invitaciones",     url: "/list",                     icon: List,      roles: ["Empleado"] },
  { title: "Invitar",              url: "/invite",                   icon: Clipboard, roles: ["Admin", "Empleado"] },
  { title: "Mantenedor usuarios",  url: "/admin/mantenedor-users",   icon: Shield,    roles: ["Admin"] },
  { title: "Mantenedor motivos",   url: "/admin/mantenedor-tags",    icon: Tag,       roles: ["Admin"] },
  { title: "Proveedores",          url: "/proveedores",              icon: Truck,     roles: ["Admin", "Portero"] },
];

export function AppSidebar() {
  const { data: session } = useSession();
  const rol = session?.user?.role ?? "";

  return (
    <Sidebar variant="sidebar" collapsible="icon">

      {/* Header del sidebar: logo + nombre */}
      <SidebarHeader className="px-3 py-4 border-b border-white/10">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-2">
              <SidebarTrigger className="text-white/70 hover:text-white hover:bg-white/10 shrink-0" />
              <div className="flex items-center gap-2 overflow-hidden group-data-[collapsible=icon]:hidden">
                <AppLogo width={22} height={22} inverted />
                <span className="text-white font-semibold text-sm tracking-wide truncate">
                  AccessGuard
                </span>
              </div>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Menú de navegación */}
      <SidebarContent className="pt-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-white/40 text-[10px] uppercase tracking-widest px-3 mb-1">
            Navegación
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems
                .filter((item) => item.roles.includes(rol))
                .map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      className="text-white/80 hover:text-white hover:bg-white/10 data-[active=true]:bg-white/15 data-[active=true]:text-white"
                    >
                      <Link href={item.url}>
                        <item.icon className="w-4 h-4 shrink-0" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer: usuario */}
      <SidebarFooter className="py-3 border-t border-white/10">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton className="w-full flex items-center px-3 py-2 text-white/80 hover:text-white hover:bg-white/10">
              <Avatar className="w-7 h-7 shrink-0">
                <AvatarImage
                  src={session?.user?.image || ""}
                  alt="Avatar"
                />
                <AvatarFallback className="text-xs bg-white/20 text-white">
                  {session?.user?.name?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col ml-2 truncate min-w-0">
                <span className="text-xs font-medium truncate">
                  {session?.user?.name || "Usuario"}
                </span>
                <span className="text-[10px] text-white/50 truncate">
                  {session?.user?.email || ""}
                </span>
              </div>
              <ChevronUp className="ml-auto w-4 h-4 shrink-0 opacity-50" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-52">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="text-sm">{session?.user?.name || "Usuario"}</span>
                <span className="text-xs text-muted-foreground font-normal">
                  {session?.user?.email}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/" })}>
              <LogOut className="w-4 h-4 mr-2" />
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
