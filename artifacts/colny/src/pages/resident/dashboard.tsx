import { useGetMyResident, useGetDashboardSummary, useListVisitors, useListBills, useListBookings } from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { Clock, CheckCircle2, ChevronRight, Receipt, Coffee } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function ResidentDashboard() {
  const { data: me, isLoading: meLoading } = useGetMyResident();
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary();
  const { data: visitors } = useListVisitors();
  const { data: bills } = useListBills();
  const { data: bookings } = useListBookings();

  if (meLoading || summaryLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }

  if (!me) return null;

  const upcomingVisitors = visitors?.filter(v => v.status === "pending" || v.status === "approved").slice(0, 3) || [];
  const pendingBills = bills?.filter(b => b.status === "pending" || b.status === "overdue") || [];
  const upcomingBookings = bookings?.filter(b => b.status === "confirmed").slice(0, 2) || [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Welcome & Digital ID Card */}
      <div className="relative overflow-hidden rounded-3xl bg-[#2B1C12] text-[#FDFBF7] p-8 shadow-xl shadow-primary/10">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-primary/20 rounded-full blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <Avatar className="w-20 h-20 border-2 border-primary/30">
              <AvatarImage src={me.avatarUrl || ""} />
              <AvatarFallback className="bg-primary/20 text-primary text-xl">
                {me.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-medium tracking-tight mb-1">Good day, {me.name.split(' ')[0]}</h1>
              <p className="text-primary/80 flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
                {me.flatLabel} • {me.role === "owner" ? "Owner" : "Tenant"}
              </p>
            </div>
          </div>
          
          {pendingBills.length > 0 && (
            <Link href="/resident/bills" className="bg-white/10 hover:bg-white/20 backdrop-blur-md transition-colors border border-white/10 rounded-2xl p-4 flex items-center gap-4 group">
              <div className="bg-destructive/20 text-destructive-foreground p-2 rounded-xl">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm text-white/70">Pending Due</div>
                <div className="font-semibold">₹{pendingBills.reduce((acc, b) => acc + b.amount, 0).toLocaleString()}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/50 group-hover:translate-x-1 transition-transform ml-2" />
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Visitors Card */}
        <Card className="border-[#F0EBE1] shadow-none bg-white rounded-3xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-[#F0EBE1]/50 bg-muted/10">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              Expected Visitors
            </CardTitle>
            <Link href="/resident/visitors" className="text-sm text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="p-0">
            {upcomingVisitors.length > 0 ? (
              <div className="divide-y divide-[#F0EBE1]/50">
                {upcomingVisitors.map(visitor => (
                  <div key={visitor.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                    <div>
                      <div className="font-medium text-sm">{visitor.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 capitalize">{visitor.purpose} • {visitor.status}</div>
                    </div>
                    {visitor.status === 'approved' ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <div className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded-full font-medium">
                        Awaiting
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground text-sm flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                  <Users className="w-5 h-5 opacity-50" />
                </div>
                No visitors expected today
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notices & Bookings Stack */}
        <div className="space-y-6">
          <Card className="border-[#F0EBE1] shadow-none bg-white rounded-3xl overflow-hidden">
            <CardHeader className="pb-3 border-b border-[#F0EBE1]/50 bg-muted/10">
              <CardTitle className="text-lg font-medium flex items-center gap-2">
                <Coffee className="w-4 h-4 text-primary" />
                Upcoming Bookings
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              {upcomingBookings.length > 0 ? (
                <div className="space-y-3">
                  {upcomingBookings.map(b => (
                    <div key={b.id} className="flex items-center gap-4 bg-muted/30 p-3 rounded-2xl">
                      <div className="bg-white border border-[#F0EBE1] w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0 shadow-sm">
                        <span className="text-[10px] uppercase font-bold text-muted-foreground">{format(new Date(b.date), 'MMM')}</span>
                        <span className="font-semibold text-primary leading-none">{format(new Date(b.date), 'dd')}</span>
                      </div>
                      <div>
                        <div className="font-medium text-sm">{b.amenityName}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{b.timeSlot}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-muted-foreground text-sm">
                  No upcoming bookings
                </div>
              )}
            </CardContent>
          </Card>

          {summary?.pinnedNotices && summary.pinnedNotices.length > 0 && (
             <div className="bg-primary/5 border border-primary/10 rounded-3xl p-5 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                 <Bell className="w-16 h-16 text-primary" />
               </div>
               <div className="relative z-10">
                 <h3 className="font-medium text-primary mb-3 text-sm flex items-center gap-2">
                   Community Notice
                 </h3>
                 <div className="space-y-4">
                   {summary.pinnedNotices.slice(0, 1).map(notice => (
                     <div key={notice.id}>
                       <h4 className="font-medium mb-1">{notice.title}</h4>
                       <p className="text-sm text-muted-foreground line-clamp-2">{notice.body}</p>
                     </div>
                   ))}
                 </div>
                 <Link href="/resident/notices" className="inline-block mt-4 text-sm font-medium text-primary hover:underline">
                   View Notice Board →
                 </Link>
               </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { Users, Bell } from "lucide-react";
