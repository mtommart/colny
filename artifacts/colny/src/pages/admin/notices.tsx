import { useListNotices, useCreateNotice, useDeleteNotice } from "@workspace/api-client-react";
import { useState } from "react";
import { Bell, Plus, Trash2, Pin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useQueryClient } from "@tanstack/react-query";
import { getListNoticesQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";

const noticeSchema = z.object({
  title: z.string().min(1, "Required"),
  body: z.string().min(1, "Required"),
  category: z.enum(["general", "maintenance", "event", "emergency", "festival"]),
  pinned: z.boolean().default(false),
});

export default function AdminNotices() {
  const { data: notices } = useListNotices();
  const createNotice = useCreateNotice();
  const deleteNotice = useDeleteNotice();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof noticeSchema>>({
    resolver: zodResolver(noticeSchema),
    defaultValues: { category: "general", pinned: false }
  });

  const onSubmit = (data: z.infer<typeof noticeSchema>) => {
    createNotice.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListNoticesQueryKey() });
        setOpen(false);
        form.reset();
      }
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Bell className="w-6 h-6 text-primary" />
            Notice Board
          </h1>
        </div>
        <Button onClick={() => setOpen(true)} className="rounded-full gap-2">
          <Plus className="w-4 h-4" /> Post Notice
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {notices?.map(n => (
          <Card key={n.id} className={`overflow-hidden ${n.pinned ? 'border-primary shadow-primary/10' : ''}`}>
            <CardHeader className="pb-3 bg-muted/20">
              <div className="flex items-start justify-between">
                <Badge variant="outline" className="capitalize text-xs">{n.category}</Badge>
                {n.pinned && <Pin className="w-4 h-4 text-primary fill-primary" />}
              </div>
              <CardTitle className="text-lg mt-2">{n.title}</CardTitle>
              <CardDescription className="text-xs">{format(new Date(n.createdAt), "PPP")}</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 pb-0 relative pb-14">
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{n.body}</p>
              <div className="absolute bottom-4 right-4">
                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" 
                  onClick={() => {
                    if (confirm("Delete notice?")) deleteNotice.mutate({ id: n.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListNoticesQueryKey() }) })
                  }}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Post Community Notice</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="category" render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="event">Event</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                      <SelectItem value="festival">Festival</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="body" render={({ field }) => (
                <FormItem><FormLabel>Message</FormLabel><FormControl><Textarea className="min-h-[120px]" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="pinned" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Pin to Dashboard</FormLabel>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )} />
              <div className="flex justify-end pt-4"><Button type="submit">Post Notice</Button></div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}