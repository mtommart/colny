import { useListAmenities, useCreateAmenity, useListBookings } from "@workspace/api-client-react";
import { Coffee, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function AdminAmenities() {
  const { data: amenities } = useListAmenities();
  const { data: bookings } = useListBookings();

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Coffee className="w-6 h-6 text-primary" />
            Amenities & Bookings
          </h1>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {amenities?.map(a => (
          <Card key={a.id} className="overflow-hidden border-border shadow-sm">
            {a.imageUrl && (
              <div className="h-32 w-full overflow-hidden">
                <img src={a.imageUrl} alt={a.name} className="w-full h-full object-cover" />
              </div>
            )}
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{a.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{a.description}</p>
              <Badge variant="secondary">Capacity: {a.capacity}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4">Recent Bookings</h2>
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Amenity</TableHead>
                <TableHead>Resident</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings?.map(b => (
                <TableRow key={b.id}>
                  <TableCell className="font-medium">{b.amenityName}</TableCell>
                  <TableCell>
                    <div className="font-medium text-sm">{b.flatLabel}</div>
                    <div className="text-xs text-muted-foreground">{b.residentName}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{format(new Date(b.date), "MMM d, yyyy")}</div>
                    <div className="text-xs text-muted-foreground">{b.timeSlot}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={b.status === 'confirmed' ? 'default' : 'secondary'} className="shadow-none">
                      {b.status}
                    </Badge>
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