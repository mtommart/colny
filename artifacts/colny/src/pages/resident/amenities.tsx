import { useListAmenities, useListBookings, useGetMyResident, useCreateBooking } from "@workspace/api-client-react";
import { useState } from "react";
import { Coffee, Calendar as CalendarIcon, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQueryClient } from "@tanstack/react-query";
import { getListBookingsQueryKey, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";

export default function ResidentAmenities() {
  const { data: me } = useGetMyResident();
  const { data: amenities } = useListAmenities();
  const { data: bookings } = useListBookings({ residentId: me?.id });
  const createBooking = useCreateBooking();
  const queryClient = useQueryClient();
  
  const [open, setOpen] = useState(false);
  const [selectedAmenity, setSelectedAmenity] = useState<any>(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState("10:00 AM - 11:00 AM");

  const handleBook = () => {
    if (!me || !selectedAmenity) return;
    createBooking.mutate({
      data: {
        amenityId: selectedAmenity.id,
        residentId: me.id,
        date,
        timeSlot: time
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        setOpen(false);
      }
    });
  };

  const timeSlots = ["08:00 AM - 09:00 AM", "09:00 AM - 10:00 AM", "10:00 AM - 11:00 AM", "05:00 PM - 06:00 PM", "06:00 PM - 07:00 PM", "07:00 PM - 08:00 PM"];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Amenities</h1>
      </div>

      {bookings && bookings.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider pl-2">Your Upcoming Bookings</h2>
          <div className="flex gap-4 overflow-x-auto pb-4 px-2 -mx-2 hide-scrollbar">
            {bookings.map(b => (
              <div key={b.id} className="bg-primary/5 border border-primary/10 rounded-2xl p-4 min-w-[240px] shrink-0">
                <div className="font-semibold text-primary mb-2">{b.amenityName}</div>
                <div className="text-sm text-foreground flex items-center gap-2 mb-1">
                  <CalendarIcon className="w-4 h-4 opacity-70" /> {format(new Date(b.date), "MMM d, yyyy")}
                </div>
                <div className="text-sm text-foreground flex items-center gap-2">
                  <Clock className="w-4 h-4 opacity-70" /> {b.timeSlot}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {amenities?.map(a => (
          <Card key={a.id} className="border-[#F0EBE1] shadow-none bg-white rounded-3xl overflow-hidden cursor-pointer group" onClick={() => { setSelectedAmenity(a); setOpen(true); }}>
            {a.imageUrl ? (
              <div className="h-40 w-full overflow-hidden relative">
                <img src={a.imageUrl} alt={a.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-xl font-bold">{a.name}</h3>
                  <p className="text-sm text-white/80 opacity-0 group-hover:opacity-100 transition-opacity">Tap to book</p>
                </div>
              </div>
            ) : (
              <div className="p-6 h-full flex flex-col justify-center bg-muted/20 group-hover:bg-muted/40 transition-colors">
                <Coffee className="w-8 h-8 text-primary mb-4" />
                <h3 className="text-xl font-bold mb-2">{a.name}</h3>
                <p className="text-sm text-muted-foreground">{a.description}</p>
              </div>
            )}
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[400px] rounded-3xl">
          <DialogHeader>
            <DialogTitle>Book {selectedAmenity?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-4">
            <div className="space-y-3">
              <label className="text-sm font-medium">Select Date</label>
              <input 
                type="date" 
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full border border-input bg-transparent px-3 py-2 text-sm shadow-sm rounded-xl focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div className="space-y-3">
              <label className="text-sm font-medium">Select Time Slot</label>
              <div className="grid grid-cols-2 gap-2">
                {timeSlots.map(slot => (
                  <div 
                    key={slot}
                    onClick={() => setTime(slot)}
                    className={`text-xs text-center p-2 rounded-lg cursor-pointer transition-colors border ${time === slot ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-muted'}`}
                  >
                    {slot}
                  </div>
                ))}
              </div>
            </div>
            <Button className="w-full rounded-xl h-12" onClick={handleBook} disabled={createBooking.isPending}>
              Confirm Booking
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}