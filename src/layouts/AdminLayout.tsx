import { AppSidebar } from "@/components/admin/Sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import Head from "next/head";
import { useSidebarPersistence } from "@/hooks/useSidebarPersistence";
import AppLogo from "@/components/ui/AppLogo";

export default function AdminLayout({
  children,
  breadcrumb,
  title = "Admin | AccessGuard",
}: {
  children: React.ReactNode;
  breadcrumb?: React.ReactNode;
  title?: string;
}) {
  const { defaultOpen, isLoaded } = useSidebarPersistence();

  if (!isLoaded) {
    return (
      <>
        <Head>
          <title>{title}</title>
        </Head>
        <div className="flex h-screen items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-teal-600"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>{title}</title>
      </Head>

      <SidebarProvider defaultOpen={defaultOpen} className="w-full max-w-full overflow-hidden">
        <AppSidebar />
              <SidebarInset className="overflow-hidden min-w-0 w-full h-screen flex flex-col">
          <header className="sticky top-0 z-50 flex h-14 shrink-0 items-center bg-white border-b border-gray-100 px-5 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
            <div className="flex items-center gap-3">
              <a href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <AppLogo width={28} height={28} />
                <span className="text-sm font-semibold text-gray-800 hidden sm:block">AccessGuard</span>
              </a>

              <Separator orientation="vertical" className="h-4 mx-1" />

              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden md:block">
                  </BreadcrumbItem>
                  {breadcrumb && (
                    <>
                      <BreadcrumbSeparator className="hidden md:block" />
                      {breadcrumb}
                    </>
                  )}
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header>
          <div className="flex-1 overflow-y-auto overflow-x-hidden">
            <div className="p-4 space-y-4">
              <div className="mx-auto w-full min-w-0 max-w-full">
                {children}
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </>
  );
}
