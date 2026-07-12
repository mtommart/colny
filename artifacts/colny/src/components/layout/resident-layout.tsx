import { Link, useLocation } from "wouter";
import { Home, Users, MessageSquare, Receipt, Coffee, Bell, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetMyResident } from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const NAV_ITEMS = [
  { href: "/resident", label: "Home", icon: Home },
  { href: "/resident/visitors", label: "Visitors", icon: Users },
  { href: "/resident/complaints", label: "Help", icon: MessageSquare },
  { href: "/resident/bills", label: "Bills", icon: Receipt },
  { href: "/resident/amenities", label: "Book", icon: Coffee },
  { href: "/resident/notices", label: "Notices", icon: Bell },
];

export function ResidentLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: me } = useGetMyResident();

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col font-sans">
      <header className="bg-white border-b border-[#F0EBE1] sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold text-sm">
              C
            </div>
            <span className="font-semibold text-foreground tracking-tight hidden sm:inline-block">Colny</span>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = location === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-3 py-2 rounded-full text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-primary/5 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4">
            {me && (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-medium leading-none">{me.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{me.flatLabel}</div>
                </div>
                <Avatar className="w-8 h-8 border border-[#F0EBE1]">
                  <AvatarImage src={me.avatarUrl || ""} />
                  <AvatarFallback className="bg-primary/10 text-primary text-xs">
                    {me.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </div>
            )}
            <Link href="/" className="text-muted-foreground hover:text-foreground p-2 rounded-full hover:bg-muted transition-colors">
              <LogOut className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-12">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#F0EBE1] flex items-center justify-around px-2 pb-safe pt-2 z-50 h-16 shadow-[0_-4px_24px_rgba(0,0,0,0.02)]">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full gap-1 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className={cn("w-5 h-5", isActive ? "stroke-[2.5px]" : "stroke-2")} />
              <span className="text-[10px] font-medium leading-none">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
