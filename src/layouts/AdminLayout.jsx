import { useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import Header from "../components/Header.jsx";
import { AUTH_UNAUTHORIZED_EVENT, isAuthenticated } from "../api.js";

function AdminLayout({ children }) {
  const navigate = useNavigate();
  const authenticated = isAuthenticated();

  useEffect(() => {
    const handleUnauthorized = () => {
      navigate("/login", { replace: true });
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, [navigate]);

  if (!authenticated) {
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
