import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import "./Applications.css";

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      const { data } = await axios.get(
        "http://localhost:4000/api/v1/admin/payments",
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        setPayments(data.data || []);
      }
    } catch (error) {
      console.error("Error fetching payments:", error);
      toast.error("Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      const { data } = await axios.put(
        `http://localhost:4000/api/v1/admin/payments/${id}/status`,
        { status },
        { withCredentials: true }
      );

      if (data.success) {
        toast.success("Payment status updated");
        setPayments((prev) =>
          prev.map((p) => (p._id === id ? { ...p, status } : p))
        );
      }
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Failed to update payment status";
      toast.error(msg);
    }
  };

  const monthlyPaidTotals = payments
    .filter((p) => p.status === "Paid" && p.amount)
    .reduce((acc, payment) => {
      const date = payment.createdAt ? new Date(payment.createdAt) : null;
      if (!date || isNaN(date.getTime())) return acc;
      const year = date.getFullYear();
      const month = date.toLocaleString("default", { month: "short" });
      const key = `${month} ${year}`;
      acc[key] = (acc[key] || 0) + Number(payment.amount || 0);
      return acc;
    }, {});

  const monthlyTotalsArray = Object.entries(monthlyPaidTotals)
    .map(([label, total]) => ({ label, total }))
    .sort((a, b) => {
      // Sort by actual date reconstructed from label
      const [monthA, yearA] = a.label.split(" ");
      const [monthB, yearB] = b.label.split(" ");
      const dateA = new Date(`${monthA} 1, ${yearA}`);
      const dateB = new Date(`${monthB} 1, ${yearB}`);
      return dateA - dateB;
    });

  if (loading) {
    return (
      <div className="applications-loading">
        <p>Loading payments...</p>
      </div>
    );
  }

  return (
    <div className="applications-page">
      <div className="applications-header">
        <h1>Payments</h1>
        <p>Manage and review all application payments</p>
      </div>

      {monthlyTotalsArray.length > 0 && (
        <div className="payments-summary-card">
          <h2>Monthly Paid Payments</h2>
          <p className="payments-summary-subtitle">
            Accumulated totals for payments marked as <strong>Paid</strong>
          </p>
          <div className="payments-summary-table-wrapper">
            <table className="payments-summary-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Total Paid Amount</th>
                </tr>
              </thead>
              <tbody>
                {monthlyTotalsArray.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    <td>₱{row.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="applications-table-container">
        {payments.length === 0 ? (
          <div className="no-data">No payments found</div>
        ) : (
          <table className="applications-table">
            <thead>
              <tr>
                <th>Application</th>
                <th>Payer</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Reference</th>
                <th>Status</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment._id}>
                  <td>
                    {payment.applicationId
                      ? `${payment.applicationId.firstName} ${payment.applicationId.lastName} (${payment.applicationId.permitType})`
                      : "N/A"}
                  </td>
                  <td>
                    {payment.payerName}
                    <br />
                    <small>{payment.email}</small>
                  </td>
                  <td>₱{payment.amount?.toFixed(2)}</td>
                  <td>{payment.method}</td>
                  <td>{payment.referenceNumber || "-"}</td>
                  <td>{payment.status}</td>
                  <td>
                    {payment.createdAt
                      ? new Date(payment.createdAt).toLocaleString()
                      : "-"}
                  </td>
                  <td>
                    <select
                      className="payment-status-select"
                      value={payment.status}
                      onChange={(e) =>
                        handleStatusChange(payment._id, e.target.value)
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Failed">Failed</option>
                      <option value="Refunded">Refunded</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Payments;


