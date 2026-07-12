import { useGetMyResident, useListVisitors, useCreateVisitor } from "@workspace/api-client-react";
import { useState } from "react";
import { Users, Plus, CarFront, Package, Clock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { getListVisitorsQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";

const visitorSchema = z.object({
  name: z.string().min(1, "Required"),
  phone: z.string().min(10, "Required"),
  purpose: z.enum(["guest", "delivery", "cab", "maid", "driver", "service", "other"]),
  vehicleNumber: z.string().optional(),
  expectedAt: z.string().optional(),
});

export default function ResidentVisitors() {
  const { data: me } = useGetMyResident();
  const { data: visitors } = useListVisitors({ residentId: me?.id });
  const createVisitor = useCreateVisitor();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof visitorSchema>>({
    resolver: zodResolver(visitorSchema),
    defaultValues: { purpose: "guest" }
  });

  const onSubmit = (data: z.infer<typeof visitorSchema>) => {
    if (!me) return;
    createVisitor.mutate(
      { data: { ...data, residentId: me.id, expectedAt: data.expectedAt ? new Date(data.expectedAt).toISOString() : undefined } }, 
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListVisitorsQueryKey() });
          setOpen(false);
          form.reset();
        }
      }
    );
  };

  const activeVisitors = visitors?.filter(v => v.status !== "checked_out") || [];
  const pastVisitors = visitors?.filter(v => v.status === "checked_out") || [];

  const getIcon = (purpose: string) => {
    if (purpose === 'delivery') return <Package className="w-5 h-5 text-blue-500" />;
    if (purpose === 'cab') return <CarFront className="w-5 h-5 text-yellow-500" />;
    if (purpose === 'guest') return <Users className="w-5 h-5 text-primary" />;
    return <Clock className="w-5 h-5 text-muted-foreground" />;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Visitors</h1>
        <Button onClick={() => setOpen(true)} className="rounded-full shadow-md bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" /> Pre-approve
        </Button>
      </div>

      {activeVisitors.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active & Expected</h2>
          <div className="grid gap-4">
            {activeVisitors.map(v => (
              <Card key={v.id} className="border-[#F0EBE1] shadow-none bg-white rounded-2xl overflow-hidden">
                <CardContent className="p-0 flex items-center">
                  <div className="p-4 bg-muted/10 border-r border-[#F0EBE1] flex items-center justify-center shrink-0 w-16">
                    {getIcon(v.purpose)}
                  </div>
                  <div className="p-4 flex-1 flex justify-between items-center">
                    <div>
                      <div className="font-semibold">{v.name}</div>
                      <div className="text-sm text-muted-foreground capitalize">{v.purpose} • {v.phone}</div>
                    </div>
                    <div className="text-right">
                      {v.status === 'checked_in' ? (
                        <div className="flex flex-col items-end">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-md">
                            <ShieldCheck className="w-3 h-3" /> Inside
                          </span>
                        </div>
                      ) : v.status === 'approved' ? (
                        <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded-md">Approved</span>
                      ) : (
                        <span className="text-xs font-medium bg-muted text-muted-foreground px-2 py-1 rounded-md capitalize">{v.status}</span>
                      )}
                      {v.expectedAt && v.status !== 'checked_in' && (
                        <div className="text-[10px] text-muted-foreground mt-1">Exp: {format(new Date(v.expectedAt), "p")}</div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {pastVisitors.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Past Visitors</h2>
          <div className="grid gap-3 opacity-70">
            {pastVisitors.map(v => (
              <div key={v.id} className="flex items-center gap-4 py-2 border-b border-[#F0EBE1] last:border-0">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  {getIcon(v.purpose)}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium">{v.name}</div>
                  <div className="text-xs text-muted-foreground">{v.checkedInAt ? format(new Date(v.checkedInAt), "MMM d, h:mm a") : ''}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[400px] rounded-3xl">
          <DialogHeader>
            <DialogTitle>Pre-approve Visitor</DialogTitle>
            <DialogDescription>Let security know someone is arriving.</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <FormField control={form.control} name="purpose" render={({ field }) => (
                <FormItem>
                  <FormLabel>Type of Visitor</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="guest">Guest / Friend</SelectItem>
                      <SelectItem value="delivery">Delivery</SelectItem>
                      <SelectItem value="cab">Cab / Taxi</SelectItem>
                      <SelectItem value="service">Service / Repair</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )} />
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Name</FormLabel><FormControl><Input className="rounded-xl" {...field} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input className="rounded-xl" {...field} /></FormControl></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="expectedAt" render={({ field }) => (
                  <FormItem><FormLabel>Expected Date/Time</FormLabel><FormControl><Input type="datetime-local" className="rounded-xl" {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="vehicleNumber" render={({ field }) => (
                  <FormItem><FormLabel>Vehicle No. (Opt)</FormLabel><FormControl><Input className="rounded-xl" {...field} /></FormControl></FormItem>
                )} />
              </div>
              <Button type="submit" className="w-full rounded-xl h-12 text-base mt-2" disabled={createVisitor.isPending}>Send to Security</Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}