import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { HiOutlineArrowNarrowRight } from "react-icons/hi";

const AdminLogin = () => {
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
        "http://localhost:4000/api/v1/auth/admin/login",
        { email, password },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (data.success) {
        toast.success("Admin login successful!");
        localStorage.setItem("adminToken", data.token);
        localStorage.setItem("userType", "admin");
        localStorage.setItem("adminData", JSON.stringify(data.admin));
        navigate("/admin/dashboard");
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
            <h1>ADMIN LOGIN</h1>
            <p>Sign in to manage applications</p>
            <form onSubmit={handleSubmit}>
              <div>
                <input
                  name="email"
                  id="adminEmail"
                  type="email"
                  placeholder="Admin Email"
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
                  id="adminPassword"
                  type="password"
                  placeholder="Admin Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>
              <button type="submit" disabled={isLoading}>
                {isLoading ? "LOGGING IN..." : "LOGIN AS ADMIN"}{" "}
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
                <Link to="/inspector/login" style={{ color: "#666", textDecoration: "none", fontSize: "0.9rem" }}>
                  Inspector Login
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdminLogin;

