import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { HiOutlineArrowNarrowRight } from "react-icons/hi";

const InspectorLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);

    try {
      const { data } = await axios.post(
        "http://localhost:4000/api/v1/auth/inspector/login",
        { email, password },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (data.success) {
        toast.success("Inspector login successful!");
        localStorage.setItem("inspectorToken", data.token);
        localStorage.setItem("userType", "inspector");
        localStorage.setItem("inspectorData", JSON.stringify(data.inspector));
        navigate("/inspector/dashboard");
      }
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || "Login failed";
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
            <h1>INSPECTOR LOGIN</h1>
            <p>Sign in to access your dashboard</p>
            <form onSubmit={handleSubmit}>
              <div>
                <input
                  name="email"
                  id="inspectorEmail"
                  type="email"
                  placeholder="Inspector Email"
                  className="email_tag"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
              <div>
                <input
                  name="password"
                  id="inspectorPassword"
                  type="password"
                  placeholder="Inspector Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>
              <button type="submit" disabled={isLoading}>
                {isLoading ? "LOGGING IN..." : "LOGIN AS INSPECTOR"}{" "}
                <span>
                  <HiOutlineArrowNarrowRight />
                </span>
              </button>
              <div style={{ marginTop: "1rem", textAlign: "center" }}>
                <Link to="/login" style={{ color: "#666", textDecoration: "none", fontSize: "0.9rem" }}>
                  User Login
                </Link>
              </div>
              <div style={{ marginTop: "0.5rem", textAlign: "center" }}>
                <Link to="/admin/login" style={{ color: "#666", textDecoration: "none", fontSize: "0.9rem" }}>
                  Admin Login
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InspectorLogin;

