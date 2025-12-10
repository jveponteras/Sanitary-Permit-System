import React, { useState, useEffect } from "react";
import { Outlet, useNavigate, NavLink } from "react-router-dom";
import { 
  HiOutlineHome,
  HiOutlineDocumentText,
  HiOutlineAcademicCap,
  HiOutlineLogout,
  HiMenu,
  HiX,
} from "react-icons/hi";
import toast from "react-hot-toast";
import "./UserLayout.css";

const UserLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("userToken");
    const storedUserData = localStorage.getItem("userData");

    if (!token || !storedUserData) {
      toast.error("Please login");
      navigate("/login");
      return;
    }

    try {
      setUserData(JSON.parse(storedUserData));
    } catch (error) {
      console.error("Error parsing user data:", error);
      navigate("/login");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userData");
    localStorage.removeItem("userType");
    toast.success("Logged out successfully");
    navigate("/login");
  };

  if (!userData) {
    return null;
  }

  return (
    <div className="user-layout">
      {/* Collapsible Sidebar */}
      <aside className={`user-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-header">
          <h2>User Panel</h2>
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
              to="/user/dashboard" 
              className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
              end
            >
              <HiOutlineHome />
              {sidebarOpen && <span>Dashboard</span>}
            </NavLink>

            <NavLink 
              to="/user/applications" 
              className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
            >
              <HiOutlineDocumentText />
              {sidebarOpen && <span>Applications</span>}
            </NavLink>

            <NavLink 
              to="/user/certifications" 
              className={({ isActive }) => isActive ? "nav-btn active" : "nav-btn"}
            >
              <HiOutlineAcademicCap />
              {sidebarOpen && <span>Certifications</span>}
            </NavLink>

          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            {sidebarOpen && (
              <>
                <p className="user-name">{`${userData.firstName} ${userData.lastName}`}</p>
                <p className="user-email">{userData.email}</p>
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
      <main className="user-main">
        <div className="user-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default UserLayout;

