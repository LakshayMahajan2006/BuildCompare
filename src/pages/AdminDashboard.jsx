import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";
import { useState } from "react";
import suppliers from "../data/suppliers";
import materials from "../data/materials";

function AdminDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const supplierProfiles = JSON.parse(
    localStorage.getItem("supplierProfiles") || "[]"
  );

  const users = JSON.parse(
    localStorage.getItem("users") || "[]"
  );

  const inquiries = JSON.parse(
    localStorage.getItem("inquiries") || "[]"
  );

  const verificationData = JSON.parse(
    localStorage.getItem("supplierVerification") || "{}"
  );

  const registeredSuppliers = supplierProfiles.map(
    (profile) => ({
      ...profile,
      materials: profile.materials || [],
    })
  );

  const combinedSuppliers = [
    ...suppliers,
    ...registeredSuppliers,
  ];

  const initialSupplierList = combinedSuppliers.map(
    (supplier) => ({
      ...supplier,
      verified:
        verificationData[supplier.id] !== undefined
          ? verificationData[supplier.id]
          : Boolean(supplier.verified),
    })
  );

  const [supplierList, setSupplierList] = useState(
    initialSupplierList
  );

  if (!user || user.role !== "Admin") {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  const toggleVerification = (supplierId) => {
    const supplier = supplierList.find(
      (item) => item.id === supplierId
    );

    if (!supplier) {
      return;
    }

    const newVerificationStatus =
      !supplier.verified;

    const updatedSupplierList =
      supplierList.map((item) =>
        item.id === supplierId
          ? {
              ...item,
              verified: newVerificationStatus,
            }
          : item
      );

    setSupplierList(updatedSupplierList);

    const updatedVerificationData = {
      ...verificationData,
      [supplierId]: newVerificationStatus,
    };

    localStorage.setItem(
      "supplierVerification",
      JSON.stringify(updatedVerificationData)
    );

    const isRegisteredSupplier =
      supplierProfiles.some(
        (profile) => profile.id === supplierId
      );

    if (isRegisteredSupplier) {
      const updatedProfiles =
        supplierProfiles.map((profile) =>
          profile.id === supplierId
            ? {
                ...profile,
                verified: newVerificationStatus,
              }
            : profile
        );

      localStorage.setItem(
        "supplierProfiles",
        JSON.stringify(updatedProfiles)
      );
    }
  };

  const verifiedCount = supplierList.filter(
    (supplier) => supplier.verified
  ).length;

  const pendingCount =
    supplierList.length - verifiedCount;

  return (
    <main className="admin-dashboard-page">
      <section className="admin-dashboard-header">
        <div className="container">
          <div className="admin-dashboard-welcome">
            <div>
              <span className="page-label">
                ADMIN DASHBOARD
              </span>

              <h1>Platform Overview</h1>

              <p>
                Monitor users, suppliers, materials and
                inquiries across BuildCompare.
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

      <section className="admin-dashboard-content">
        <div className="container">
          <div className="admin-stats">
            <div className="admin-stat-card">
              <span>Registered Users</span>
              <strong>{users.length}</strong>
            </div>

            <div className="admin-stat-card">
              <span>Total Suppliers</span>
              <strong>{supplierList.length}</strong>
            </div>

            <div className="admin-stat-card">
              <span>Verified Suppliers</span>
              <strong>{verifiedCount}</strong>
            </div>

            <div className="admin-stat-card">
              <span>Pending Verification</span>
              <strong>{pendingCount}</strong>
            </div>
          </div>

          <div className="admin-dashboard-grid">
            <div className="admin-main">

              <div className="admin-card">
                <div className="admin-card-heading">
                  <div>
                    <span className="page-label">
                      SUPPLIERS
                    </span>

                    <h2>Supplier Verification</h2>
                  </div>

                  <Link
                    to="/suppliers"
                    className="dashboard-card-link"
                  >
                    View Directory →
                  </Link>
                </div>

                <div className="admin-supplier-list">
                  {supplierList.map((supplier) => (
                    <div
                      className="admin-supplier-row"
                      key={supplier.id}
                    >
                      <div className="admin-supplier-info">
                        <div className="admin-supplier-avatar">
                          {supplier.businessName.charAt(0)}
                        </div>

                        <div>
                          <h3>
                            {supplier.businessName}
                          </h3>

                          <p>
                            {supplier.location} ·{" "}
                            {supplier.materials?.length || 0}{" "}
                            materials
                          </p>
                        </div>
                      </div>

                      <div className="admin-supplier-rating">
                        ★{" "}
                        {supplier.rating
                          ? supplier.rating
                          : "New"}
                      </div>

                      <div>
                        {supplier.verified ? (
                          <span className="admin-verified">
                            Verified
                          </span>
                        ) : (
                          <span className="admin-pending">
                            Pending
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        className="admin-action-button"
                        onClick={() =>
                          toggleVerification(
                            supplier.id
                          )
                        }
                      >
                        {supplier.verified
                          ? "Unverify"
                          : "Verify"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-card">
                <div className="admin-card-heading">
                  <div>
                    <span className="page-label">
                      INQUIRIES
                    </span>

                    <h2>Recent Inquiries</h2>
                  </div>
                </div>

                {inquiries.length > 0 ? (
                  <div className="admin-inquiry-list">
                    {inquiries
                      .slice(0, 10)
                      .map((inquiry) => (
                        <div
                          className="admin-inquiry-row"
                          key={inquiry.id}
                        >
                          <div>
                            <h3>{inquiry.name}</h3>

                            <p>
                              {inquiry.material} ·{" "}
                              {inquiry.quantity}
                            </p>

                            <small>
                              Supplier:{" "}
                              {inquiry.supplierName}
                            </small>
                          </div>

                          <span className="inquiry-status">
                            {inquiry.status}
                          </span>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="admin-empty">
                    <h3>No inquiries</h3>

                    <p>
                      New customer inquiries will appear
                      here.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <aside className="admin-sidebar">

              <div className="admin-card">
                <span className="page-label">
                  MATERIAL MONITOR
                </span>

                <h2>Material Categories</h2>

                <div className="admin-material-list">
                  {[
                    ...new Set(
                      materials.map(
                        (material) => material.category
                      )
                    ),
                  ].map((category) => {
                    const count = materials.filter(
                      (material) =>
                        material.category === category
                    ).length;

                    return (
                      <div
                        className="admin-material-row"
                        key={category}
                      >
                        <span>{category}</span>

                        <strong>{count}</strong>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="admin-card">
                <span className="page-label">
                  VERIFICATION SUMMARY
                </span>

                <div className="admin-verification-summary">
                  <div>
                    <span>Verified</span>
                    <strong>{verifiedCount}</strong>
                  </div>

                  <div>
                    <span>Pending</span>
                    <strong>{pendingCount}</strong>
                  </div>
                </div>
              </div>

              <div className="admin-card admin-admin-tools">
                <span className="page-label">
                  ADMIN TOOLS
                </span>

                <Link to="/materials">
                  View Materials →
                </Link>

                <Link to="/suppliers">
                  View Suppliers →
                </Link>

                <Link to="/dashboard">
                  User Dashboard →
                </Link>
              </div>

            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

export default AdminDashboard;