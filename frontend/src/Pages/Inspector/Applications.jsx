import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { 
  HiOutlineUpload,
  HiOutlineCalendar,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineCreditCard,
} from "react-icons/hi";
import "./Applications.css";

const InspectorApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [inspectionImages, setInspectionImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [paymentsByApplication, setPaymentsByApplication] = useState({});
  const [updatingPaymentId, setUpdatingPaymentId] = useState(null);
  const [cashAmounts, setCashAmounts] = useState({});
  const [creatingPayment, setCreatingPayment] = useState(null);
  const [inspectionRemarks, setInspectionRemarks] = useState("");

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const inspectorData = JSON.parse(localStorage.getItem("inspectorData"));
      if (!inspectorData || !inspectorData.id) {
        toast.error("Inspector data not found");
        return;
      }

      // Get all applications (inspector can see all booked applications)
      const response = await axios.get("http://localhost:4000/api/v1/application", {
        withCredentials: true,
      });

      if (response.data.success) {
        // Filter applications that have inspection date/time (booked)
        const bookedApplications = response.data.data.filter(
          (app) => app.inspectionDate && app.inspectionTime
        );
        setApplications(bookedApplications);

        // After we have booked applications, load payments so inspector can verify them
        await fetchPaymentsForInspector();
      }
    } catch (error) {
      console.error("Error fetching applications:", error);
      toast.error("Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentsForInspector = async () => {
    try {
      const { data } = await axios.get(
        "http://localhost:4000/api/v1/inspector/payments",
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
      console.error("Error fetching payments for inspector:", error);
      // Don't spam toast here; just log it, inspector can still work
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length === 0) return;

    // Validate file count
    if (inspectionImages.length + files.length > 10) {
      toast.error("Maximum 10 images allowed.");
      return;
    }

    // Validate file types and sizes
    const validFiles = files.filter(file => {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not an image file.`);
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is larger than 5MB.`);
        return false;
      }
      return true;
    });

    setInspectionImages([...inspectionImages, ...validFiles]);

    // Create previews
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setInspectionImages(inspectionImages.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  const handleUploadImages = async () => {
    if (!selectedApplication) {
      toast.error("Please select an application");
      return;
    }

    if (inspectionImages.length === 0) {
      toast.error("Please select at least one inspection image");
      return;
    }

    const inspectorData = JSON.parse(localStorage.getItem("inspectorData"));
    if (!inspectorData || !inspectorData.id) {
      toast.error("Inspector data not found");
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("inspectorId", inspectorData.id);
      if (inspectionRemarks.trim()) {
        formData.append("inspectionRemarks", inspectionRemarks.trim());
      }

      // Append all images
      inspectionImages.forEach((image) => {
        formData.append("inspectionImages", image);
      });

      const { data } = await axios.post(
        `http://localhost:4000/api/v1/application/${selectedApplication._id}/inspection-images`,
        formData,
        {
          withCredentials: true,
          timeout: 30000,
        }
      );

      if (data.success) {
        toast.success("Inspection images uploaded successfully!");
        setInspectionImages([]);
        setImagePreviews([]);
        setInspectionRemarks("");
        setSelectedApplication(null);
        fetchApplications(); // Refresh the list
      }
    } catch (error) {
      console.error("Upload error:", error);
      const msg = error?.response?.data?.message || error.message || "Upload failed";
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getLatestPaymentForApp = (appId) => {
    const payments = paymentsByApplication[appId] || [];
    if (payments.length === 0) return null;
    // getAllPayments is sorted by createdAt desc, so first is latest
    return payments[0];
  };

  const handleConfirmPayment = async (payment) => {
    try {
      setUpdatingPaymentId(payment._id);
      const { data } = await axios.put(
        `http://localhost:4000/api/v1/inspector/payments/${payment._id}/status`,
        { status: "Paid" },
        { withCredentials: true }
      );

      if (data.success) {
        toast.success("Payment marked as Paid");
        // Refresh payments map
        await fetchPaymentsForInspector();
      }
    } catch (error) {
      console.error("Error updating payment status:", error);
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Failed to update payment status";
      toast.error(msg);
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  const handleCreateCashPayment = async (application) => {
    const amount = cashAmounts[application._id];
    
    if (!amount || Number(amount) <= 0) {
      toast.error("Please enter a valid payment amount");
      return;
    }

    try {
      setCreatingPayment(application._id);
      const { data } = await axios.post(
        "http://localhost:4000/api/v1/inspector/payments/cash",
        {
          applicationId: application._id,
          amount: Number(amount),
        },
        { withCredentials: true }
      );

      if (data.success) {
        toast.success("Cash payment recorded successfully!");
        // Clear the amount input
        setCashAmounts(prev => {
          const newAmounts = { ...prev };
          delete newAmounts[application._id];
          return newAmounts;
        });
        // Refresh payments map
        await fetchPaymentsForInspector();
      }
    } catch (error) {
      console.error("Error creating cash payment:", error);
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Failed to record cash payment";
      toast.error(msg);
    } finally {
      setCreatingPayment(null);
    }
  };

  if (loading) {
    return (
      <div className="applications-loading">
        <p>Loading applications...</p>
      </div>
    );
  }

  return (
    <div className="inspector-applications-page">
      <div className="applications-header">
        <h1>Inspection Applications</h1>
        <p>View and upload inspection images for booked applications</p>
      </div>

      {applications.length === 0 ? (
        <div className="no-applications">
          <HiOutlineCalendar />
          <p>No booked inspections found</p>
          <p className="sub-text">Applications with booked inspection dates will appear here</p>
        </div>
      ) : (
        <div className="applications-grid">
          {applications.map((application) => (
            <div key={application._id} className="application-card">
              <div className="card-header">
                <h3>{application.businessName || application.permitType}</h3>
                <span className={`status-badge ${application.status.toLowerCase().replace(" ", "-")}`}>
                  {application.status}
                </span>
              </div>

              <div className="card-body">
                <div className="info-row">
                  <label>Permit Type:</label>
                  <span>{application.permitType}</span>
                </div>
                <div className="info-row">
                  <label>Inspection Date:</label>
                  <span>{formatDate(application.inspectionDate)}</span>
                </div>
                <div className="info-row">
                  <label>Inspection Time:</label>
                  <span>{application.inspectionTime || "N/A"}</span>
                </div>
                <div className="info-row">
                  <label>Applicant:</label>
                  <span>{`${application.firstName} ${application.lastName}`}</span>
                </div>
                <div className="info-row">
                  <label>Email:</label>
                  <span>{application.email}</span>
                </div>

                {/* Payment information for this application */}
                <div className="info-row payment-row">
                  <label>
                    <HiOutlineCreditCard /> Payment Status:
                  </label>
                  {(() => {
                    const latestPayment = getLatestPaymentForApp(application._id);
                    if (!latestPayment) {
                      return (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", width: "100%" }}>
                          <span style={{ marginBottom: "0.5rem" }}>No payment recorded</span>
                          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                            <input
                              type="number"
                              placeholder="Enter cash amount"
                              value={cashAmounts[application._id] || ""}
                              onChange={(e) =>
                                setCashAmounts(prev => ({
                                  ...prev,
                                  [application._id]: e.target.value
                                }))
                              }
                              min="0"
                              step="0.01"
                              style={{
                                padding: "0.5rem",
                                borderRadius: "4px",
                                border: "1px solid #ccc",
                                width: "150px",
                                WebkitAppearance: "none",
                                MozAppearance: "textfield",
                              }}
                              onWheel={(e) => e.target.blur()}
                            />
                            <button
                              type="button"
                              className="confirm-payment-btn"
                              disabled={creatingPayment === application._id || !cashAmounts[application._id] || Number(cashAmounts[application._id]) <= 0}
                              onClick={() => handleCreateCashPayment(application)}
                              style={{
                                padding: "0.5rem 1rem",
                                borderRadius: "4px",
                                border: "none",
                                backgroundColor: "#10b981",
                                color: "white",
                                cursor: creatingPayment === application._id || !cashAmounts[application._id] || Number(cashAmounts[application._id]) <= 0 ? "not-allowed" : "pointer",
                                opacity: creatingPayment === application._id || !cashAmounts[application._id] || Number(cashAmounts[application._id]) <= 0 ? 0.6 : 1,
                              }}
                            >
                              {creatingPayment === application._id
                                ? "Recording..."
                                : "Confirm Cash Payment"}
                            </button>
                          </div>
                        </div>
                      );
                    }
                    return (
                      <span>
                        {latestPayment.status} – ₱
                        {latestPayment.amount?.toFixed(2)} via{" "}
                        {latestPayment.method}
                        {latestPayment.referenceNumber
                          ? ` (Ref: ${latestPayment.referenceNumber})`
                          : ""}
                        {latestPayment.status !== "Paid" && (
                          <button
                            type="button"
                            className="confirm-payment-btn"
                            disabled={updatingPaymentId === latestPayment._id}
                            onClick={() => handleConfirmPayment(latestPayment)}
                            style={{
                              marginLeft: "0.5rem",
                              padding: "0.25rem 0.75rem",
                              borderRadius: "4px",
                              border: "none",
                              backgroundColor: "#10b981",
                              color: "white",
                              cursor: updatingPaymentId === latestPayment._id ? "not-allowed" : "pointer",
                              opacity: updatingPaymentId === latestPayment._id ? 0.6 : 1,
                            }}
                          >
                            {updatingPaymentId === latestPayment._id
                              ? "Confirming..."
                              : "Confirm as Paid"}
                          </button>
                        )}
                      </span>
                    );
                  })()}
                </div>
                {application.inspectionImages && application.inspectionImages.length > 0 && (
                  <div className="info-row">
                    <label>Images Uploaded:</label>
                    <span>{application.inspectionImages.length}</span>
                  </div>
                )}
              </div>

              <div className="card-actions">
                <button
                  className="upload-btn"
                  onClick={() => {
                    setSelectedApplication(application);
                    setInspectionImages([]);
                    setImagePreviews([]);
                    setInspectionRemarks("");
                  }}
                >
                  <HiOutlineUpload />
                  {application.inspectionImages && application.inspectionImages.length > 0
                    ? "Add Inspection Report"
                    : "Upload Inspection Report"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {selectedApplication && (
        <div className="modal-overlay" onClick={() => setSelectedApplication(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Upload Inspection Images</h2>
              <button className="modal-close" onClick={() => setSelectedApplication(null)}>
                ×
              </button>
            </div>

            <div className="modal-body">
              <div className="application-info">
                <h3>{selectedApplication.businessName || selectedApplication.permitType}</h3>
                <p>
                  <HiOutlineCalendar /> {formatDate(selectedApplication.inspectionDate)} at{" "}
                  {selectedApplication.inspectionTime}
                </p>
              </div>

              <div className="upload-section">
                <label className="upload-label">
                  <HiOutlineUpload />
                  Select Inspection Images (Max 10 images, 5MB each)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="file-input"
                />

                {imagePreviews.length > 0 && (
                  <div className="image-previews">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="preview-item">
                        <img src={preview} alt={`Preview ${index + 1}`} />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="remove-btn"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="remarks-section">
                  <label htmlFor="inspectionRemarks" className="remarks-label">
                    Inspection Remarks
                  </label>
                  <textarea
                    id="inspectionRemarks"
                    className="remarks-textarea"
                    placeholder="Enter inspection findings, notes, or recommendations"
                    value={inspectionRemarks}
                    onChange={(e) => setInspectionRemarks(e.target.value)}
                    rows={4}
                  />
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setSelectedApplication(null)}>
                Cancel
              </button>
              <button
                className="submit-btn"
                onClick={handleUploadImages}
                disabled={uploading || inspectionImages.length === 0}
              >
                {uploading ? "UPLOADING..." : "UPLOAD IMAGES"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InspectorApplications;
