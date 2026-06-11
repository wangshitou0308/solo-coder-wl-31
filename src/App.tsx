import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Checkout from '@/pages/POS/Checkout';
import Returns from '@/pages/POS/Returns';
import Reports from '@/pages/POS/Reports';
import BookList from '@/pages/Inventory/BookList';
import ScanStockIn from '@/pages/Inventory/ScanStockIn';
import Movements from '@/pages/Inventory/Movements';
import Alerts from '@/pages/Inventory/Alerts';
import Stocktake from '@/pages/Inventory/Stocktake';
import EventList from '@/pages/Events/EventList';
import EventCalendar from '@/pages/Events/EventCalendar';
import EventDetail from '@/pages/Events/EventDetail';
import CreateEvent from '@/pages/Events/CreateEvent';
import CheckinManager from '@/pages/Events/CheckinManager';
import MemberList from '@/pages/Members/MemberList';
import MemberDetail from '@/pages/Members/MemberDetail';
import PointsCenter from '@/pages/Members/PointsCenter';
import BorrowCenter from '@/pages/Members/BorrowCenter';
import { useStore } from '@/store';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const admin = useStore((s) => s.admin);
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  if (!admin) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <RequireAuth>
              <AppLayout>
                <Dashboard />
              </AppLayout>
            </RequireAuth>
          }
        />

        <Route
          path="/inventory"
          element={
            <RequireAuth>
              <AppLayout>
                <BookList />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/inventory/scan"
          element={
            <RequireAuth>
              <AppLayout>
                <ScanStockIn />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/inventory/movements"
          element={
            <RequireAuth>
              <AppLayout>
                <Movements />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/inventory/alerts"
          element={
            <RequireAuth>
              <AppLayout>
                <Alerts />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/inventory/stocktake"
          element={
            <RequireAuth>
              <AppLayout>
                <Stocktake />
              </AppLayout>
            </RequireAuth>
          }
        />

        <Route
          path="/pos"
          element={
            <RequireAuth>
              <AppLayout>
                <Checkout />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/pos/returns"
          element={
            <RequireAuth>
              <AppLayout>
                <Returns />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/pos/reports"
          element={
            <RequireAuth>
              <AppLayout>
                <Reports />
              </AppLayout>
            </RequireAuth>
          }
        />

        <Route
          path="/events"
          element={
            <RequireAuth>
              <AppLayout>
                <EventList />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/events/calendar"
          element={
            <RequireAuth>
              <AppLayout>
                <EventCalendar />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/events/create"
          element={
            <RequireAuth>
              <AppLayout>
                <CreateEvent />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/events/checkin"
          element={
            <RequireAuth>
              <AppLayout>
                <CheckinManager />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/events/:id"
          element={
            <RequireAuth>
              <AppLayout>
                <EventDetail />
              </AppLayout>
            </RequireAuth>
          }
        />

        <Route
          path="/members"
          element={
            <RequireAuth>
              <AppLayout>
                <MemberList />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/members/points"
          element={
            <RequireAuth>
              <AppLayout>
                <PointsCenter />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/members/borrow"
          element={
            <RequireAuth>
              <AppLayout>
                <BorrowCenter />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/members/:id"
          element={
            <RequireAuth>
              <AppLayout>
                <MemberDetail />
              </AppLayout>
            </RequireAuth>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
