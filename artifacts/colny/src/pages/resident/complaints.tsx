import { useGetMyResident, useListComplaints, useCreateComplaint } from "@workspace/api-client-react";
import { useState } from "react";
import { MessageSquare, Plus, CheckCircle2, CircleDashed, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { getListComplaintsQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";

const complaintSchema = z.object({
  title: z.string().min(1, "Required"),
  description: z.string().min(1, "Required"),
  category: z.enum(["plumbing", "electrical", "security", "housekeeping", "noise", "parking", "other"]),
  priority: z.enum(["low", "medium", "high"])
});

export default function ResidentComplaints() {
  const { data: me } = useGetMyResident();
  const { data: complaints } = useListComplaints({ residentId: me?.id });
  const createComplaint = useCreateComplaint();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof complaintSchema>>({
    resolver: zodResolver(complaintSchema),
    defaultValues: { category: "plumbing", priority: "medium" }
  });

  const onSubmit = (data: z.infer<typeof complaintSchema>) => {
    if (!me) return;
    createComplaint.mutate(
      { data: { ...data, residentId: me.id } },
      { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListComplaintsQueryKey() }); setOpen(false); form.reset(); } }
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Help Desk</h1>
        <Button onClick={() => setOpen(true)} className="rounded-full shadow-md bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> New Request
        </Button>
      </div>

      <div className="space-y-4">
        {complaints?.map(c => (
          <Card key={c.id} className="border-[#F0EBE1] shadow-none bg-white rounded-2xl overflow-hidden">
            <CardHeader className="pb-2 pt-4 px-5 border-b border-[#F0EBE1]/50 bg-muted/10">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{c.category}</div>
                <div className="flex items-center gap-1.5 text-xs font-medium">
                  {c.status === 'resolved' ? (
                    <span className="text-green-600 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Resolved</span>
                  ) : c.status === 'in_progress' ? (
                    <span className="text-primary flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" /> In Progress</span>
                  ) : (
                    <span className="text-yellow-600 flex items-center gap-1"><CircleDashed className="w-3.5 h-3.5" /> Open</span>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-5">
              <h3 className="font-semibold text-base mb-1">{c.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{c.description}</p>
              <div className="mt-4 text-[10px] text-muted-foreground flex justify-between items-center">
                <span>Filed on {format(new Date(c.createdAt), "MMM d, yyyy")}</span>
                {c.priority === 'high' && <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded-sm">High Priority</span>}
              </div>
            </CardContent>
          </Card>
        ))}
        {complaints?.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <p>You have no active requests.</p>
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[400px] rounded-3xl">
          <DialogHeader><DialogTitle>Raise a Request</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <FormField control={form.control} name="category" render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="plumbing">Plumbing</SelectItem>
                      <SelectItem value="electrical">Electrical</SelectItem>
                      <SelectItem value="housekeeping">Housekeeping</SelectItem>
                      <SelectItem value="security">Security</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )} />
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem><FormLabel>Summary</FormLabel><FormControl><Input className="rounded-xl" placeholder="E.g. Leaking tap in kitchen" {...field} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Details</FormLabel><FormControl><Textarea className="rounded-xl min-h-[100px]" placeholder="Please provide details..." {...field} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="priority" render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="low">Low - When possible</SelectItem>
                      <SelectItem value="medium">Medium - Needs attention</SelectItem>
                      <SelectItem value="high">High - Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )} />
              <Button type="submit" className="w-full rounded-xl h-12 mt-4">Submit Request</Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}