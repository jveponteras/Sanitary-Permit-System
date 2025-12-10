import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { 
  HiOutlineDocumentDownload,
  HiOutlineCheckCircle,
  HiOutlinePrinter
} from "react-icons/hi";
import "./Certifications.css";

const UserCertifications = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchUserCertificates();
  }, []);

  const fetchUserCertificates = async () => {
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
        // Filter approved applications with certificates for this user
        const userEmail = userData.email;
        const userCertificates = response.data.data.filter(
          (app) =>
            app.email === userEmail &&
            app.status === "Approved" &&
            app.certificateNumber
        );
        setCertificates(userCertificates);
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

  if (loading) {
    return (
      <div className="certifications-loading">
        <p>Loading certificates...</p>
      </div>
    );
  }

  return (
    <div className="certifications-page">
      <div className="certifications-header">
        <h1>My Certificates</h1>
        <p>Total Certificates: {certificates.length}</p>
      </div>

      {certificates.length === 0 ? (
        <div className="no-certificates">
          <HiOutlineCheckCircle />
          <p>No certificates issued yet</p>
          <p className="sub-text">
            Your approved applications will appear here with their certificates
          </p>
        </div>
      ) : (
        <div className="certificates-grid">
          {certificates.map((cert) => (
            <div key={cert._id} className="certificate-card">
              <div className="certificate-card-header">
                <div className="cert-icon">
                  <HiOutlineCheckCircle />
                </div>
                <div className="cert-info">
                  <h3>{cert.businessName}</h3>
                  <p className="cert-number">{cert.certificateNumber}</p>
                </div>
              </div>

              <div className="certificate-card-body">
                <div className="cert-detail">
                  <label>Permit Type:</label>
                  <p>{cert.permitType}</p>
                </div>
                <div className="cert-detail">
                  <label>Issued Date:</label>
                  <p>
                    {cert.certificateIssuedAt
                      ? new Date(cert.certificateIssuedAt).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>
                <div className="cert-detail">
                  <label>Valid Until:</label>
                  <p>
                    {cert.certificateIssuedAt
                      ? new Date(
                          new Date(cert.certificateIssuedAt).setFullYear(
                            new Date(cert.certificateIssuedAt).getFullYear() + 1
                          )
                        ).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>
              </div>

              <div className="certificate-card-actions">
                <button
                  className="btn-view-cert"
                  onClick={() => handleViewCertificate(cert._id)}
                >
                  <HiOutlineCheckCircle />
                  View Certificate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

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
    </div>
  );
};

export default UserCertifications;

