
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

function SupplierProfile() {
  const { id } = useParams();

  const user = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const savedSuppliersKey = user
    ? `savedSuppliers_${user.id}`
    : "savedSuppliers";

  const [supplier, setSupplier] = useState(null);
  const [supplierListings, setSupplierListings] = useState([]);
  const [saved, setSaved] = useState(() => {
    const savedSuppliers = JSON.parse(
      localStorage.getItem(savedSuppliersKey) || "[]"
    );

    return savedSuppliers.includes(Number(id));
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSupplierProfile = async () => {
      try {
        const [supplierResponse, materialsResponse, listingsResponse] =
          await Promise.all([
            fetch("https://buildcompare-backend.onrender.com/api/suppliers"),
            fetch("https://buildcompare-backend.onrender.com/api/materials"),
            fetch(
              `https://buildcompare-backend.onrender.com/api/supplier-listings/${id}`
            ),
          ]);

        const supplierData = await supplierResponse.json();
        const materialsData = await materialsResponse.json();
        const listingsData = await listingsResponse.json();

        const selectedSupplier = supplierData.suppliers.find(
          (item) => Number(item.id) === Number(id)
        );

        if (!selectedSupplier) {
          setSupplier(null);
          return;
        }

        const listings = (listingsData.listings || []).map(
          (listing) => {
            const material = materialsData.materials.find(
              (item) => Number(item.id) === Number(listing.material_id)
            );

            return {
              ...listing,
              materialId: Number(listing.material_id),
              materialName: material?.name || "Material",
              category: material?.category || "Other",
              unit: listing.unit || material?.unit,
              updatedAt: listing.updated_at
                ? new Date(listing.updated_at).toLocaleDateString("en-IN")
                : "Recently",
            };
          }
        );

        setSupplier({
          ...selectedSupplier,
          id: Number(selectedSupplier.id),
          businessName: selectedSupplier.name,
          location: "Delhi NCR",
          rating: null,
          verified: Boolean(selectedSupplier.verified),
          description:
            "Construction material supplier registered on BuildCompare.",
        });

        setSupplierListings(listings);
      } catch (error) {
        console.error("Supplier profile loading failed:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSupplierProfile();
  }, [id]);

  const handleSaveSupplier = () => {
    const savedSuppliers = JSON.parse(
      localStorage.getItem(savedSuppliersKey) || "[]"
    );

    let updatedSuppliers;

    if (saved) {
      updatedSuppliers = savedSuppliers.filter(
        (supplierId) => supplierId !== Number(id)
      );
    } else {
      updatedSuppliers = [...savedSuppliers, Number(id)];
    }

    localStorage.setItem(
      savedSuppliersKey,
      JSON.stringify(updatedSuppliers)
    );

    setSaved(!saved);
  };

  if (loading) {
    return (
      <main className="page-placeholder">
        <div className="container">
          <h1>Loading Supplier...</h1>
          <p>Fetching supplier profile from database.</p>
        </div>
      </main>
    );
  }

  if (!supplier) {
    return (
      <main className="page-placeholder">
        <div className="container">
          <h1>Supplier Not Found</h1>

          <p>The requested supplier could not be found.</p>

          <Link to="/suppliers" className="btn btn-primary">
            Back to Suppliers
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="supplier-profile-page">
      <section className="supplier-profile-header">
        <div className="container">
          <Link to="/suppliers" className="back-link">
            ← Back
          </Link>

          <div className="supplier-profile-main">
            <div className="supplier-avatar">
              {supplier.businessName.charAt(0)}
            </div>

            <div className="supplier-profile-info">
              <div className="supplier-title-row">
                <h1>{supplier.businessName}</h1>

                {supplier.verified && (
                  <span className="verified-tag">
                    ✓ Verified Supplier
                  </span>
                )}
              </div>

              <p className="supplier-profile-location">
                📍 {supplier.location}
              </p>

              <div className="supplier-profile-rating">
                <strong>★ New</strong>
                <span>Supplier Rating</span>
              </div>
            </div>

            <div className="supplier-profile-actions">
              <button
                type="button"
                className={`supplier-save-button ${
                  saved ? "supplier-saved" : ""
                }`}
                onClick={handleSaveSupplier}
              >
                {saved ? "✓ Saved" : "♡ Save Supplier"}
              </button>

              <Link
                to={`/inquiry/${supplier.id}`}
                className="btn btn-primary"
              >
                Send Inquiry
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="supplier-profile-content">
        <div className="container">
          <div className="supplier-profile-grid">
            <div className="supplier-about-card">
              <span className="page-label">ABOUT SUPPLIER</span>

              <h2>Business Information</h2>

              <p>{supplier.description}</p>

              <div className="supplier-contact">
                <div>
                  <span>Business Name</span>
                  <strong>{supplier.businessName}</strong>
                </div>

                <div>
                  <span>Location</span>
                  <strong>{supplier.location}</strong>
                </div>

                <div>
                  <span>Contact</span>
                  <strong>{supplier.phone || "Not provided"}</strong>
                </div>
              </div>
            </div>

            <div className="supplier-summary-card">
              <span className="page-label">SUPPLIER OVERVIEW</span>

              <div className="supplier-summary-stat">
                <strong>{supplierListings.length}</strong>
                <span>Materials Listed</span>
              </div>

              <div className="supplier-summary-stat">
                <strong>★ New</strong>
                <span>Supplier Rating</span>
              </div>

              <div className="supplier-summary-stat">
                <strong>
                  {supplier.verified ? "Verified" : "Pending"}
                </strong>
                <span>Verification Status</span>
              </div>
            </div>
          </div>

          <div className="supplier-materials-section">
            <div className="section-heading">
              <span>MATERIAL LISTINGS</span>

              <h2>Materials supplied by {supplier.businessName}</h2>

              <p>
                View current prices and stock availability for materials
                offered by this supplier.
              </p>
            </div>

            {supplierListings.length > 0 ? (
              <div className="supplier-material-list">
                {supplierListings.map((listing) => (
                  <article
                    className="supplier-material-card"
                    key={listing.id}
                  >
                    <div>
                      <span className="material-category">
                        {listing.category}
                      </span>

                      <h3>{listing.materialName}</h3>

                      <p>Updated {listing.updatedAt}</p>
                    </div>

                    <div className="supplier-material-price">
                      <span>Price</span>

                      <strong>
                        ₹{Number(listing.price).toLocaleString("en-IN")}
                      </strong>

                      <small>/{listing.unit}</small>
                    </div>

                    <div
                      className={`supplier-stock ${
                        listing.stock_status === "In Stock"
                          ? "stock-available"
                          : listing.stock_status === "Out of Stock"
                            ? "stock-out"
                            : "stock-limited"
                      }`}
                    >
                      {listing.stock_status}
                    </div>

                    <Link
                      to={`/materials/${listing.materialId}`}
                      className="supplier-material-button"
                    >
                      Compare
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="no-results">
                <h3>No materials listed yet</h3>
                <p>This supplier currently has no active listings.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default SupplierProfile;
