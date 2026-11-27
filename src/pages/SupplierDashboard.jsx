import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import suppliers from "../data/suppliers";
import materials from "../data/materials";

function SupplierDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const supplierProfiles = JSON.parse(
    localStorage.getItem("supplierProfiles") || "[]"
  );

  const verificationData = JSON.parse(
    localStorage.getItem("supplierVerification") || "{}"
  );

  const matchedSupplier = supplierProfiles.find(
      (profile) => profile.userId === user?.id
    ) ||
    supplierProfiles.find(
      (profile) =>
        profile.email?.toLowerCase() ===
        user?.email?.toLowerCase()
    ) ||
    suppliers.find(
      (item) =>
        item.email?.toLowerCase() ===
        user?.email?.toLowerCase()
    ) ||
    suppliers[0];

  const supplier = {
    ...matchedSupplier,
    materials: matchedSupplier.materials || [],
    verified:
      verificationData[matchedSupplier.id] !== undefined
        ? verificationData[matchedSupplier.id]
        : Boolean(matchedSupplier.verified),
  };

  const [listings, setListings] = useState(() => {
    const savedListings = localStorage.getItem(
      `supplierListings_${supplier.id}`
    );

    if (savedListings) {
      return JSON.parse(savedListings);
    }

    const initialListings = supplier.materials;

    localStorage.setItem(
      `supplierListings_${supplier.id}`,
      JSON.stringify(initialListings)
    );

    return initialListings;
  });

  useEffect(() => {
    localStorage.setItem(
      `supplierListings_${supplier.id}`,
      JSON.stringify(listings)
    );
  }, [listings, supplier.id]);

  const [inquiries, setInquiries] = useState(() => {
    const allInquiries = JSON.parse(
      localStorage.getItem("inquiries") || "[]"
    );

    return allInquiries.filter(
      (inquiry) => inquiry.supplierId === supplier.id
    );
  });

  if (!user) {
    navigate("/login");
    return null;
  }

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  const updateInquiryStatus = (inquiryId, newStatus) => {
    const allInquiries = JSON.parse(
      localStorage.getItem("inquiries") || "[]"
    );

    const updatedAllInquiries = allInquiries.map(
      (inquiry) =>
        inquiry.id === inquiryId
          ? {
              ...inquiry,
              status: newStatus,
            }
          : inquiry
    );

    const updatedSupplierInquiries =
      updatedAllInquiries.filter(
        (inquiry) => inquiry.supplierId === supplier.id
      );

    setInquiries(updatedSupplierInquiries);

    localStorage.setItem(
      "inquiries",
      JSON.stringify(updatedAllInquiries)
    );
  };

  const updateStock = (materialId, newStatus) => {
    setListings((previous) =>
      previous.map((listing) =>
        listing.materialId === materialId
          ? {
              ...listing,
              stockStatus: newStatus,
              updatedAt: new Date().toLocaleDateString(
                "en-IN",
                {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }
              ),
            }
          : listing
      )
    );
  };

  return (
    <main className="supplier-dashboard-page">
      <section className="supplier-dashboard-header">
        <div className="container">
          <div className="supplier-dashboard-welcome">
            <div>
              <span className="page-label">
                SUPPLIER DASHBOARD
              </span>

              <h1>Welcome, {user.name}</h1>

              <p>
                Manage your materials, pricing and supplier
                inquiries from one place.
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

      <section className="supplier-dashboard-content">
        <div className="container">

          <div className="supplier-dashboard-stats">
            <div className="supplier-dashboard-stat">
              <span>Materials Listed</span>
              <strong>{listings.length}</strong>
            </div>

            <div className="supplier-dashboard-stat">
              <span>Active Inquiries</span>
              <strong>{inquiries.length}</strong>
            </div>

            <div className="supplier-dashboard-stat">
              <span>Supplier Rating</span>
              <strong>
                ★ {supplier.rating || "New"}
              </strong>
            </div>

            <div className="supplier-dashboard-stat">
              <span>Verification</span>
              <strong>
                {supplier.verified
                  ? "Verified"
                  : "Pending"}
              </strong>
            </div>
          </div>

          <div className="supplier-dashboard-layout">

            <div className="supplier-dashboard-main">

              <div className="supplier-dashboard-card">
                <div className="supplier-dashboard-card-heading">
                  <div>
                    <span className="page-label">
                      MATERIALS
                    </span>

                    <h2>My Material Listings</h2>
                  </div>

                  <Link
                    to="/supplier/materials/add"
                    className="btn btn-primary"
                  >
                    + Add Material
                  </Link>
                </div>

                <div className="supplier-listings">
                  {listings.map((listing) => {
                    const material = materials.find(
                      (item) =>
                        item.id === listing.materialId
                    );

                    if (!material) {
                      return null;
                    }

                    return (
                      <div
                        className="supplier-listing"
                        key={listing.materialId}
                      >
                        <div className="supplier-listing-info">
                          <span className="material-category">
                            {material.category}
                          </span>

                          <h3>{material.name}</h3>

                          <p>
                            Updated {listing.updatedAt}
                          </p>
                        </div>

                        <div className="supplier-listing-price">
                          <span>Price</span>

                          <div className="supplier-price-edit">
                            <span>₹</span>

                            <input
                              type="number"
                              value={listing.price}
                              min="0"
                              onChange={(event) => {
                                const newPrice = Number(event.target.value);

                                setListings((previous) =>
                                  previous.map((item) =>
                                    item.materialId === listing.materialId
                                      ? {
                                          ...item,
                                          price: newPrice,
                                          updatedAt: new Date().toLocaleDateString(
                                            "en-IN",
                                            {
                                              day: "2-digit",
                                              month: "short",
                                              year: "numeric",
                                            }
                                          ),
                                        }
                                      : item
                                  )
                                );
                              }}
                            />

                            <small>
                              /{listing.unit}
                            </small>
                          </div>
                        </div>

                        <div className="supplier-stock-control">
                          <span>Stock</span>

                          <select
                            value={listing.stockStatus}
                            onChange={(event) =>
                              updateStock(
                                listing.materialId,
                                event.target.value
                              )
                            }
                          >
                            <option>
                              In Stock
                            </option>

                            <option>
                              Limited Stock
                            </option>

                            <option>
                              Out of Stock
                            </option>
                          </select>
                        </div>

                        <Link
                          to={`/materials/${material.id}`}
                          className="supplier-listing-view"
                        >
                          View
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="supplier-dashboard-card">
                <div className="supplier-dashboard-card-heading">
                  <div>
                    <span className="page-label">
                      INQUIRIES
                    </span>

                    <h2>Recent Inquiries</h2>
                  </div>

                  <Link
                    to="/suppliers"
                    className="dashboard-card-link"
                  >
                    View Suppliers →
                  </Link>
                </div>

                {inquiries.length > 0 ? (
                  <div className="supplier-inquiries">
                    {inquiries.slice(0, 5).map((inquiry) => (
                      <div
                        className="supplier-inquiry"
                        key={inquiry.id}
                      >
                        <div>
                          <h3>{inquiry.name}</h3>

                          <p>
                            {inquiry.material} ·{" "}
                            {inquiry.quantity}
                          </p>

                          <small>
                            {inquiry.createdAt}
                          </small>
                        </div>

                        <select
                          className="inquiry-status-select"
                          value={inquiry.status}
                          onChange={(event) =>
                            updateInquiryStatus(
                              inquiry.id,
                              event.target.value
                            )
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="Accepted">Accepted</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="supplier-empty">
                    <h3>No inquiries yet</h3>

                    <p>
                      Customer inquiries will appear here.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <aside className="supplier-dashboard-sidebar">

              <div className="supplier-business-card">
                <span className="page-label">
                  BUSINESS PROFILE
                </span>

                <div className="supplier-business-avatar">
                  {supplier.businessName.charAt(0)}
                </div>

                <h2>{supplier.businessName}</h2>

                {supplier.verified && (
                  <span className="verified-tag">
                    ✓ Verified Supplier
                  </span>
                )}

                <p>
                  📍 {supplier.location}
                </p>

                <Link
                  to={`/suppliers/${supplier.id}`}
                  className="supplier-profile-link"
                >
                  View Public Profile →
                </Link>
              </div>

              <div className="supplier-dashboard-help">
                <span className="page-label">
                  SUPPLIER TOOLS
                </span>

                <Link to="/materials">
                  Compare Market Prices →
                </Link>

                <Link to="/suppliers">
                  View Supplier Directory →
                </Link>
              </div>

            </aside>

          </div>
        </div>
      </section>
    </main>
  );
}

export default SupplierDashboard;