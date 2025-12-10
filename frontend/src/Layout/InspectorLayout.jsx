import React, { useState, useEffect } from "react";
import { Outlet, useNavigate, NavLink } from "react-router-dom";
import { 
  HiOutlineHome,
  HiOutlineDocumentText,
  HiOutlineAcademicCap,
  HiOutlineLogout,
  HiMenu,
  HiX
} from "react-icons/hi";
import toast from "react-hot-toast";
import "./InspectorLayout.css";

const InspectorLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [inspectorData, setInspectorData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("inspectorToken");
    const storedInspectorData = localStorage.getItem("inspectorData");

    if (!token || !storedInspectorData) {
      toast.error("Please login");
      navigate("/inspector/login");
      return;
    }

    try {
      setInspectorData(JSON.parse(storedInspectorData));
    } catch (error) {
      console.error("Error parsing inspector data:", error);
      navigate("/inspector/login");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("inspectorToken");
    localStorage.removeItem("inspectorData");
    localStorage.removeItem("userType");
    toast.success("Logged out successfully");
    navigate("/inspector/login");
  };

  if (!inspectorData) {
    return null;
  }

  return (
    <div className="inspector-layout">
      {/* Collapsible Sidebar */}
      <aside className={`inspector-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-header">
          <h2>Inspector Panel</h2>
          <button 
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
          >
            {sidebarOpen ? <HiX /> : <HiMenu />}
          </button>
        </div>

        {/* Navigation Buttons */}
        <nav className="sidebar-nav">
          <div className="nav-buttons-container">
            <NavLink 
              to="/inspector/dashboard" 
              className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
              end
            >
              <HiOutlineHome />
              {sidebarOpen && <span>Dashboard</span>}
            </NavLink>

            <NavLink 
              to="/inspector/applications" 
              className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
            >
              <HiOutlineDocumentText />
              {sidebarOpen && <span>Applications</span>}
            </NavLink>

            <NavLink 
              to="/inspector/certifications" 
              className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
            >
              <HiOutlineAcademicCap />
              {sidebarOpen && <span>Certifications</span>}
            </NavLink>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="inspector-info">
            {sidebarOpen && (
              <>
                <p className="inspector-name">{inspectorData.name}</p>
                <p className="inspector-email">{inspectorData.email}</p>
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
      <main className="inspector-main">
        <div className="inspector-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default InspectorLayout;

