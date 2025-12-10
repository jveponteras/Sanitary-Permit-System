import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { HiOutlineArrowNarrowRight } from "react-icons/hi";

const Register = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!firstName || !lastName || !email || !phone || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    // Validate phone
    const phoneDigits = phone.toString().replace(/\D/g, "");
    if (phoneDigits.length !== 11) {
      toast.error("Phone number must contain exactly 11 digits.");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);

    try {
      const { data } = await axios.post(
        "http://localhost:4000/api/v1/auth/user/register",
        { firstName, lastName, email, phone, password },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (data.success) {
        toast.success("Registration successful!");
        localStorage.setItem("userToken", data.token);
        localStorage.setItem("userType", "user");
        localStorage.setItem("userData", JSON.stringify(data.user));
        navigate("/user/dashboard");
      }
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || "Registration failed";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="reservation" id="reservation" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="container">
        <div className="banner" style={{ width: "100%", maxWidth: "500px", margin: "0 auto" }}>
          <div className="reservation_form_box">
            <h1>USER REGISTRATION</h1>
            <p>Create an account to track your applications</p>
            <form onSubmit={handleSubmit}>
              <div>
                <input
                  name="firstName"
                  id="registerFirstName"
                  type="text"
                  placeholder="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  autoComplete="given-name"
                  required
                />
                <input
                  name="lastName"
                  id="registerLastName"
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
                  name="email"
                  id="registerEmail"
                  type="email"
                  placeholder="Email Address"
                  className="email_tag"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
                <input
                  name="phone"
                  id="registerPhone"
                  type="number"
                  placeholder="Phone (11 digits)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="numeric"
                  maxLength={11}
                  autoComplete="tel"
                  required
                  style={{
                    WebkitAppearance: "none",
                    MozAppearance: "textfield",
                  }}
                  onWheel={(e) => e.target.blur()}
                />
              </div>
              <div>
                <input
                  name="password"
                  id="registerPassword"
                  type="password"
                  placeholder="Password (min 6 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
              <button type="submit" disabled={isLoading}>
                {isLoading ? "REGISTERING..." : "REGISTER"}{" "}
                <span>
                  <HiOutlineArrowNarrowRight />
                </span>
              </button>
            </form>
            <div style={{ marginTop: "1rem", textAlign: "center" }}>
              <p>Already have an account? <Link to="/login" style={{ color: "#ff6b35", textDecoration: "none" }}>Login here</Link></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Register;

