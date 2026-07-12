import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Building, Users, Clock, MessageSquare, Receipt, AlertCircle, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="text-muted-foreground mt-1">Community snapshot for today.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Occupancy"
          value={`${summary.occupiedFlats} / ${summary.totalFlats}`}
          subtitle={`${summary.vacantFlats} vacant flats`}
          icon={<Building className="w-4 h-4 text-muted-foreground" />}
        />
        <StatCard
          title="Total Residents"
          value={summary.totalResidents.toString()}
          subtitle="Registered profiles"
          icon={<Users className="w-4 h-4 text-muted-foreground" />}
        />
        <StatCard
          title="Visitors Today"
          value={summary.visitorsToday.toString()}
          subtitle="Checked in / Expected"
          icon={<Clock className="w-4 h-4 text-muted-foreground" />}
        />
        <StatCard
          title="Open Complaints"
          value={summary.openComplaints.toString()}
          subtitle="Requires attention"
          icon={<AlertCircle className="w-4 h-4 text-destructive" />}
          alert={summary.openComplaints > 0}
        />
        <StatCard
          title="Pending Bills"
          value={summary.pendingBills.toString()}
          subtitle={`${summary.overdueBills} overdue`}
          icon={<Receipt className="w-4 h-4 text-muted-foreground" />}
          alert={summary.overdueBills > 0}
        />
        <StatCard
          title="Revenue (Month)"
          value={`₹${summary.collectedThisMonth.toLocaleString()}`}
          subtitle={`₹${summary.dueThisMonth.toLocaleString()} remaining`}
          icon={<Receipt className="w-4 h-4 text-primary" />}
        />
        <StatCard
          title="Upcoming Bookings"
          value={summary.upcomingBookings.toString()}
          subtitle="Next 7 days"
          icon={<Calendar className="w-4 h-4 text-muted-foreground" />}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Pinned Notices</CardTitle>
          </CardHeader>
          <CardContent>
            {summary.pinnedNotices.length > 0 ? (
              <div className="space-y-4">
                {summary.pinnedNotices.map(notice => (
                  <div key={notice.id} className="flex items-start gap-4 p-3 rounded-lg border border-border bg-muted/20">
                    <MessageSquare className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium">{notice.title}</h4>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{notice.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No pinned notices
              </div>
            )}
          </CardContent>
        </Card>

        {/* Placeholder for a chart or recent activity */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-border hover:border-primary hover:bg-primary/5 cursor-pointer transition-colors text-center group">
                  <div className="w-10 h-10 mx-auto rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3 group-hover:scale-110 transition-transform">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <h4 className="font-medium text-sm">Resolve Complaints</h4>
                </div>
                <div className="p-4 rounded-xl border border-border hover:border-primary hover:bg-primary/5 cursor-pointer transition-colors text-center group">
                  <div className="w-10 h-10 mx-auto rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3 group-hover:scale-110 transition-transform">
                    <Clock className="w-5 h-5" />
                  </div>
                  <h4 className="font-medium text-sm">Approve Visitors</h4>
                </div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon, alert }: { title: string, value: string, subtitle: string, icon: React.ReactNode, alert?: boolean }) {
  return (
    <Card className={`shadow-sm transition-all duration-300 hover:shadow-md ${alert ? 'border-destructive/50' : ''}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className={`text-xs mt-1 ${alert ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
          {subtitle}
        </p>
      </CardContent>
    </Card>
  );
}
