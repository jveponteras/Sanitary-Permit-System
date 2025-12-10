import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiOutlineArrowNarrowRight } from "react-icons/hi";
import axios from "axios";
import toast from "react-hot-toast";

const Success = () => {
  const [countdown, setCountdown] = useState(10);
  const [applicationId, setApplicationId] = useState(null);
  const [applicationStatus, setApplicationStatus] = useState("Pending");
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Cash");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [isPaying, setIsPaying] = useState(false);
  const navigate = useNavigate();

  const fetchApplicationStatus = async (id) => {
    try {
      const { data } = await axios.get(
        `http://localhost:4000/api/v1/application/${id}`
      );
      if (data.success && data.data) {
        setApplicationStatus(data.data.status);
      }
    } catch (error) {
      console.error("Error fetching application status:", error);
    }
  };

  useEffect(() => {
    // Get application ID from localStorage
    const id = localStorage.getItem("applicationId");
    if (id) {
      setApplicationId(id);
      // Fetch application status
      fetchApplicationStatus(id);
    }
  }, []);

  useEffect(() => {
    const timeoutId = setInterval(() => {
      setCountdown((preCount) => {
        if (preCount === 1) {
          clearInterval(timeoutId);
          return 0;
        }
        return preCount - 1;
      });
    }, 1000);

    // Navigate when countdown reaches 0
    if (countdown === 0) {
      navigate("/");
    }

    return () => clearInterval(timeoutId);
  }, [countdown, navigate]);

  const handleDownloadCertificate = async () => {
    if (!applicationId) {
      toast.error("Application ID not found.");
      return;
    }

    try {
      const { data } = await axios.get(
        `http://localhost:4000/api/v1/application/${applicationId}/certificate`
      );
      if (data.success && data.certificate) {
        // In a production environment, you would generate and download a PDF
        // For now, we'll show the certificate data
        const certificateInfo = `
Certificate Number: ${data.certificate.certificateNumber}
Business Name: ${data.certificate.businessName}
Permit Type: ${data.certificate.permitType}
Issued Date: ${new Date(data.certificate.issuedAt).toLocaleDateString()}
Valid Until: ${new Date(data.certificate.validUntil).toLocaleDateString()}
        `;
        
        // Create a downloadable text file (in production, use PDF library)
        const blob = new Blob([certificateInfo], { type: "text/plain" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `certificate-${data.certificate.certificateNumber}.txt`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        toast.success("Certificate downloaded successfully!");
      }
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Failed to generate certificate.";
      toast.error(msg);
    }
  };

  const handleCreatePayment = async (e) => {
    e.preventDefault();
    if (!applicationId) {
      toast.error("Application ID not found.");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }

    try {
      setIsPaying(true);

      const { data } = await axios.post(
        "http://localhost:4000/api/v1/payment",
        {
          applicationId,
          amount: Number(amount),
          method,
          referenceNumber,
          // For now, basic payer details derived from application or local storage
          payerName: "Applicant",
          email: "applicant@example.com",
        },
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        toast.success("Payment submitted successfully! Please wait for admin confirmation.");
        setShowPaymentForm(false);
      }
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Failed to submit payment.";
      toast.error(msg);
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <>
      <section className="notFound">
        <div className="container">
          <img src="/sandwich.png" alt="success" />
          <h1>Application Submitted Successfully!</h1>
          <p>Your sanitary permit application has been submitted for review.</p>
          {applicationId && (
            <div
              style={{
                marginTop: "1rem",
                padding: "1rem",
                background: "#f5f5f5",
                borderRadius: "8px",
              }}
            >
              <p>
                <strong>Application ID:</strong> {applicationId}
              </p>
              <p>
                <strong>Status:</strong> {applicationStatus}
              </p>
              {applicationStatus === "Approved" && (
                <button
                  onClick={handleDownloadCertificate}
                  style={{
                    marginTop: "1rem",
                    padding: "0.75rem 1.5rem",
                    background: "#4CAF50",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "1rem",
                  }}
                >
                  Download Certificate
                </button>
              )}

              {/* Simple payment section */}
              <div
                style={{
                  marginTop: "1.5rem",
                  paddingTop: "1rem",
                  borderTop: "1px solid #ddd",
                }}
              >
                <h3>Payment</h3>
                {!showPaymentForm && (
                  <button
                    type="button"
                    onClick={() => setShowPaymentForm(true)}
                    style={{
                      marginTop: "0.5rem",
                      padding: "0.5rem 1rem",
                      background: "#ff9f0d",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Add Payment
                  </button>
                )}
                {showPaymentForm && (
                  <form
                    onSubmit={handleCreatePayment}
                    style={{ marginTop: "1rem", display: "grid", gap: "0.5rem" }}
                  >
                    <input
                      type="number"
                      placeholder="Amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      min="0"
                      step="0.01"
                      style={{
                        padding: "0.5rem",
                        borderRadius: "4px",
                        border: "1px solid #ccc",
                      }}
                      required
                    />
                    <select
                      value={method}
                      onChange={(e) => setMethod(e.target.value)}
                      style={{
                        padding: "0.5rem",
                        borderRadius: "4px",
                        border: "1px solid #ccc",
                      }}
                    >
                      <option value="Cash">Cash</option>
                      <option value="GCash">GCash</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Other">Other</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Reference Number (optional)"
                      value={referenceNumber}
                      onChange={(e) => setReferenceNumber(e.target.value)}
                      style={{
                        padding: "0.5rem",
                        borderRadius: "4px",
                        border: "1px solid #ccc",
                      }}
                    />
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        type="submit"
                        disabled={isPaying}
                        style={{
                          padding: "0.5rem 1rem",
                          background: "#4CAF50",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          flex: 1,
                        }}
                      >
                        {isPaying ? "Submitting..." : "Submit Payment"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowPaymentForm(false)}
                        style={{
                          padding: "0.5rem 1rem",
                          background: "#ccc",
                          color: "#333",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
          <h2>Redirecting to Home in {countdown} seconds...</h2>
          <Link to={"/"}>
            Back to Home <HiOutlineArrowNarrowRight />
          </Link>
        </div>
      </section>
    </>
  );
};

export default Success;