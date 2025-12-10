import React from "react";
import { HiOutlineArrowNarrowRight } from "react-icons/hi";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Application = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [permitType, setPermitType] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length === 0) return;

    // Validate file count
    if (images.length + files.length > 10) {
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

    setImages([...images, ...validFiles]);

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
    setImages(images.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  const handleApplication = async (e) => {
    e.preventDefault();

    // Basic client-side validation
    if (!firstName || !lastName || !email || !phone || !businessName || !businessAddress || !permitType) {
      toast.error("Please fill out all required fields before submitting the application.");
      return;
    }

    // Validate images
    if (images.length === 0) {
      toast.error("Please upload at least one establishment image.");
      return;
    }

    // Ensure phone has at most 11 digits
    const phoneDigits = phone.toString().replace(/\D/g, "");
    if (phoneDigits.length > 11) {
      toast.error("Phone number must not exceed 11 digits.");
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("firstName", firstName);
      formData.append("lastName", lastName);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("businessName", businessName);
      formData.append("businessAddress", businessAddress);
      formData.append("permitType", permitType);
      if (additionalInfo) {
        formData.append("additionalInfo", additionalInfo);
      }

      // Append all images
      images.forEach((image, index) => {
        formData.append("establishmentImages", image);
      });

      const { data } = await axios.post(
        "http://localhost:4000/api/v1/application/send",
        formData,
        {
          // Don't set Content-Type header - axios will set it automatically with boundary for FormData
          withCredentials: true,
          timeout: 30000, // 30 second timeout
        }
      );
      
      toast.success(data.message);
      setFirstName("");
      setLastName("");
      setPhone("");
      setEmail("");
      setBusinessName("");
      setBusinessAddress("");
      setPermitType("");
      setAdditionalInfo("");
      setImages([]);
      setImagePreviews([]);
      
      // Store application ID for success page
      localStorage.setItem("applicationId", data.applicationId);
      navigate("/success");
    } catch (error) {
      console.error("Application error:", error);
      
      // Log detailed error for debugging
      if (error.response) {
        console.error("Error response data:", JSON.stringify(error.response.data, null, 2));
        console.error("Error status:", error.response.status);
        console.error("Error headers:", error.response.headers);
        const msg = error.response.data?.message || error.response.data?.error || "Something went wrong.";
        console.error("Error message:", msg);
        toast.error(msg);
      } else if (error.request) {
        console.error("Error request:", error.request);
        toast.error("Network error: Could not connect to server. Please ensure the backend server is running.");
      } else {
        const msg = error.message || "Something went wrong.";
        console.error("Error message:", msg);
        toast.error(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="reservation" id="reservation">
      <div className="container">
        <div className="banner">
          <img src="/bubble_cleaner.png" alt="application" />
        </div>
        <div className="banner">
          <div className="reservation_form_box">
            <h1>SUBMIT APPLICATION</h1>
            <p>For Sanitary Permit Accreditation</p>
            <form onSubmit={handleApplication} encType="multipart/form-data">
              <div>
                <input
                  name="firstName"
                  id="firstName"
                  type="text"
                  placeholder="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  autoComplete="given-name"
                  required
                />
                <input
                  name="lastName"
                  id="lastName"
                  type="text"
                  placeholder="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  autoComplete="family-name"
                  required
                />
              </div>
              <div>
                <input
                  name="businessName"
                  id="businessName"
                  type="text"
                  placeholder="Business Name"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />
                <input
                  name="businessAddress"
                  id="businessAddress"
                  type="text"
                  placeholder="Business Address"
                  value={businessAddress}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                  autoComplete="street-address"
                  required
                />
              </div>
              <div>
                <select
                  name="permitType"
                  id="permitType"
                  value={permitType}
                  onChange={(e) => setPermitType(e.target.value)}
                  required
                  style={{ width: '100%', padding: '1rem', marginBottom: '1rem', fontSize: '1rem', border: '1px solid #ccc', borderRadius: '4px' }}
                >
                  <option value="">Select Permit Type</option>
                  <option value="Food Establishment">Food Establishment</option>
                  <option value="Water Supply">Water Supply</option>
                  <option value="Waste Management">Waste Management</option>
                  <option value="Building Sanitation">Building Sanitation</option>
                  <option value="Health Facility">Health Facility</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <input
                  name="email"
                  id="email"
                  type="email"
                  placeholder="Email"
                  className="email_tag"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
                <input
                  name="phone"
                  id="phone"
                  type="tel"
                  placeholder="Phone (11 digits)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="numeric"
                  maxLength={11}
                  autoComplete="tel"
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '1rem', fontWeight: '500' }}>
                  Upload Establishment Images (Max 10 images, 5MB each)
                </label>
                <input
                  name="establishmentImages"
                  id="establishmentImages"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  style={{ width: '100%', padding: '0.5rem', marginBottom: '1rem', fontSize: '1rem', border: '1px solid #ccc', borderRadius: '4px' }}
                />
                {imagePreviews.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.5rem', marginBottom: '1rem' }}>
                    {imagePreviews.map((preview, index) => (
                      <div key={index} style={{ position: 'relative' }}>
                        <img 
                          src={preview} 
                          alt={`Preview ${index + 1}`}
                          style={{ width: '100%', height: '100px', objectFit: 'cover', borderRadius: '4px' }}
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          style={{
                            position: 'absolute',
                            top: '2px',
                            right: '2px',
                            background: 'red',
                            color: 'white',
                            border: 'none',
                            borderRadius: '50%',
                            width: '20px',
                            height: '20px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <textarea
                  name="additionalInfo"
                  id="additionalInfo"
                  placeholder="Additional Information (Optional)"
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  rows="3"
                  style={{ width: '100%', padding: '1rem', marginBottom: '1rem', fontSize: '1rem', border: '1px solid #ccc', borderRadius: '4px', fontFamily: 'inherit' }}
                />
              </div>
              <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "SUBMITTING..." : "SUBMIT APPLICATION"}{" "}
                <span>
                  <HiOutlineArrowNarrowRight />
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Application;
