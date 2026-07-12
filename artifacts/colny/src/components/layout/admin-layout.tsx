import { Link, useLocation } from "wouter";
import { Building, Users, Clock, MessageSquare, Receipt, Bell, Coffee, LayoutDashboard, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/flats", label: "Flats", icon: Building },
  { href: "/admin/residents", label: "Residents", icon: Users },
  { href: "/admin/visitors", label: "Visitors", icon: Clock },
  { href: "/admin/complaints", label: "Complaints", icon: MessageSquare },
  { href: "/admin/bills", label: "Billing", icon: Receipt },
  { href: "/admin/amenities", label: "Amenities", icon: Coffee },
  { href: "/admin/notices", label: "Notices", icon: Bell },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-card border-r border-border shrink-0 md:h-screen md:sticky top-0 flex flex-col">
        <div className="p-6 border-b border-border flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
            C
          </div>
          <span className="font-semibold text-lg tracking-tight">Colny Admin</span>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto flex md:block overflow-x-auto md:overflow-x-visible">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors shrink-0",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border mt-auto hidden md:block">
          <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <Settings className="w-4 h-4" />
            Switch to Resident
          </Link>
        </div>
      </aside>
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto bg-muted/30">
        <div className="p-6 md:p-10 max-w-6xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
