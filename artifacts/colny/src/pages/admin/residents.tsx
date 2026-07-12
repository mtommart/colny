import { useListResidents, useCreateResident, useUpdateResident, useDeleteResident, useListFlats } from "@workspace/api-client-react";
import { useState } from "react";
import { Users, Plus, MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";
import { getListResidentsQueryKey } from "@workspace/api-client-react";

const residentSchema = z.object({
  name: z.string().min(1, "Required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(10, "Required"),
  role: z.enum(["owner", "tenant"]),
  flatId: z.coerce.number().min(1, "Select a flat"),
  avatarUrl: z.string().optional()
});

type FormValues = z.infer<typeof residentSchema>;

export default function AdminResidents() {
  const { data: residents, isLoading } = useListResidents();
  const { data: flats } = useListFlats();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const createResident = useCreateResident();
  const updateResident = useUpdateResident();
  const deleteResident = useDeleteResident();
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(residentSchema),
    defaultValues: { name: "", email: "", phone: "", role: "owner", flatId: 0, avatarUrl: "" }
  });

  const openNew = () => {
    setEditingId(null);
    form.reset({ name: "", email: "", phone: "", role: "owner", flatId: 0, avatarUrl: "" });
    setDialogOpen(true);
  };

  const openEdit = (res: any) => {
    setEditingId(res.id);
    form.reset({
      name: res.name, email: res.email, phone: res.phone, role: res.role, flatId: res.flatId, avatarUrl: res.avatarUrl || ""
    });
    setDialogOpen(true);
  };

  const onSubmit = (data: FormValues) => {
    if (editingId) {
      updateResident.mutate({ id: editingId, data }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListResidentsQueryKey() }); setDialogOpen(false); }
      });
    } else {
      createResident.mutate({ data }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListResidentsQueryKey() }); setDialogOpen(false); }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure?")) {
      deleteResident.mutate({ id }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getListResidentsQueryKey() })
      });
    }
  };

  const filtered = residents?.filter(r => r.name.toLowerCase().includes(search.toLowerCase()) || r.flatLabel.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            Residents
          </h1>
        </div>
        <Button onClick={openNew} className="rounded-full gap-2">
          <Plus className="w-4 h-4" /> Add Resident
        </Button>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-border">
          <Input placeholder="Search residents..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Resident</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Flat</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="w-[80px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered?.map(res => (
                <TableRow key={res.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-9 h-9 border border-border">
                        <AvatarImage src={res.avatarUrl || ""} />
                        <AvatarFallback className="bg-primary/10 text-primary">{res.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="font-medium text-sm">{res.name}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{res.phone}</div>
                    <div className="text-xs text-muted-foreground">{res.email}</div>
                  </TableCell>
                  <TableCell className="font-medium">{res.flatLabel}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">{res.role}</Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="w-4 h-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(res)}><Edit className="w-4 h-4 mr-2" /> Edit</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => handleDelete(res.id)}><Trash2 className="w-4 h-4 mr-2" /> Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? 'Edit' : 'Add'} Resident</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem><FormLabel>Email</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="flatId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Flat</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ? String(field.value) : undefined}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {flats?.map(f => <SelectItem key={f.id} value={String(f.id)}>{f.tower}-{f.unitNumber}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="role" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="owner">Owner</SelectItem>
                        <SelectItem value="tenant">Tenant</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" type="button" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button type="submit">{editingId ? 'Save' : 'Add'}</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}