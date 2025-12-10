import React, { useState, useEffect } from "react";
import { HiOutlineArrowNarrowRight, HiOutlineCalendar, HiOutlineClock } from "react-icons/hi";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import "./Booking.css";

const UserApplications = () => {
  const [selectedEstablishment, setSelectedEstablishment] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paymentReference, setPaymentReference] = useState("");
  const navigate = useNavigate();

  const establishments = [
    { value: "Food Establishment", label: "Food Establishment", image: "/food_establishment.jpg" },
    { value: "Water Supply", label: "Water Supply", image: "/water_supply.jpg" },
    { value: "Waste Management", label: "Waste Management", image: "/waste_management.jpg" },
    { value: "Building Sanitation", label: "Building Sanitation", image: "/building_sanitation.jpg" },
    { value: "Health Facility", label: "Health Facility", image: "/health_facility.jpg" },
    { value: "Other", label: "Other", image: "/inspection_services.jpg" },
  ];

  // Check if a date is a weekday (Monday-Friday)
  const isWeekday = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDay();
    return day !== 0 && day !== 6; // 0 = Sunday, 6 = Saturday
  };

  // Get next weekday from a given date
  const getNextWeekday = (date) => {
    const nextDay = new Date(date);
    while (nextDay.getDay() === 0 || nextDay.getDay() === 6) {
      nextDay.setDate(nextDay.getDate() + 1);
    }
    return nextDay;
  };

  // Get minimum date (next weekday from tomorrow)
  const getMinDate = () => {
    try {
      const today = new Date();
      today.setDate(today.getDate() + 1); // Start from tomorrow
      const nextWeekday = getNextWeekday(today);
      const dateStr = nextWeekday.toISOString().split("T")[0];
      // Validate the date string
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        console.error("Invalid min date generated:", dateStr);
        // Fallback to a safe date
        const fallback = new Date();
        fallback.setDate(fallback.getDate() + 1);
        return fallback.toISOString().split("T")[0];
      }
      return dateStr;
    } catch (error) {
      console.error("Error generating min date:", error);
      // Fallback to tomorrow
      const fallback = new Date();
      fallback.setDate(fallback.getDate() + 1);
      return fallback.toISOString().split("T")[0];
    }
  };

  // Get maximum date (30 weekdays from now)
  const getMaxDate = () => {
    try {
      const maxDate = new Date();
      let weekdaysAdded = 0;
      let daysAdded = 0;
      // Add 30 weekdays (approximately 42 calendar days to account for weekends)
      while (weekdaysAdded < 30) {
        maxDate.setDate(maxDate.getDate() + 1);
        daysAdded++;
        if (maxDate.getDay() !== 0 && maxDate.getDay() !== 6) {
          weekdaysAdded++;
        }
        // Safety check to prevent infinite loop
        if (daysAdded > 60) break;
      }
      const dateStr = maxDate.toISOString().split("T")[0];
      // Validate the date string
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        console.error("Invalid max date generated:", dateStr);
        // Fallback to 30 days from now
        const fallback = new Date();
        fallback.setDate(fallback.getDate() + 30);
        return fallback.toISOString().split("T")[0];
      }
      return dateStr;
    } catch (error) {
      console.error("Error generating max date:", error);
      // Fallback to 30 days from now
      const fallback = new Date();
      fallback.setDate(fallback.getDate() + 30);
      return fallback.toISOString().split("T")[0];
    }
  };

  // Format date for display (MM/DD/YYYY)
  const formatDateDisplay = (dateString) => {
    if (!dateString) return "";
    // Validate date format first (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return "";
    }
    try {
      const date = new Date(dateString + "T00:00:00"); // Add time to avoid timezone issues
      // Validate the date is valid
      if (isNaN(date.getTime())) {
        return "";
      }
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const year = date.getFullYear();
      // Ensure year is reasonable (not 0002, etc.)
      if (year < 2000 || year > 2100) {
        return "";
      }
      return `${month}/${day}/${year}`;
    } catch (error) {
      console.error("Error formatting date:", error);
      return "";
    }
  };

  // Handle date change and validate weekday
  const handleDateChange = (e) => {
    const selectedDateValue = e.target.value;
    
    // If no date selected, clear everything
    if (!selectedDateValue) {
      setSelectedDate("");
      setSelectedTime("");
      setAvailableSlots([]);
      return;
    }
    
    // Validate date format (YYYY-MM-DD) - date input should always provide this format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDateValue)) {
      console.error("Invalid date format from input:", selectedDateValue);
      setSelectedDate("");
      return;
    }
    
    // Validate year is reasonable (must be 4 digits and between 2000-2100)
    const yearStr = selectedDateValue.split("-")[0];
    const year = parseInt(yearStr, 10);
    
    // Check if year string is exactly 4 digits and valid range
    if (yearStr.length !== 4 || isNaN(year) || year < 2000 || year > 2100) {
      console.error("Invalid year in date:", selectedDateValue);
      toast.error("Please select a valid date (year must be between 2000-2100)");
      setSelectedDate("");
      setSelectedTime("");
      setAvailableSlots([]);
      return;
    }
    
    // Additional validation: ensure the date object is valid
    try {
      const testDate = new Date(selectedDateValue + "T00:00:00");
      if (isNaN(testDate.getTime()) || testDate.getFullYear() !== year) {
        console.error("Invalid date object:", selectedDateValue);
        toast.error("Please select a valid date");
        setSelectedDate("");
        setSelectedTime("");
        setAvailableSlots([]);
        return;
      }
    } catch (error) {
      console.error("Error parsing date:", error);
      setSelectedDate("");
      setSelectedTime("");
      setAvailableSlots([]);
      return;
    }
    
    // Validate weekday
    if (!isWeekday(selectedDateValue)) {
      toast.error("Bookings are only available on weekdays (Monday-Friday)");
      setSelectedDate("");
      setSelectedTime("");
      setAvailableSlots([]);
      return;
    }
    
    // Set the date if all validations pass
    setSelectedDate(selectedDateValue);
  };

  // Fetch available time slots when date is selected
  useEffect(() => {
    if (selectedDate) {
      fetchAvailableSlots();
    } else {
      setAvailableSlots([]);
      setSelectedTime("");
    }
  }, [selectedDate]);

  const fetchAvailableSlots = async () => {
    if (!selectedDate) return;

    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
      console.error("Invalid date format:", selectedDate);
      toast.error("Invalid date format");
      setSelectedDate("");
      setSelectedTime("");
      setAvailableSlots([]);
      return;
    }

    // Validate year is reasonable (2000-2100)
    const year = parseInt(selectedDate.split("-")[0], 10);
    if (isNaN(year) || year < 2000 || year > 2100) {
      console.error("Invalid year in date:", selectedDate);
      toast.error("Invalid date selected");
      setSelectedDate("");
      setSelectedTime("");
      setAvailableSlots([]);
      return;
    }

    // Validate weekday before making API call
    if (!isWeekday(selectedDate)) {
      setAvailableSlots([]);
      setSelectedTime("");
      return;
    }

    setLoadingSlots(true);
    try {
      // Use axios params to properly encode the date
      const response = await axios.get(
        `http://localhost:4000/api/v1/application/available-slots`,
        { 
          withCredentials: true,
          params: { date: selectedDate }
        }
      );

      if (response.data.success) {
        const slots = response.data.data || [];
        console.log(`Available slots received for ${selectedDate}:`, slots);
        setAvailableSlots(slots);
        // Reset selected time if it's no longer available
        if (selectedTime && !slots.includes(selectedTime)) {
          setSelectedTime("");
          toast.error("Previously selected time slot is no longer available");
        }
        // If no slots available but it's a valid weekday, show info message
        if (slots.length === 0) {
          console.log("No available slots - all time slots are booked for this date");
        }
      } else {
        console.error("API response not successful:", response.data);
        toast.error("Failed to load available time slots");
      }
    } catch (error) {
      console.error("Error fetching available slots:", error);
      const errorMsg = error?.response?.data?.message || "Failed to load available time slots";
      toast.error(errorMsg);
      if (errorMsg.includes("weekday")) {
        setSelectedDate("");
        setSelectedTime("");
      }
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();

    if (!selectedEstablishment) {
      toast.error("Please select an establishment type");
      return;
    }

    if (!businessName.trim()) {
      toast.error("Please enter your business name");
      return;
    }

    if (!businessAddress.trim()) {
      toast.error("Please enter your business address");
      return;
    }

    if (!selectedDate) {
      toast.error("Please select an inspection date");
      return;
    }

    // Validate that selected date is a weekday
    if (!isWeekday(selectedDate)) {
      toast.error("Bookings are only available on weekdays (Monday-Friday)");
      return;
    }

    if (!selectedTime) {
      toast.error("Please select an inspection time");
      return;
    }

    // Get user data from localStorage
    const userData = JSON.parse(localStorage.getItem("userData"));
    if (!userData) {
      toast.error("Please login to book an inspection");
      navigate("/login");
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("firstName", userData.firstName);
      formData.append("lastName", userData.lastName);
      formData.append("email", userData.email);
      formData.append("phone", userData.phone);
      formData.append("businessName", businessName.trim());
      formData.append("businessAddress", businessAddress.trim());
      formData.append("permitType", selectedEstablishment);
      formData.append("inspectionDate", selectedDate); // YYYY-MM-DD format
      formData.append("inspectionTime", selectedTime);
      formData.append("additionalInfo", `Inspection booked for ${selectedEstablishment} on ${selectedDate} at ${selectedTime}`);

      console.log("Submitting booking with data:", {
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        permitType: selectedEstablishment,
        inspectionDate: selectedDate,
        inspectionTime: selectedTime
      });

      // Submit booking (no files needed for booking)
      const { data } = await axios.post(
        "http://localhost:4000/api/v1/application/send",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
          timeout: 30000,
        }
      );

      // Booking succeeded
      toast.success("Inspection booked successfully!");

      const applicationId = data.applicationId;
      localStorage.setItem("applicationId", applicationId);

      // If user entered a payment amount, create a payment linked to this application
      if (paymentAmount && Number(paymentAmount) > 0) {
        try {
          // Auto-generate a simple reference number
          const referenceNumber = `REF-${Date.now().toString(36).toUpperCase()}`;

          await axios.post(
            "http://localhost:4000/api/v1/payment",
            {
              applicationId,
              amount: Number(paymentAmount),
              method: paymentMethod,
              referenceNumber,
              payerName: `${userData.firstName} ${userData.lastName}`,
              email: userData.email,
            },
            { withCredentials: true }
          );
          toast.success("Payment submitted successfully! Please wait for admin/inspector confirmation.");
        } catch (paymentError) {
          console.error("Payment error:", paymentError);
          const msg =
            paymentError?.response?.data?.message ||
            paymentError.message ||
            "Booking succeeded but payment failed. You can try again later.";
          toast.error(msg);
        }
      }

      // Reset form state
      setSelectedEstablishment("");
      setSelectedDate("");
      setSelectedTime("");
      setAvailableSlots([]);
      setBusinessName("");
      setBusinessAddress("");
      setPaymentAmount("");
      setPaymentMethod("Cash");
      setPaymentReference("");

      // Navigate back to user dashboard
      navigate("/user/dashboard");
    } catch (error) {
      console.error("Booking error:", error);
      console.error("Error response:", error?.response);
      console.error("Error data:", error?.response?.data);
      
      let msg = "Booking failed";
      if (error?.response?.data?.message) {
        msg = error.response.data.message;
      } else if (error?.message) {
        msg = error.message;
      } else if (error?.response?.status === 400) {
        msg = "Invalid request. Please check all fields are filled correctly.";
      } else if (error?.response?.status === 500) {
        msg = "Server error. Please try again later.";
      }
      
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="booking-page">
      <div className="booking-container">
        <div className="booking-header">
          <h1>Book Inspection</h1>
          <p>Select an establishment type and schedule your inspection</p>
        </div>

        <form onSubmit={handleBooking} className="booking-form">
          {/* Establishment Selection */}
          <div className="form-section">
            {/* Use a non-label element here since this section is a custom clickable grid, not a single form control */}
            <div className="section-label">
              <HiOutlineCalendar /> Select Establishment Type
            </div>
            <div className="establishments-grid">
              {establishments.map((establishment) => (
                <div
                  key={establishment.value}
                  className={`establishment-card ${selectedEstablishment === establishment.value ? "selected" : ""}`}
                  onClick={() => setSelectedEstablishment(establishment.value)}
                >
                  <img src={establishment.image} alt={establishment.label} />
                  <div className="establishment-overlay">
                    <h3>{establishment.label}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Business Information */}
          <div className="form-section">
            <label className="section-label">
              Business Information
            </label>
            <div className="detail-grid">
              <div className="detail-item">
                <label htmlFor="businessName">Business Name</label>
                <input
                  id="businessName"
                  name="businessName"
                  type="text"
                  placeholder="Enter business name"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                  className="booking-input"
                />
              </div>
              <div className="detail-item">
                <label htmlFor="businessAddress">Business Address</label>
                <input
                  id="businessAddress"
                  name="businessAddress"
                  type="text"
                  placeholder="Enter business address"
                  value={businessAddress}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                  required
                  className="booking-input"
                />
              </div>
            </div>
          </div>

          {/* Date Selection */}
          <div className="form-section">
            <label className="section-label" htmlFor="inspectionDate">
              <HiOutlineCalendar /> Select Inspection Date
            </label>
            <input
              type="date"
              id="inspectionDate"
              name="inspectionDate"
              value={selectedDate}
              onChange={handleDateChange}
              min={getMinDate()}
              max={getMaxDate()}
              required
              className="date-input"
            />
            {selectedDate && (
              <p className="selected-date-display">
                Selected Date: <strong>{formatDateDisplay(selectedDate)}</strong>
              </p>
            )}
            <p className="date-note">Note: Bookings are only available on weekdays (Monday-Friday)</p>
          </div>

          {/* Time Slot Selection */}
          {selectedDate && (
            <div className="form-section">
              <label className="section-label">
                <HiOutlineClock /> Select Inspection Time
              </label>
              {loadingSlots ? (
                <div className="loading-slots">Loading available time slots...</div>
              ) : availableSlots.length === 0 ? (
                <div className="no-slots">No available time slots for this date. Please select another date.</div>
              ) : (
                <div className="time-slots-grid">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`time-slot-btn ${selectedTime === slot ? "selected" : ""}`}
                      onClick={() => setSelectedTime(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Payment Section (optional) */}
          <div className="form-section">
            <div className="section-label">
              Payment (optional)
            </div>
            <div className="payment-grid">
              <input
                type="text"
                id="paymentAmount"
                name="paymentAmount"
                placeholder="Amount"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="payment-input"
              />
              <select
                id="paymentMethod"
                name="paymentMethod"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="payment-input"
              >
                <option value="Cash">Cash</option>
                <option value="GCash">GCash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Other">Other</option>
              </select>
              {/* Reference number will be auto-generated on the backend when payment is submitted */}
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={isSubmitting || !selectedEstablishment || !selectedDate || !selectedTime || availableSlots.length === 0} 
            className="submit-booking-btn"
            onClick={(e) => {
              // Prevent double submission
              if (isSubmitting) {
                e.preventDefault();
                return;
              }
              // Log form state for debugging
              console.log("Form submission attempt:", {
                selectedEstablishment,
                selectedDate,
                selectedTime,
                availableSlots: availableSlots.length,
                isSubmitting
              });
            }}
          >
            {isSubmitting ? "BOOKING..." : "BOOK INSPECTION"}{" "}
            <span>
              <HiOutlineArrowNarrowRight />
            </span>
          </button>
          {(!selectedEstablishment || !selectedDate || !selectedTime) && (
            <p style={{ marginTop: "0.5rem", fontSize: "0.85rem", color: "#999", textAlign: "center" }}>
              Please complete all fields to book an inspection
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default UserApplications;
