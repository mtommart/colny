import { useGetMyResident, useListBills, useUpdateBill } from "@workspace/api-client-react";
import { Receipt, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useQueryClient } from "@tanstack/react-query";
import { getListBillsQueryKey, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";

export default function ResidentBills() {
  const { data: me } = useGetMyResident();
  const { data: bills } = useListBills({ residentId: me?.id });
  const updateBill = useUpdateBill();
  const queryClient = useQueryClient();

  const handlePay = (id: number) => {
    // Simulate payment process
    setTimeout(() => {
      updateBill.mutate({ id, data: { status: "paid" } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBillsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        }
      });
    }, 800);
  };

  const pendingBills = bills?.filter(b => b.status !== "paid") || [];
  const paidBills = bills?.filter(b => b.status === "paid") || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Maintenance Bills</h1>
      </div>

      {pendingBills.length > 0 && (
        <div className="bg-[#2B1C12] rounded-3xl p-6 text-[#FDFBF7] shadow-xl shadow-primary/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Receipt className="w-24 h-24" />
          </div>
          <div className="relative z-10">
            <div className="text-white/70 text-sm font-medium mb-1">Total Due</div>
            <div className="text-4xl font-bold mb-6">₹{pendingBills.reduce((acc, b) => acc + b.amount, 0).toLocaleString()}</div>
            
            <div className="space-y-3">
              {pendingBills.map(b => (
                <div key={b.id} className="bg-white/10 border border-white/10 rounded-2xl p-4 flex items-center justify-between backdrop-blur-sm">
                  <div>
                    <div className="font-medium text-lg">₹{b.amount.toLocaleString()}</div>
                    <div className="text-sm text-white/70 flex items-center gap-2">
                      {b.period}
                      {b.status === 'overdue' && <span className="text-red-400 font-semibold flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Overdue</span>}
                    </div>
                  </div>
                  <Button 
                    className="rounded-xl bg-white text-[#2B1C12] hover:bg-white/90" 
                    onClick={() => handlePay(b.id)}
                    disabled={updateBill.isPending}
                  >
                    Pay Now
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {paidBills.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider pl-2">Payment History</h2>
          <div className="grid gap-3">
            {paidBills.map(b => (
              <Card key={b.id} className="border-[#F0EBE1] shadow-none bg-white rounded-2xl">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-semibold">Maintenance - {b.period}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">Paid on {b.paidAt ? format(new Date(b.paidAt), "MMM d, yyyy") : 'Unknown'}</div>
                    </div>
                  </div>
                  <div className="font-semibold">₹{b.amount.toLocaleString()}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
      
      {bills?.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Receipt className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
          <p>No bills found for your account.</p>
        </div>
      )}
    </div>
  );
}