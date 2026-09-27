import { Navigate } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import Header from "../components/Header.jsx";
import { isAuthenticated } from "../api.js";

function AdminLayout({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="admin-layout">

      <Sidebar />

      <div className="main-area">

        <Header />

        <main>
          {children}
        </main>

      </div>

    </div>
  );
}

export default AdminLayout;