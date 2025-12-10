import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { 
  HiOutlineClock,
  HiOutlineEye,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineDocumentText
} from "react-icons/hi";
import "./Dashboard.css";

const UserDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    underReview: 0,
    approved: 0,
    rejected: 0,
  });

  useEffect(() => {
    fetchUserApplications();
  }, []);

  const fetchUserApplications = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem("userData"));
      if (!userData || !userData.email) {
        toast.error("User data not found");
        return;
      }

      const response = await axios.get("http://localhost:4000/api/v1/application", {
        withCredentials: true,
      });

      if (response.data.success) {
        // Filter applications by user email
        const userEmail = userData.email;
        const userApplications = response.data.data.filter(
          (app) => app.email === userEmail
        );
        
        setApplications(userApplications);
        
        // Calculate stats
        setStats({
          total: userApplications.length,
          pending: userApplications.filter((app) => app.status === "Pending").length,
          underReview: userApplications.filter((app) => app.status === "Under Review").length,
          approved: userApplications.filter((app) => app.status === "Approved").length,
          rejected: userApplications.filter((app) => app.status === "Rejected").length,
        });
      }
    } catch (error) {
      console.error("Error fetching applications:", error);
      toast.error("Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      Pending: { color: "#f59e0b", icon: HiOutlineClock, bg: "#fef3c7" },
      "Under Review": { color: "#3b82f6", icon: HiOutlineEye, bg: "#dbeafe" },
      Approved: { color: "#10b981", icon: HiOutlineCheckCircle, bg: "#d1fae5" },
      Rejected: { color: "#ef4444", icon: HiOutlineXCircle, bg: "#fee2e2" },
    };

    const config = statusConfig[status] || statusConfig.Pending;
    const Icon = config.icon;

    return (
      <span className="status-badge" style={{ backgroundColor: config.bg, color: config.color }}>
        <Icon />
        {status}
      </span>
    );
  };

  const getProgressColor = (status) => {
    switch (status) {
      case "Pending":
        return "#f59e0b";
      case "Under Review":
        return "#3b82f6";
      case "Approved":
        return "#10b981";
      case "Rejected":
        return "#ef4444";
      default:
        return "#6b7280";
    }
  };

  const getProgressPercentage = (status) => {
    switch (status) {
      case "Pending":
        return 25;
      case "Under Review":
        return 50;
      case "Approved":
        return 100;
      case "Rejected":
        return 0;
      default:
        return 0;
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="user-dashboard">
      <div className="dashboard-header">
        <h1>My Dashboard</h1>
        <p>Track your application progress</p>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: "#dbeafe", color: "#3b82f6" }}>
            <HiOutlineDocumentText />
          </div>
          <div className="stat-content">
            <h3>Total Applications</h3>
            <p className="stat-value">{stats.total}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: "#fef3c7", color: "#f59e0b" }}>
            <HiOutlineClock />
          </div>
          <div className="stat-content">
            <h3>Pending</h3>
            <p className="stat-value">{stats.pending}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: "#dbeafe", color: "#3b82f6" }}>
            <HiOutlineEye />
          </div>
          <div className="stat-content">
            <h3>Under Review</h3>
            <p className="stat-value">{stats.underReview}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: "#d1fae5", color: "#10b981" }}>
            <HiOutlineCheckCircle />
          </div>
          <div className="stat-content">
            <h3>Approved</h3>
            <p className="stat-value">{stats.approved}</p>
          </div>
        </div>
      </div>

      {/* Application Progress Tracking */}
      <div className="applications-section">
        <h2>Application Progress</h2>
        {applications.length === 0 ? (
          <div className="no-applications">
            <HiOutlineDocumentText />
            <p>No applications submitted yet</p>
            <p className="sub-text">Submit your first application to track progress here</p>
          </div>
        ) : (
          <div className="applications-list">
            {applications.map((application) => (
              <div key={application._id} className="application-card">
                <div className="application-header">
                  <div>
                    <h3>{application.businessName}</h3>
                    <p className="permit-type">{application.permitType}</p>
                  </div>
                  {getStatusBadge(application.status)}
                </div>

                <div className="progress-section">
                  <div className="progress-bar-container">
                    <div
                      className="progress-bar"
                    style={{
                      width: `${getProgressPercentage(application.status)}%`,
                      backgroundColor: getProgressColor(application.status),
                    }}
                    ></div>
                  </div>
                <div className="progress-steps">
                    <div className={`step ${application.status !== "Rejected" ? "completed" : ""}`}>
                      <span>Submitted</span>
                    </div>
                    <div className={`step ${["Under Review", "Approved"].includes(application.status) ? "completed" : ""}`}>
                      <span>Under Review</span>
                    </div>
                    <div className={`step ${application.status === "Approved" ? "completed" : ""}`}>
                      <span>Approved</span>
                    </div>
                  </div>
                <p className="current-status-text">
                  Current status: <strong>{application.status}</strong>
                </p>
                </div>

                <div className="application-details">
                  <div className="detail-item">
                    <label>Submitted:</label>
                    <p>{new Date(application.submittedAt).toLocaleDateString()}</p>
                  </div>
                  {application.status === "Approved" && application.certificateNumber && (
                    <div className="detail-item">
                      <label>Certificate Number:</label>
                      <p className="certificate-number">{application.certificateNumber}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;

