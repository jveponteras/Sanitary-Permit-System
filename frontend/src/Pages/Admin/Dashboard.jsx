import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { 
  HiOutlineUsers, 
  HiOutlineDocumentText, 
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineClock,
  HiOutlineEye
} from "react-icons/hi";
import "./Dashboard.css";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    rejectedApplications: 0,
    underReviewApplications: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/v1/admin/dashboard/stats", {
        withCredentials: true,
      });

      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      toast.error("Failed to load dashboard statistics");
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: HiOutlineUsers,
      color: "#667eea",
    },
    {
      title: "Total Applications",
      value: stats.totalApplications,
      icon: HiOutlineDocumentText,
      color: "#764ba2",
    },
    {
      title: "Pending",
      value: stats.pendingApplications,
      icon: HiOutlineClock,
      color: "#f59e0b",
    },
    {
      title: "Under Review",
      value: stats.underReviewApplications,
      icon: HiOutlineEye,
      color: "#3b82f6",
    },
    {
      title: "Approved",
      value: stats.approvedApplications,
      icon: HiOutlineCheckCircle,
      color: "#10b981",
    },
    {
      title: "Rejected",
      value: stats.rejectedApplications,
      icon: HiOutlineXCircle,
      color: "#ef4444",
    },
  ];

  const totalApps = stats.totalApplications || 0;
  const pending = stats.pendingApplications || 0;
  const underReview = stats.underReviewApplications || 0;
  const approved = stats.approvedApplications || 0;
  const rejected = stats.rejectedApplications || 0;

  const statusTotal = pending + underReview + approved + rejected || 1;

  const pct = (value) => Math.round((value / statusTotal) * 100);

  const approvalRate =
    totalApps > 0 ? Math.round((approved / totalApps) * 100) : 0;

  if (loading) {
    return (
      <div className="dashboard-loading">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard Overview</h1>
        <p>Welcome to the admin dashboard</p>
      </div>

      <div className="stats-grid">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="stat-card">
              <div className="stat-card-icon" style={{ backgroundColor: `${card.color}20`, color: card.color }}>
                <Icon />
              </div>
              <div className="stat-card-content">
                <h3>{card.title}</h3>
                <p className="stat-value">{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-charts">
        <div className="chart-card">
          <h2 className="chart-title">Applications by Status</h2>
          <p className="chart-subtitle">
            Distribution of all applications across current statuses
          </p>
          <div className="chart-bar">
            <div
              className="chart-bar-segment pending"
              style={{ width: `${pct(pending)}%` }}
            >
              {pending > 0 && <span>{pct(pending)}%</span>}
            </div>
            <div
              className="chart-bar-segment under-review"
              style={{ width: `${pct(underReview)}%` }}
            >
              {underReview > 0 && <span>{pct(underReview)}%</span>}
            </div>
            <div
              className="chart-bar-segment approved"
              style={{ width: `${pct(approved)}%` }}
            >
              {approved > 0 && <span>{pct(approved)}%</span>}
            </div>
            <div
              className="chart-bar-segment rejected"
              style={{ width: `${pct(rejected)}%` }}
            >
              {rejected > 0 && <span>{pct(rejected)}%</span>}
            </div>
          </div>
          <div className="chart-legend">
            <div className="legend-item">
              <span className="legend-color pending"></span>
              <span>Pending ({pending})</span>
            </div>
            <div className="legend-item">
              <span className="legend-color under-review"></span>
              <span>Under Review ({underReview})</span>
            </div>
            <div className="legend-item">
              <span className="legend-color approved"></span>
              <span>Approved ({approved})</span>
            </div>
            <div className="legend-item">
              <span className="legend-color rejected"></span>
              <span>Rejected ({rejected})</span>
            </div>
          </div>
        </div>

        <div className="chart-card">
          <h2 className="chart-title">Approval Rate</h2>
          <p className="chart-subtitle">
            Percentage of applications that have been approved
          </p>
          <div className="approval-summary">
            <div className="approval-main">
              <span className="approval-value">{approvalRate}%</span>
              <span className="approval-label">Approval Rate</span>
            </div>
            <div className="approval-details">
              <p>
                <strong>{approved}</strong> approved out of{" "}
                <strong>{totalApps}</strong> total applications
              </p>
            </div>
          </div>
          <div className="approval-progress">
            <div
              className="approval-progress-fill"
              style={{ width: `${approvalRate}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

