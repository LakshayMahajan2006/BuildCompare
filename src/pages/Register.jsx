
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "Contractor",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "https://buildcompare-backend.onrender.com/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed.");
        return;
      }

      const newUser = data.user;

      localStorage.setItem(
        "currentUser",
        JSON.stringify(newUser)
      );

      // Temporary compatibility for the existing Supplier Dashboard
      if (newUser.role === "Supplier") {
        const existingSupplierProfiles = JSON.parse(
          localStorage.getItem("supplierProfiles") || "[]"
        );

        const newSupplierProfile = {
          id: Date.now(),
          userId: newUser.id,
          name: newUser.name,
          businessName: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          location: "Ghaziabad",
          rating: 0,
          verified: false,
          description:
            "New supplier registered on BuildCompare.",
          materials: [],
        };

        localStorage.setItem(
          "supplierProfiles",
          JSON.stringify([
            ...existingSupplierProfiles,
            newSupplierProfile,
          ])
        );

        navigate("/supplier-dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch {
      setError(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="container auth-container">
        <div className="auth-card">
          <div className="auth-heading">
            <span className="page-label">CREATE ACCOUNT</span>

            <h1>Join BuildCompare</h1>

            <p>
              Create an account to compare materials, connect with
              suppliers and manage your construction requirements.
            </p>
          </div>

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-field">
              <label htmlFor="name">Full Name</label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="email">Email Address</label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="phone">Phone Number</label>

              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="role">Account Type</label>

              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="Contractor">Contractor</option>
                <option value="Supplier">Supplier</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="password">Password</label>

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength="6"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="auth-footer">
            <span>Already have an account?</span>

            <Link to="/login">
              Login
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Register;
