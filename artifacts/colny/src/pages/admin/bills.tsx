import { useListBills, useCreateBill, useUpdateBill, useListResidents } from "@workspace/api-client-react";
import { useState } from "react";
import { Receipt, Plus, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { getListBillsQueryKey, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";

const billSchema = z.object({
  residentId: z.coerce.number().min(1, "Required"),
  period: z.string().min(1, "Required"),
  amount: z.coerce.number().min(1, "Required"),
  dueDate: z.string().min(1, "Required"),
});

export default function AdminBills() {
  const { data: bills } = useListBills();
  const { data: residents } = useListResidents();
  const createBill = useCreateBill();
  const updateBill = useUpdateBill();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof billSchema>>({
    resolver: zodResolver(billSchema),
    defaultValues: { period: "Oct 2023", amount: 5000, dueDate: new Date().toISOString().split('T')[0] }
  });

  const onSubmit = (data: z.infer<typeof billSchema>) => {
    createBill.mutate({ data: { ...data, lateFee: 0 } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBillsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        setOpen(false);
      }
    });
  };

  const markPaid = (id: number) => {
    updateBill.mutate({ id, data: { status: "paid" } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBillsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      }
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Receipt className="w-6 h-6 text-primary" />
            Maintenance Bills
          </h1>
        </div>
        <Button onClick={() => setOpen(true)} className="rounded-full gap-2">
          <Plus className="w-4 h-4" /> Issue Bill
        </Button>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Resident</TableHead>
              <TableHead>Period</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bills?.map(b => (
              <TableRow key={b.id}>
                <TableCell>
                  <div className="font-medium text-sm">{b.flatLabel}</div>
                  <div className="text-xs text-muted-foreground">{b.residentName}</div>
                </TableCell>
                <TableCell>{b.period}</TableCell>
                <TableCell className="font-medium text-primary">₹{b.amount.toLocaleString()}</TableCell>
                <TableCell className="text-sm">{format(new Date(b.dueDate), "MMM d, yyyy")}</TableCell>
                <TableCell>
                  <Badge variant={b.status === 'paid' ? 'secondary' : b.status === 'overdue' ? 'destructive' : 'outline'} className={b.status === 'pending' ? 'bg-yellow-50 text-yellow-700 border-yellow-200 shadow-none' : 'shadow-none'}>
                    {b.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {b.status !== 'paid' && (
                    <Button size="sm" variant="outline" onClick={() => markPaid(b.id)}>
                      <CheckCircle2 className="w-4 h-4 mr-2" /> Mark Paid
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Issue New Bill</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="residentId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Resident</FormLabel>
                  <Select onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select resident" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {residents?.map(r => <SelectItem key={r.id} value={String(r.id)}>{r.flatLabel} - {r.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="period" render={({ field }) => (
                  <FormItem><FormLabel>Period</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="amount" render={({ field }) => (
                  <FormItem><FormLabel>Amount (₹)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField control={form.control} name="dueDate" render={({ field }) => (
                <FormItem><FormLabel>Due Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="flex justify-end pt-4"><Button type="submit" disabled={createBill.isPending}>Issue Bill</Button></div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}