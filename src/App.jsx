import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import AdminSettings from './pages/AdminSettings.jsx';
import RoboticsPlatform from './pages/RoboticsPlatform.jsx';
import WorkshopRequests from './pages/WorkshopRequests.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/dashboard"
        element={
          <AdminLayout>
            <Dashboard />
          </AdminLayout>
        }
      />

      <Route
        path="/admin-settings"
        element={
          <AdminLayout>
            <AdminSettings />
          </AdminLayout>
        }
      />

      <Route
        path="/robotics-platform"
        element={
          <AdminLayout>
            <RoboticsPlatform />
          </AdminLayout>
        }
      />

      <Route
        path="/workshop-requests"
        element={
          <AdminLayout>
            <WorkshopRequests />
          </AdminLayout>
        }
      />

      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default App;
