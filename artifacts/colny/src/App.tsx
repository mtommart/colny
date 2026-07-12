import { Route, Switch, Router as WouterRouter } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';

import LandingPage from '@/pages/landing';
import { AdminLayout } from '@/components/layout/admin-layout';
import { ResidentLayout } from '@/components/layout/resident-layout';

// Admin
import AdminDashboard from '@/pages/admin/dashboard';
import AdminFlats from '@/pages/admin/flats';
import AdminResidents from '@/pages/admin/residents';
import AdminVisitors from '@/pages/admin/visitors';
import AdminComplaints from '@/pages/admin/complaints';
import AdminBills from '@/pages/admin/bills';
import AdminNotices from '@/pages/admin/notices';
import AdminAmenities from '@/pages/admin/amenities';

// Resident
import ResidentDashboard from '@/pages/resident/dashboard';
import ResidentVisitors from '@/pages/resident/visitors';
import ResidentComplaints from '@/pages/resident/complaints';
import ResidentBills from '@/pages/resident/bills';
import ResidentAmenities from '@/pages/resident/amenities';
import ResidentNotices from '@/pages/resident/notices';

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />

      <Route path="/admin">
        {() => <AdminLayout><AdminDashboard /></AdminLayout>}
      </Route>
      <Route path="/admin/flats">
        {() => <AdminLayout><AdminFlats /></AdminLayout>}
      </Route>
      <Route path="/admin/residents">
        {() => <AdminLayout><AdminResidents /></AdminLayout>}
      </Route>
      <Route path="/admin/visitors">
        {() => <AdminLayout><AdminVisitors /></AdminLayout>}
      </Route>
      <Route path="/admin/complaints">
        {() => <AdminLayout><AdminComplaints /></AdminLayout>}
      </Route>
      <Route path="/admin/bills">
        {() => <AdminLayout><AdminBills /></AdminLayout>}
      </Route>
      <Route path="/admin/notices">
        {() => <AdminLayout><AdminNotices /></AdminLayout>}
      </Route>
      <Route path="/admin/amenities">
        {() => <AdminLayout><AdminAmenities /></AdminLayout>}
      </Route>

      <Route path="/resident">
        {() => <ResidentLayout><ResidentDashboard /></ResidentLayout>}
      </Route>
      <Route path="/resident/visitors">
        {() => <ResidentLayout><ResidentVisitors /></ResidentLayout>}
      </Route>
      <Route path="/resident/complaints">
        {() => <ResidentLayout><ResidentComplaints /></ResidentLayout>}
      </Route>
      <Route path="/resident/bills">
        {() => <ResidentLayout><ResidentBills /></ResidentLayout>}
      </Route>
      <Route path="/resident/amenities">
        {() => <ResidentLayout><ResidentAmenities /></ResidentLayout>}
      </Route>
      <Route path="/resident/notices">
        {() => <ResidentLayout><ResidentNotices /></ResidentLayout>}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
