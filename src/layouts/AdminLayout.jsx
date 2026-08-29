import Sidebar from "../components/Sidebar.jsx";
import Header from "../components/Header.jsx";

function AdminLayout({ children }) {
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