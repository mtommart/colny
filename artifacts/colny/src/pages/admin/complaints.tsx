import { useListComplaints, useUpdateComplaint } from "@workspace/api-client-react";
import { MessageSquare, AlertCircle, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";
import { getListComplaintsQueryKey } from "@workspace/api-client-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format } from "date-fns";

export default function AdminComplaints() {
  const { data: complaints } = useListComplaints();
  const updateComplaint = useUpdateComplaint();
  const queryClient = useQueryClient();

  const setStatus = (id: number, status: "open" | "in_progress" | "resolved") => {
    updateComplaint.mutate(
      { id, data: { status } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListComplaintsQueryKey() }) }
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-primary" />
          Complaints
        </h1>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Details</TableHead>
              <TableHead>Resident</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {complaints?.map(c => (
              <TableRow key={c.id}>
                <TableCell>
                  <div className="font-medium text-sm">{c.title}</div>
                  <div className="text-xs text-muted-foreground mt-1 line-clamp-1 max-w-md">{c.description}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">{c.category} • {format(new Date(c.createdAt), "MMM d")}</div>
                </TableCell>
                <TableCell>
                  <div className="font-medium text-sm">{c.flatLabel}</div>
                  <div className="text-xs text-muted-foreground">{c.residentName}</div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={
                    c.priority === 'high' ? 'bg-red-50 text-red-700 border-red-200' :
                    c.priority === 'medium' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : ''
                  }>
                    {c.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={c.status === 'resolved' ? 'secondary' : c.status === 'in_progress' ? 'default' : 'destructive'} className="shadow-none">
                    {c.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon"><MoreHorizontal className="w-4 h-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setStatus(c.id, "open")}>Mark Open</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setStatus(c.id, "in_progress")}>Mark In Progress</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setStatus(c.id, "resolved")}>Mark Resolved</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}