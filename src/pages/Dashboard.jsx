import { Link, Navigate, useNavigate } from "react-router-dom";
import suppliers from "../data/suppliers";

function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const inquiries = JSON.parse(
    localStorage.getItem("inquiries") || "[]"
  );

  const supplierProfiles = JSON.parse(
    localStorage.getItem("supplierProfiles") || "[]"
  );

  const savedSuppliersKey = user
    ? `savedSuppliers_${user.id}`
    : "savedSuppliers";

  const savedSupplierIds = JSON.parse(
    localStorage.getItem(savedSuppliersKey) || "[]"
  );

  const registeredSuppliers = supplierProfiles.map(
    (profile) => ({
      ...profile,
      materials: profile.materials || [],
    })
  );

  const allSuppliers = [
    ...suppliers,
    ...registeredSuppliers,
  ];

  const savedSuppliers = allSuppliers.filter((supplier) =>
    savedSupplierIds.includes(supplier.id)
  );

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userInquiries = inquiries.filter(
    (inquiry) =>
      inquiry.email?.toLowerCase() ===
      user.email?.toLowerCase()
  );

  const totalInquiries = userInquiries.length;

  const acceptedInquiries = userInquiries.filter(
    (inquiry) => inquiry.status === "Accepted"
  ).length;

  const pendingInquiries = userInquiries.filter(
    (inquiry) => inquiry.status === "Pending"
  ).length;

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  return (
    <main className="dashboard-page">
      {/* Header */}
      <section className="dashboard-header">
        <div className="container">
          <div className="dashboard-welcome">
            <div>
              <span className="page-label">
                USER DASHBOARD
              </span>

              <h1>Welcome, {user.name}</h1>

              <p>
                Manage your inquiries, saved suppliers and
                BuildCompare activity.
              </p>
            </div>

            <button
              type="button"
              className="dashboard-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </section>

      {/* Dashboard Content */}
      <section className="dashboard-content">
        <div className="container">

          {/* Overview Stats */}
          <div className="dashboard-stat-grid">
            <div className="dashboard-stat-card">
              <div className="dashboard-stat-icon">
                ↗
              </div>

              <div>
                <span>Total Inquiries</span>
                <strong>{totalInquiries}</strong>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div className="dashboard-stat-icon">
                ✓
              </div>

              <div>
                <span>Accepted</span>
                <strong>{acceptedInquiries}</strong>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div className="dashboard-stat-icon">
                ◷
              </div>

              <div>
                <span>Pending</span>
                <strong>{pendingInquiries}</strong>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div className="dashboard-stat-icon">
                ★
              </div>

              <div>
                <span>Saved Suppliers</span>
                <strong>{savedSuppliers.length}</strong>
              </div>
            </div>
          </div>

          <div className="dashboard-grid">

            {/* Main Column */}
            <div className="dashboard-main">

              {/* Profile */}
              <div className="dashboard-card dashboard-profile-card">
                <div className="dashboard-card-heading">
                  <div>
                    <span className="page-label">
                      ACCOUNT
                    </span>

                    <h2>Profile Information</h2>
                  </div>

                  <div className="dashboard-profile-badge">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                </div>

                <div className="profile-info-grid">
                  <div>
                    <span>Name</span>
                    <strong>{user.name}</strong>
                  </div>

                  <div>
                    <span>Email</span>
                    <strong>{user.email}</strong>
                  </div>

                  <div>
                    <span>Phone</span>
                    <strong>{user.phone}</strong>
                  </div>

                  <div>
                    <span>Account Type</span>
                    <strong>{user.role}</strong>
                  </div>
                </div>
              </div>

              {/* Saved Suppliers */}
              <div className="dashboard-card">
                <div className="dashboard-card-heading">
                  <div>
                    <span className="page-label">
                      SAVED SUPPLIERS
                    </span>

                    <h2>Your Bookmarked Suppliers</h2>
                  </div>

                  <Link
                    to="/suppliers"
                    className="dashboard-card-link"
                  >
                    Find Suppliers →
                  </Link>
                </div>

                {savedSuppliers.length > 0 ? (
                  <div className="saved-supplier-list">
                    {savedSuppliers.map((supplier) => (
                      <div
                        className="saved-supplier-row"
                        key={supplier.id}
                      >
                        <div className="saved-supplier-avatar">
                          {supplier.businessName?.charAt(0)}
                        </div>

                        <div className="saved-supplier-info">
                          <h3>
                            {supplier.businessName}
                          </h3>

                          <p>
                            {supplier.location} ·{" "}
                            {supplier.materials?.length || 0}{" "}
                            materials
                          </p>

                          <span>
                            ★{" "}
                            {supplier.rating
                              ? supplier.rating
                              : "New"}
                          </span>
                        </div>

                        <Link
                          to={`/suppliers/${supplier.id}`}
                          className="supplier-material-button"
                        >
                          View Profile
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="dashboard-empty">
                    <div className="dashboard-empty-icon">
                      ★
                    </div>

                    <h3>No saved suppliers yet</h3>

                    <p>
                      Save suppliers from their profile to
                      access them quickly here.
                    </p>

                    <Link
                      to="/suppliers"
                      className="btn btn-primary"
                    >
                      Browse Suppliers
                    </Link>
                  </div>
                )}
              </div>

              {/* Inquiries */}
              <div className="dashboard-card">
                <div className="dashboard-card-heading">
                  <div>
                    <span className="page-label">
                      INQUIRIES
                    </span>

                    <h2>Your Recent Inquiries</h2>
                  </div>

                  <Link
                    to="/suppliers"
                    className="dashboard-card-link"
                  >
                    Send New Inquiry →
                  </Link>
                </div>

                {userInquiries.length > 0 ? (
                  <div className="dashboard-inquiry-list">
                    {userInquiries
                      .slice(0, 10)
                      .map((inquiry) => (
                        <div
                          className="dashboard-inquiry-row"
                          key={inquiry.id}
                        >
                          <div className="dashboard-inquiry-info">
                            <h3>{inquiry.material}</h3>

                            <p>
                              Supplier:{" "}
                              <strong>
                                {inquiry.supplierName}
                              </strong>
                            </p>

                            <small>
                              Quantity: {inquiry.quantity}
                            </small>
                          </div>

                          <span
                            className={`inquiry-status inquiry-status-${inquiry.status?.toLowerCase()}`}
                          >
                            {inquiry.status}
                          </span>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="dashboard-empty">
                    <div className="dashboard-empty-icon">
                      ↗
                    </div>

                    <h3>No inquiries yet</h3>

                    <p>
                      Your supplier inquiries will appear
                      here.
                    </p>

                    <Link
                      to="/suppliers"
                      className="btn btn-primary"
                    >
                      Find a Supplier
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <aside className="dashboard-sidebar">

              {/* Quick Actions */}
              <div className="dashboard-card dashboard-actions-card">
                <span className="page-label">
                  QUICK ACTIONS
                </span>

                <h2>Get Started</h2>

                <div className="dashboard-action-grid">
                  <Link
                    to="/materials"
                    className="dashboard-action-item"
                  >
                    <span className="dashboard-action-icon">
                      ◫
                    </span>

                    <div>
                      <strong>Compare Materials</strong>
                      <small>
                        Check current material prices
                      </small>
                    </div>

                    <span>→</span>
                  </Link>

                  <Link
                    to="/suppliers"
                    className="dashboard-action-item"
                  >
                    <span className="dashboard-action-icon">
                      ◉
                    </span>

                    <div>
                      <strong>Find Suppliers</strong>
                      <small>
                        Explore verified suppliers
                      </small>
                    </div>

                    <span>→</span>
                  </Link>

                  <Link
                    to="/materials"
                    className="dashboard-action-item"
                  >
                    <span className="dashboard-action-icon">
                      ₹
                    </span>

                    <div>
                      <strong>Check Prices</strong>
                      <small>
                        Compare prices across suppliers
                      </small>
                    </div>

                    <span>→</span>
                  </Link>
                </div>
              </div>

              {/* Account Status */}
              <div className="dashboard-card dashboard-status-card">
                <span className="page-label">
                  ACCOUNT STATUS
                </span>

                <div className="dashboard-status">
                  <span className="status-dot"></span>

                  <div>
                    <strong>Active Account</strong>

                    <p>
                      Your BuildCompare account is active
                      and ready to use.
                    </p>
                  </div>
                </div>
              </div>

              {/* Help Card */}
              <div className="dashboard-card dashboard-help-card">
                <span className="page-label">
                  BUILDCOMPARE
                </span>

                <h3>Looking for better prices?</h3>

                <p>
                  Compare materials from multiple suppliers
                  before sending an inquiry.
                </p>

                <Link
                  to="/materials"
                  className="dashboard-help-link"
                >
                  Explore Materials →
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Dashboard;