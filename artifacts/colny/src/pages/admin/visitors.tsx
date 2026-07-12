import { useListVisitors, useUpdateVisitor } from "@workspace/api-client-react";
import { useState } from "react";
import { Clock, CheckCircle2, XCircle, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";
import { getListVisitorsQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function AdminVisitors() {
  const { data: visitors } = useListVisitors();
  const updateVisitor = useUpdateVisitor();
  const queryClient = useQueryClient();

  const setStatus = (id: number, status: "approved" | "denied" | "checked_in" | "checked_out") => {
    updateVisitor.mutate(
      { id, data: { status } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListVisitorsQueryKey() }) }
    );
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pending': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>;
      case 'approved': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Approved</Badge>;
      case 'denied': return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Denied</Badge>;
      case 'checked_in': return <Badge variant="default" className="bg-primary hover:bg-primary">Checked In</Badge>;
      case 'checked_out': return <Badge variant="secondary">Checked Out</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Clock className="w-6 h-6 text-primary" />
          Visitor Log
        </h1>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Visitor</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead>Host Resident</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Time</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visitors?.map(v => (
                <TableRow key={v.id}>
                  <TableCell>
                    <div className="font-medium text-sm">{v.name}</div>
                    <div className="text-xs text-muted-foreground">{v.phone} {v.vehicleNumber && `• ${v.vehicleNumber}`}</div>
                  </TableCell>
                  <TableCell className="capitalize">{v.purpose}</TableCell>
                  <TableCell>
                    <div className="font-medium text-sm">{v.flatLabel}</div>
                    <div className="text-xs text-muted-foreground">{v.residentName}</div>
                  </TableCell>
                  <TableCell>{getStatusBadge(v.status)}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {v.checkedInAt ? `In: ${format(new Date(v.checkedInAt), "p")}` : v.expectedAt ? `Expected: ${format(new Date(v.expectedAt), "p")}` : "N/A"}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">Manage</Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {v.status === 'pending' && (
                          <>
                            <DropdownMenuItem onClick={() => setStatus(v.id, "approved")}><CheckCircle2 className="w-4 h-4 mr-2 text-green-500"/> Approve</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setStatus(v.id, "denied")}><XCircle className="w-4 h-4 mr-2 text-red-500"/> Deny</DropdownMenuItem>
                          </>
                        )}
                        {v.status === 'approved' && (
                          <DropdownMenuItem onClick={() => setStatus(v.id, "checked_in")}>Check In</DropdownMenuItem>
                        )}
                        {v.status === 'checked_in' && (
                          <DropdownMenuItem onClick={() => setStatus(v.id, "checked_out")}>Check Out</DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}