import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { 
  HiOutlineEye,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineClock,
  HiOutlineDocumentText,
  HiOutlineCreditCard,
} from "react-icons/hi";
import "./Applications.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/$/, "");

const getImageUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith("/")) return `${API_BASE_URL}${path}`;
  return `${API_BASE_URL}/${path}`;
};

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [paymentsByApplication, setPaymentsByApplication] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [statusUpdate, setStatusUpdate] = useState({
    status: "",
  });

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchApplications(), fetchPayments()]);
      setLoading(false);
    };
    loadData();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/v1/admin/applications", {
        withCredentials: true,
      });

      if (response.data.success) {
        setApplications(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching applications:", error);
      toast.error("Failed to load applications");
    }
  };

  const fetchPayments = async () => {
    try {
      const { data } = await axios.get(
        "http://localhost:4000/api/v1/admin/payments",
        { withCredentials: true }
      );

      if (data.success) {
        const map = {};
        (data.data || []).forEach((payment) => {
          const appId =
            typeof payment.applicationId === "object"
              ? payment.applicationId._id
              : payment.applicationId;
          if (!map[appId]) {
            map[appId] = [];
          }
          map[appId].push(payment);
        });
        setPaymentsByApplication(map);
      }
    } catch (error) {
      console.error("Error fetching payments for admin:", error);
      // Don't toast here to avoid noise; applications can still be managed
    }
  };

  const handleViewDetails = async (applicationId) => {
    try {
      const response = await axios.get(
        `http://localhost:4000/api/v1/admin/applications/${applicationId}`,
        {
          withCredentials: true,
        }
      );

      if (response.data.success) {
        setSelectedApplication(response.data.data);
        setStatusUpdate({
          status: response.data.data.status,
          certificateNumber: response.data.data.certificateNumber || "",
        });
        setShowModal(true);
      }
    } catch (error) {
      console.error("Error fetching application details:", error);
      toast.error("Failed to load application details");
    }
  };

  const handleStatusUpdate = async () => {
    if (!statusUpdate.status) {
      toast.error("Please select a status");
      return;
    }

    // Check if payment exists before allowing approval
    if (statusUpdate.status === "Approved") {
      const latestPayment = getLatestPaymentForApp(selectedApplication._id);
      if (!latestPayment) {
        toast.error("Cannot approve application: No payment has been recorded for this application.");
        return;
      }
    }

    try {
      const response = await axios.put(
        `http://localhost:4000/api/v1/admin/applications/${selectedApplication._id}/status`,
        { status: statusUpdate.status },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (response.data.success) {
        toast.success("Application status updated successfully!");
        setShowModal(false);
        setSelectedApplication(null);
        fetchApplications();
      }
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || "Update failed";
      toast.error(msg);
    }
  };

  const handleQuickApprove = (application) => {
    // Check if payment exists before allowing approval
    const latestPayment = getLatestPaymentForApp(application._id);
    if (!latestPayment) {
      toast.error("Cannot approve application: No payment has been recorded for this application.");
      return;
    }
    
    setApproveApplication(application);
    // Auto-generate certificate number
    const generatedNumber = `SP-${Date.now()}-${application._id.toString().slice(-6)}`;
    setCertificateNumber(generatedNumber);
    setShowApproveModal(true);
  };

  const handleApproveSubmit = async () => {
    if (!certificateNumber || certificateNumber.trim() === "") {
      toast.error("Certificate number is required for approval");
      return;
    }

    setIsApproving(true);

    try {
      const response = await axios.put(
        `http://localhost:4000/api/v1/admin/applications/${approveApplication._id}/status`,
        {
          status: "Approved",
          certificateNumber: certificateNumber.trim(),
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (response.data.success) {
        toast.success("Application approved successfully!");
        setShowApproveModal(false);
        setApproveApplication(null);
        setCertificateNumber("");
        fetchApplications();
      }
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || "Approval failed";
      toast.error(msg);
    } finally {
      setIsApproving(false);
    }
  };

  const handleQuickReject = async (application) => {
    if (!window.confirm(`Are you sure you want to reject the application from ${application.businessName}?`)) {
      return;
    }

    try {
      const response = await axios.put(
        `http://localhost:4000/api/v1/admin/applications/${application._id}/status`,
        {
          status: "Rejected",
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (response.data.success) {
        toast.success("Application rejected successfully!");
        fetchApplications();
      }
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || "Rejection failed";
      toast.error(msg);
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

  const getLatestPaymentForApp = (appId) => {
    const payments = paymentsByApplication[appId] || [];
    if (payments.length === 0) return null;
    // getAllPayments is sorted by createdAt desc
    return payments[0];
  };

  if (loading) {
    return (
      <div className="applications-loading">
        <p>Loading applications...</p>
      </div>
    );
  }

  return (
    <div className="applications-page">
      <div className="applications-header">
        <h1>Applications Management</h1>
        <p>Total Applications: {applications.length}</p>
      </div>

      <div className="applications-table-container">
        <table className="applications-table">
          <thead>
            <tr>
              <th>Business Name</th>
              <th>Owner Name</th>
              <th>Permit Type</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Submitted At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.length === 0 ? (
              <tr>
                <td colSpan="9" className="no-data">
                  No applications found
                </td>
              </tr>
            ) : (
              applications.map((application) => (
                <tr key={application._id}>
                  <td>{application.businessName}</td>
                  <td>{`${application.firstName} ${application.lastName}`}</td>
                  <td>{application.permitType}</td>
                  <td>{application.email}</td>
                  <td>{application.phone}</td>
                  <td>{getStatusBadge(application.status)}</td>
                  <td>
                    {(() => {
                      const latestPayment = getLatestPaymentForApp(application._id);
                      if (!latestPayment) {
                        return <span className="payment-badge none">No payment</span>;
                      }
                      return (
                        <span
                          className={`payment-badge ${latestPayment.status.toLowerCase()}`}
                        >
                          <HiOutlineCreditCard />
                          {latestPayment.status} – ₱
                          {latestPayment.amount?.toFixed(2)} ({latestPayment.method})
                        </span>
                      );
                    })()}
                  </td>
                  <td>{new Date(application.submittedAt).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons-group">
                      <button
                        className="btn-view"
                        onClick={() => handleViewDetails(application._id)}
                        title="View Details"
                      >
                        <HiOutlineEye />
                        View
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && selectedApplication && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Application Details</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>

            <div className="application-details">
              <div className="detail-section">
                <h3>Business Information</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Business Name:</label>
                    <p>{selectedApplication.businessName}</p>
                  </div>
                  <div className="detail-item">
                    <label>Business Address:</label>
                    <p>{selectedApplication.businessAddress}</p>
                  </div>
                  <div className="detail-item">
                    <label>Permit Type:</label>
                    <p>{selectedApplication.permitType}</p>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3>Owner Information</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Name:</label>
                    <p>{`${selectedApplication.firstName} ${selectedApplication.lastName}`}</p>
                  </div>
                  <div className="detail-item">
                    <label>Email:</label>
                    <p>{selectedApplication.email}</p>
                  </div>
                  <div className="detail-item">
                    <label>Phone:</label>
                    <p>{selectedApplication.phone}</p>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3>Payment Information</h3>
                <div className="detail-grid">
                  {(() => {
                    const latestPayment = getLatestPaymentForApp(selectedApplication._id);
                    if (!latestPayment) {
                      return (
                        <div className="detail-item">
                          <label>Status:</label>
                          <p>No payment recorded</p>
                        </div>
                      );
                    }
                    return (
                      <>
                        <div className="detail-item">
                          <label>Status:</label>
                          <p>{latestPayment.status}</p>
                        </div>
                        <div className="detail-item">
                          <label>Amount:</label>
                          <p>₱{latestPayment.amount?.toFixed(2)}</p>
                        </div>
                        <div className="detail-item">
                          <label>Method:</label>
                          <p>{latestPayment.method}</p>
                        </div>
                        {latestPayment.referenceNumber && (
                          <div className="detail-item">
                            <label>Reference No.:</label>
                            <p>{latestPayment.referenceNumber}</p>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>

              {selectedApplication.inspectionRemarks && (
                <div className="detail-section">
                  <h3>Inspection Remarks</h3>
                  <p>{selectedApplication.inspectionRemarks}</p>
                </div>
              )}

              {selectedApplication.additionalInfo && (
                <div className="detail-section">
                  <h3>Additional Information</h3>
                  <p>{selectedApplication.additionalInfo}</p>
                </div>
              )}

              {selectedApplication.establishmentImages && selectedApplication.establishmentImages.length > 0 && (
                <div className="detail-section">
                  <h3>Establishment Images (User Upload)</h3>
                  <div className="images-grid">
                    {selectedApplication.establishmentImages.map((image, index) => (
                      <img
                        key={index}
                        src={getImageUrl(image)}
                        alt={`Establishment ${index + 1}`}
                        className="establishment-image"
                      />
                    ))}
                  </div>
                </div>
              )}

              {selectedApplication.inspectionImages && selectedApplication.inspectionImages.length > 0 && (
                <div className="detail-section">
                  <h3>Inspection Images (Inspector Upload)</h3>
                  <div className="images-grid">
                    {selectedApplication.inspectionImages.map((image, index) => (
                      <img
                        key={index}
                        src={getImageUrl(image)}
                        alt={`Inspection ${index + 1}`}
                        className="establishment-image"
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="detail-section">
                <h3>Update Status</h3>
                <div className="status-update-form">
                  <div className="form-group">
                    <label>Status</label>
                    <select
                      value={statusUpdate.status}
                      onChange={(e) =>
                        setStatusUpdate({ ...statusUpdate, status: e.target.value })
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Under Review">Under Review</option>
                      <option 
                        value="Approved"
                        disabled={!getLatestPaymentForApp(selectedApplication._id)}
                      >
                        Approved{!getLatestPaymentForApp(selectedApplication._id) ? " (Payment Required)" : ""}
                      </option>
                      <option value="Rejected">Rejected</option>
                    </select>
                    {statusUpdate.status === "Approved" && !getLatestPaymentForApp(selectedApplication._id) && (
                      <p style={{ color: "#ef4444", fontSize: "0.875rem", marginTop: "0.5rem" }}>
                        Cannot approve: No payment has been recorded for this application.
                      </p>
                    )}
                  </div>

                  <div className="form-actions">
                    <button className="btn-cancel" onClick={() => setShowModal(false)}>
                      Close
                    </button>
                    <button className="btn-submit" onClick={handleStatusUpdate}>
                      <HiOutlineCheckCircle />
                      Update Status
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Applications;

