import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { 
  HiOutlineDocumentDownload,
  HiOutlineCheckCircle,
  HiOutlineEye,
  HiOutlinePrinter,
  HiOutlinePlus
} from "react-icons/hi";
import "./Certifications.css";

const Certifications = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [approvedApplications, setApprovedApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [certificateNumber, setCertificateNumber] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/v1/admin/applications", {
        withCredentials: true,
      });

      if (response.data.success) {
        // Filter only approved applications with certificates
        const approvedApps = response.data.data.filter(
          (app) => app.status === "Approved" && app.certificateNumber
        );
        setCertificates(approvedApps);
      }
    } catch (error) {
      console.error("Error fetching certificates:", error);
      toast.error("Failed to load certificates");
    } finally {
      setLoading(false);
    }
  };

  const handleViewCertificate = async (applicationId) => {
    try {
      const response = await axios.get(
        `http://localhost:4000/api/v1/application/${applicationId}/certificate`,
        {
          withCredentials: true,
        }
      );

      if (response.data.success) {
        setSelectedCertificate(response.data.certificate);
        setShowModal(true);
      }
    } catch (error) {
      console.error("Error fetching certificate:", error);
      toast.error("Failed to load certificate details");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // In production, this would download a PDF
    toast.success("Certificate download feature coming soon!");
  };

  const handleAddCertificate = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/v1/admin/applications", {
        withCredentials: true,
      });

      if (response.data.success) {
        // Get approved applications without certificates
        const approvedWithoutCert = response.data.data.filter(
          (app) => app.status === "Approved" && !app.certificateNumber
        );
        setApprovedApplications(approvedWithoutCert);
        setShowAddModal(true);
      }
    } catch (error) {
      console.error("Error fetching applications:", error);
      toast.error("Failed to load applications");
    }
  };

  const handleSelectApplication = (application) => {
    setSelectedApplication(application);
    // Auto-generate certificate number
    const generatedNumber = `SP-${Date.now()}-${application._id.toString().slice(-6)}`;
    setCertificateNumber(generatedNumber);
  };

  const handleGenerateCertificate = async () => {
    if (!selectedApplication) {
      toast.error("Please select an application");
      return;
    }

    if (!certificateNumber || certificateNumber.trim() === "") {
      toast.error("Please enter a certificate number");
      return;
    }

    setIsGenerating(true);

    try {
      const response = await axios.put(
        `http://localhost:4000/api/v1/admin/applications/${selectedApplication._id}/status`,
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
        toast.success("Certificate generated successfully!");
        setShowAddModal(false);
        setSelectedApplication(null);
        setCertificateNumber("");
        fetchCertificates(); // Refresh the certificates list
      }
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || "Failed to generate certificate";
      toast.error(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="certifications-loading">
        <p>Loading certificates...</p>
      </div>
    );
  }

  const filteredCertificates = certificates.filter((cert) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const ownerName = `${cert.firstName} ${cert.lastName}`.toLowerCase();
    return (
      cert.certificateNumber?.toLowerCase().includes(term) ||
      cert.businessName?.toLowerCase().includes(term) ||
      ownerName.includes(term) ||
      cert.permitType?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="certifications-page">
      <div className="certifications-header">
        <div>
          <h1>Certifications</h1>
          <p>Total Certificates Issued: {certificates.length}</p>
        </div>
        <div className="certifications-actions">
          <input
            type="text"
            className="certifications-search"
            placeholder="Search by certificate, business, owner, or permit type"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="btn-add-certificate" onClick={handleAddCertificate}>
            <HiOutlinePlus />
            Add Certificate
          </button>
        </div>
      </div>

      <div className="certificates-table-container">
        <table className="certificates-table">
          <thead>
            <tr>
              <th>Certificate Number</th>
              <th>Business Name</th>
              <th>Owner Name</th>
              <th>Permit Type</th>
              <th>Issued Date</th>
              <th>Valid Until</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCertificates.length === 0 ? (
              <tr>
                <td colSpan="7" className="no-data">
                  No certificates found
                </td>
              </tr>
            ) : (
              filteredCertificates.map((cert) => (
                <tr key={cert._id}>
                  <td className="cert-number">{cert.certificateNumber}</td>
                  <td>{cert.businessName}</td>
                  <td>{`${cert.firstName} ${cert.lastName}`}</td>
                  <td>{cert.permitType}</td>
                  <td>
                    {cert.certificateIssuedAt
                      ? new Date(cert.certificateIssuedAt).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td>
                    {cert.certificateIssuedAt
                      ? new Date(
                          new Date(cert.certificateIssuedAt).setFullYear(
                            new Date(cert.certificateIssuedAt).getFullYear() + 1
                          )
                        ).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td>
                    <button
                      className="btn-view"
                      onClick={() => handleViewCertificate(cert._id)}
                      title="View Certificate"
                    >
                      <HiOutlineEye />
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && selectedCertificate && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content certificate-view" onClick={(e) => e.stopPropagation()}>
            <div className="certificate-header">
              <h2>Sanitary Permit Certificate</h2>
              <div className="certificate-actions">
                <button className="btn-print" onClick={handlePrint}>
                  <HiOutlinePrinter />
                  Print
                </button>
                <button className="btn-download" onClick={handleDownload}>
                  <HiOutlineDocumentDownload />
                  Download
                </button>
                <button className="modal-close" onClick={() => setShowModal(false)}>
                  ×
                </button>
              </div>
            </div>

            <div className="certificate-body">
              <div className="certificate-logo">
                <h1>SANITARY PERMIT SYSTEM</h1>
              </div>

              <div className="certificate-content">
                <h3>CERTIFICATE OF COMPLIANCE</h3>
                <p className="certificate-number-display">
                  Certificate No: <strong>{selectedCertificate.certificateNumber}</strong>
                </p>

                <div className="certificate-info">
                  <p>
                    This is to certify that <strong>{selectedCertificate.ownerName}</strong> has
                    been granted a sanitary permit for the operation of:
                  </p>
                  <div className="certificate-details">
                    <div className="detail-row">
                      <span className="label">Business Name:</span>
                      <span className="value">{selectedCertificate.businessName}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Business Address:</span>
                      <span className="value">{selectedCertificate.businessAddress}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Permit Type:</span>
                      <span className="value">{selectedCertificate.permitType}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Issued Date:</span>
                      <span className="value">
                        {new Date(selectedCertificate.issuedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Valid Until:</span>
                      <span className="value">
                        {new Date(selectedCertificate.validUntil).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <p className="certificate-footer-text">
                    This certificate is valid for one year from the date of issue and is subject to
                    compliance with all sanitary and health regulations.
                  </p>
                </div>

                <div className="certificate-signature">
                  <div className="signature-line"></div>
                  <p>Authorized Signatory</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Certificate Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content add-certificate-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Generate Certificate</h2>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>
                ×
              </button>
            </div>

            <div className="add-certificate-content">
              {approvedApplications.length === 0 ? (
                <div className="no-applications">
                  <p>No approved applications available for certificate generation</p>
                  <p className="sub-text">All approved applications already have certificates</p>
                </div>
              ) : (
                <>
                  <div className="applications-list-section">
                    <h3>Select Approved Application</h3>
                    <div className="applications-select-list">
                      {approvedApplications.map((app) => (
                        <div
                          key={app._id}
                          className={`application-select-item ${
                            selectedApplication?._id === app._id ? "selected" : ""
                          }`}
                          onClick={() => handleSelectApplication(app)}
                        >
                          <div className="app-select-info">
                            <h4>{app.businessName}</h4>
                            <p>
                              <strong>Owner:</strong> {app.firstName} {app.lastName}
                            </p>
                            <p>
                              <strong>Permit Type:</strong> {app.permitType}
                            </p>
                            <p>
                              <strong>Email:</strong> {app.email}
                            </p>
                            <p>
                              <strong>Phone:</strong> {app.phone}
                            </p>
                            <p>
                              <strong>Business Address:</strong> {app.businessAddress}
                            </p>
                            <p>
                              <strong>Approved Date:</strong>{" "}
                              {new Date(app.submittedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedApplication && (
                    <div className="certificate-generator-section">
                      <div className="detail-section">
                        <h3>Application Summary</h3>
                        <div className="detail-grid">
                          <div className="detail-item">
                            <label>Business Name:</label>
                            <p>{selectedApplication.businessName}</p>
                          </div>
                          <div className="detail-item">
                            <label>Owner Name:</label>
                            <p>{`${selectedApplication.firstName} ${selectedApplication.lastName}`}</p>
                          </div>
                          <div className="detail-item">
                            <label>Permit Type:</label>
                            <p>{selectedApplication.permitType}</p>
                          </div>
                          <div className="detail-item">
                            <label>Business Address:</label>
                            <p>{selectedApplication.businessAddress}</p>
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
                        <h3>Certificate Generation</h3>
                        <div className="status-update-form">
                          <div className="form-group">
                            <label>Certificate Number</label>
                            <input
                              type="text"
                              value={certificateNumber}
                              onChange={(e) => setCertificateNumber(e.target.value)}
                              placeholder="Enter certificate number"
                              required
                            />
                            <p className="form-hint">
                              Format: SP-{Date.now()}-XXXXXX (auto-generated)
                            </p>
                          </div>

                          <div className="form-actions">
                            <button
                              className="btn-cancel"
                              onClick={() => {
                                setShowAddModal(false);
                                setSelectedApplication(null);
                                setCertificateNumber("");
                              }}
                            >
                              Cancel
                            </button>
                            <button
                              className="btn-submit"
                              onClick={handleGenerateCertificate}
                              disabled={isGenerating || !certificateNumber.trim()}
                            >
                              <HiOutlineCheckCircle />
                              {isGenerating ? "Generating..." : "Generate Certificate"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Certifications;

