import React, { useState, useEffect } from "react";
import { Outlet, useNavigate, NavLink } from "react-router-dom";
import {
  HiOutlineHome,
  HiOutlineUsers,
  HiOutlineDocumentText,
  HiOutlineUserGroup,
  HiOutlineClipboardList,
  HiOutlineAcademicCap,
  HiOutlineLogout,
  HiOutlineShieldCheck,
  HiOutlineCreditCard,
  HiMenu,
  HiX,
} from "react-icons/hi";
import toast from "react-hot-toast";
import "./AdminLayout.css";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true); // Always keep sidebar open by default
  const [adminData, setAdminData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    const storedAdminData = localStorage.getItem("adminData");

    if (!token || !storedAdminData) {
      toast.error("Please login as admin");
      navigate("/admin/login");
      return;
    }

    try {
      setAdminData(JSON.parse(storedAdminData));
    } catch (error) {
      console.error("Error parsing admin data:", error);
      navigate("/admin/login");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    localStorage.removeItem("userType");
    toast.success("Logged out successfully");
    navigate("/admin/login");
  };

  if (!adminData) {
    return null;
  }

  return (
    <div className="admin-layout">
      {/* Collapsible Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-header">
          <h2>Admin Panel</h2>
          <button 
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
          >
            {sidebarOpen ? <HiX /> : <HiMenu />}
          </button>
        </div>

        {/* Horizontal Navigation Buttons */}
        <nav className="sidebar-nav">
          <div className="nav-buttons-container">
            <NavLink 
              to="/admin/dashboard" 
              className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
              end
            >
              <HiOutlineHome />
              {sidebarOpen && <span>Dashboard</span>}
            </NavLink>

            <NavLink 
              to="/admin/users" 
              className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
            >
              <HiOutlineUserGroup />
              {sidebarOpen && <span>User Management</span>}
            </NavLink>

            <NavLink 
              to="/admin/inspectors" 
              className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
            >
              <HiOutlineShieldCheck />
              {sidebarOpen && <span>Inspector Management</span>}
            </NavLink>

            <NavLink 
              to="/admin/applications" 
              className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
            >
              <HiOutlineClipboardList />
              {sidebarOpen && <span>Applications Management</span>}
            </NavLink>

            <NavLink 
              to="/admin/certifications" 
              className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
            >
              <HiOutlineAcademicCap />
              {sidebarOpen && <span>Certifications</span>}
            </NavLink>

            <NavLink 
              to="/admin/payments" 
              className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
            >
              <HiOutlineCreditCard />
              {sidebarOpen && <span>Payments</span>}
            </NavLink>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="admin-info">
            {sidebarOpen && (
              <>
                <p className="admin-name">{adminData.name}</p>
                <p className="admin-email">{adminData.email}</p>
              </>
            )}
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <HiOutlineLogout />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main">
        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;

