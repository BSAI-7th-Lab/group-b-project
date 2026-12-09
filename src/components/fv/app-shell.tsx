import { Link } from "@tanstack/react-router";
import { Menu, ScanLine } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { APP_NAME, APP_VERSION } from "@/lib/fabric-data";
import { NAV_ITEMS } from "./nav-items";

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
        <ScanLine className="size-5" aria-hidden />
      </div>
      <div className="leading-tight">
        <div className="font-display text-[0.95rem] font-bold text-sidebar-foreground">
          FabricVision
        </div>
        <div className="text-[0.7rem] font-medium tracking-wide text-sidebar-muted">
          AI Quality Inspection
        </div>
      </div>
    </div>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Main navigation" className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          activeOptions={{ exact: item.to === "/" }}
          className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground"
        >
          <item.icon
            className="size-[18px] shrink-0 transition-colors group-data-[status=active]:text-sidebar-primary"
            aria-hidden
          />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function SidebarFooter() {
  return (
    <div className="rounded-lg border border-sidebar-border px-3 py-3">
      <div className="text-xs font-semibold text-sidebar-foreground">{APP_NAME}</div>
      <div className="mt-0.5 text-[0.7rem] text-sidebar-muted">YOLOv8n · PSO · {APP_VERSION}</div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col justify-between bg-sidebar px-4 py-6 lg:flex">
        <div className="flex flex-col gap-8">
          <div className="px-2">
            <Brand />
          </div>
          <NavList />
        </div>
        <SidebarFooter />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-sidebar px-4 py-3 lg:hidden">
        <Brand />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            aria-label="Open navigation menu"
            className="flex size-10 items-center justify-center rounded-lg text-sidebar-foreground hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent
            side="left"
            className="flex w-72 flex-col justify-between border-sidebar-border bg-sidebar px-4 py-6 text-sidebar-foreground"
          >
            <div className="flex flex-col gap-8">
              <SheetTitle className="px-2">
                <Brand />
              </SheetTitle>
              <NavList onNavigate={() => setOpen(false)} />
            </div>
            <SidebarFooter />
          </SheetContent>
        </Sheet>
      </header>

      <main id="main" className="lg:pl-64">
        <div className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}
