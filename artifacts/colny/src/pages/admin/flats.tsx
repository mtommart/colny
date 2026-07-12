import { useListFlats, useCreateFlat, useUpdateFlat, useDeleteFlat } from "@workspace/api-client-react";
import { useState } from "react";
import { Building, Plus, MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { getListFlatsQueryKey } from "@workspace/api-client-react";

const flatSchema = z.object({
  unitNumber: z.string().min(1, "Required"),
  tower: z.string().min(1, "Required"),
  floor: z.coerce.number().min(0, "Required"),
  type: z.enum(["1bhk", "2bhk", "3bhk", "4bhk", "penthouse"]),
  status: z.enum(["occupied", "vacant"]),
});

type FlatFormValues = z.infer<typeof flatSchema>;

export default function AdminFlats() {
  const { data: flats, isLoading } = useListFlats();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const createFlat = useCreateFlat();
  const updateFlat = useUpdateFlat();
  const deleteFlat = useDeleteFlat();
  const queryClient = useQueryClient();

  const form = useForm<FlatFormValues>({
    resolver: zodResolver(flatSchema),
    defaultValues: {
      unitNumber: "",
      tower: "A",
      floor: 1,
      type: "2bhk",
      status: "vacant"
    }
  });

  const openNew = () => {
    setEditingId(null);
    form.reset({
      unitNumber: "",
      tower: "A",
      floor: 1,
      type: "2bhk",
      status: "vacant"
    });
    setDialogOpen(true);
  };

  const openEdit = (flat: any) => {
    setEditingId(flat.id);
    form.reset({
      unitNumber: flat.unitNumber,
      tower: flat.tower,
      floor: flat.floor,
      type: flat.type,
      status: flat.status
    });
    setDialogOpen(true);
  };

  const onSubmit = (data: FlatFormValues) => {
    if (editingId) {
      updateFlat.mutate(
        { id: editingId, data },
        { onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListFlatsQueryKey() });
            setDialogOpen(false);
          }
        }
      );
    } else {
      createFlat.mutate(
        { data },
        { onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListFlatsQueryKey() });
            setDialogOpen(false);
          }
        }
      );
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this flat?")) {
      deleteFlat.mutate({ id }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getListFlatsQueryKey() })
      });
    }
  };

  const filtered = flats?.filter(f => 
    f.unitNumber.toLowerCase().includes(search.toLowerCase()) || 
    f.tower.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Building className="w-6 h-6 text-primary" />
            Flats & Units
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Manage physical units in the community.</p>
        </div>
        <Button onClick={openNew} className="shrink-0 gap-2 rounded-full">
          <Plus className="w-4 h-4" /> Add Flat
        </Button>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-border flex items-center gap-4">
          <Input 
            placeholder="Search by unit number or tower..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>
        
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Unit</TableHead>
                <TableHead>Tower</TableHead>
                <TableHead>Floor</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[80px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({length: 5}).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-6" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8 rounded-md" /></TableCell>
                  </TableRow>
                ))
              ) : filtered?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No flats found.
                  </TableCell>
                </TableRow>
              ) : (
                filtered?.map(flat => (
                  <TableRow key={flat.id}>
                    <TableCell className="font-medium">{flat.unitNumber}</TableCell>
                    <TableCell>{flat.tower}</TableCell>
                    <TableCell>{flat.floor}</TableCell>
                    <TableCell className="uppercase text-xs font-semibold text-muted-foreground tracking-wider">{flat.type}</TableCell>
                    <TableCell>
                      <Badge variant={flat.status === 'occupied' ? 'default' : 'secondary'} className="rounded-full shadow-none font-medium">
                        {flat.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEdit(flat)}>
                            <Edit className="w-4 h-4 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => handleDelete(flat.id)}>
                            <Trash2 className="w-4 h-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Flat' : 'Add Flat'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="unitNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Unit Number</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 101" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="tower"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tower</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. A" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="floor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Floor</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1bhk">1 BHK</SelectItem>
                          <SelectItem value="2bhk">2 BHK</SelectItem>
                          <SelectItem value="3bhk">3 BHK</SelectItem>
                          <SelectItem value="4bhk">4 BHK</SelectItem>
                          <SelectItem value="penthouse">Penthouse</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="occupied">Occupied</SelectItem>
                        <SelectItem value="vacant">Vacant</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end pt-4 gap-2">
                <Button variant="outline" type="button" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createFlat.isPending || updateFlat.isPending}>
                  {editingId ? 'Save Changes' : 'Add Flat'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
