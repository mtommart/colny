import { Link } from "wouter";
import { Building, Home } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "radial-gradient(#2B1C12 1px, transparent 1px)", backgroundSize: "32px 32px" }}></div>
      
      <div className="max-w-3xl w-full z-10">
        <div className="text-center mb-16 space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="w-16 h-16 bg-primary rounded-2xl mx-auto flex items-center justify-center mb-8 shadow-xl shadow-primary/20 rotate-3 transition-transform hover:rotate-0">
            <span className="text-3xl font-bold text-primary-foreground">C</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-foreground">
            Welcome to Colny
          </h1>
          <p className="text-xl text-muted-foreground max-w-xl mx-auto font-light">
            The smart gated-community platform. Choose your lens to experience the digital front door of modern living.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-150 fill-mode-both">
          <Link href="/admin" className="group relative bg-card hover:bg-accent/10 border border-border p-8 rounded-3xl shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-700">
              <Building className="w-32 h-32" />
            </div>
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                <Building className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-semibold mb-3 group-hover:text-primary transition-colors">I'm the Admin</h2>
              <p className="text-muted-foreground leading-relaxed">
                Mission control for the community. A precise, data-dense dashboard to manage flats, residents, billing, and daily operations.
              </p>
            </div>
          </Link>

          <Link href="/resident" className="group relative bg-card hover:bg-accent/10 border border-border p-8 rounded-3xl shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-700">
              <Home className="w-32 h-32" />
            </div>
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-secondary text-secondary-foreground flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                <Home className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-semibold mb-3 group-hover:text-primary transition-colors">I'm a Resident</h2>
              <p className="text-muted-foreground leading-relaxed">
                Your concierge for daily life. A calm, personal space to manage visitors, pay bills, book amenities, and stay updated.
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
