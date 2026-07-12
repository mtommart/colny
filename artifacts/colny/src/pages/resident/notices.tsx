import { useListNotices } from "@workspace/api-client-react";
import { Bell, Pin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";

export default function ResidentNotices() {
  const { data: notices } = useListNotices();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notice Board</h1>
      </div>

      <div className="space-y-4">
        {notices?.map(n => (
          <Card key={n.id} className={`border-[#F0EBE1] shadow-none bg-white rounded-3xl overflow-hidden ${n.pinned ? 'border-primary/30 ring-1 ring-primary/10' : ''}`}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${n.category === 'emergency' ? 'bg-red-50 text-red-500' : 'bg-primary/10 text-primary'}`}>
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-lg leading-none">{n.title}</h2>
                    <div className="text-xs text-muted-foreground mt-1.5">{format(new Date(n.createdAt), "MMM d, yyyy")}</div>
                  </div>
                </div>
                {n.pinned && <Pin className="w-4 h-4 text-primary fill-primary opacity-50" />}
              </div>
              <div className="pl-13 relative">
                <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{n.body}</p>
                <div className="mt-4 pt-4 border-t border-[#F0EBE1]/50 text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
                  {n.category} Update
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {notices?.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <Bell className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <p>No community notices at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}