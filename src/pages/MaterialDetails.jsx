
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

function MaterialDetails() {
  const { id } = useParams();

  const [material, setMaterial] = useState(null);
  const [supplierPrices, setSupplierPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [materialsResponse, suppliersResponse] =
          await Promise.all([
            fetch("https://buildcompare-backend.onrender.com/api/materials"),
            fetch("https://buildcompare-backend.onrender.com/api/suppliers"),
          ]);

        const materialsData = await materialsResponse.json();
        const suppliersData = await suppliersResponse.json();

        if (!materialsData.success || !suppliersData.success) {
          throw new Error("Failed to fetch data.");
        }

        const selectedMaterial = materialsData.materials.find(
          (item) => Number(item.id) === Number(id)
        );

        if (!selectedMaterial) {
          setMaterial(null);
          return;
        }

        const listingResponses = await Promise.all(
          suppliersData.suppliers.map((supplier) =>
            fetch(
              `https://buildcompare-backend.onrender.com/api/supplier-listings/${supplier.id}`
            ).then((response) => response.json())
          )
        );

        const allListings = listingResponses.flatMap(
          (data) => data.listings || []
        );

        const matchingPrices = suppliersData.suppliers
          .map((supplier) => {
            const listing = allListings.find(
              (item) =>
                Number(item.supplier_id) === Number(supplier.id) &&
                Number(item.material_id) === Number(id)
            );

            if (!listing) return null;

            return {
              supplier: {
                ...supplier,
                businessName: supplier.name,
                location: "NCR",
                rating: "New",
                verified: Boolean(supplier.verified),
              },
              price: Number(listing.price),
              unit: listing.unit,
              stockStatus: listing.stock_status,
              updatedAt: listing.updated_at
                ? new Date(listing.updated_at).toLocaleDateString("en-IN")
                : "Recently",
            };
          })
          .filter(Boolean)
          .sort((a, b) => a.price - b.price);

        setMaterial({
          ...selectedMaterial,
          location: "NCR",
          price:
            matchingPrices.length > 0
              ? matchingPrices[0].price
              : 0,
        });

        setSupplierPrices(matchingPrices);
      } catch {
        setError("Unable to load material details from the server.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  if (loading) {
    return (
      <main className="page-placeholder">
        <div className="container">
          <h1>Loading Material...</h1>
          <p>Fetching supplier prices from database.</p>
        </div>
      </main>
    );
  }

  if (error || !material) {
    return (
      <main className="page-placeholder">
        <div className="container">
          <h1>{error ? "Something went wrong" : "Material Not Found"}</h1>

          <p>
            {error ||
              "The requested material could not be found."}
          </p>

          <Link to="/materials" className="btn btn-primary">
            Back to Materials
          </Link>
        </div>
      </main>
    );
  }

  const lowestPrice =
    supplierPrices.length > 0
      ? supplierPrices[0].price
      : null;

  return (
    <main className="material-details-page">
      <section className="material-details-header">
        <div className="container">
          <Link to="/materials" className="back-link">
            ← Back to Materials
          </Link>

          <div className="material-details-title">
            <div>
              <span className="page-label">
                {material.category}
              </span>

              <h1>{material.name}</h1>

              <p>{material.description}</p>
            </div>

            <div className="material-main-price">
              <span>
                {lowestPrice !== null
                  ? "Starting from"
                  : "No active price"}
              </span>

              <strong>
                {lowestPrice !== null
                  ? `₹${lowestPrice.toLocaleString("en-IN")}`
                  : "—"}
              </strong>

              {lowestPrice !== null && (
                <small>/{material.unit}</small>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="material-details-content">
        <div className="container">
          <div className="details-overview">
            <div className="overview-card">
              <span>Category</span>
              <strong>{material.category}</strong>
            </div>

            <div className="overview-card">
              <span>Unit</span>
              <strong>{material.unit}</strong>
            </div>

            <div className="overview-card">
              <span>Available Suppliers</span>
              <strong>{supplierPrices.length}</strong>
            </div>

            <div className="overview-card">
              <span>Primary Location</span>
              <strong>{material.location}</strong>
            </div>
          </div>

          <div className="comparison-section">
            <div className="comparison-heading">
              <div>
                <span className="page-label">
                  PRICE COMPARISON
                </span>

                <h2>Compare Supplier Prices</h2>

                <p>
                  Compare the latest available prices for{" "}
                  {material.name}.
                </p>
              </div>

              <Link
                to={`/compare/${material.id}`}
                className="btn btn-primary"
              >
                Detailed Comparison
              </Link>
            </div>

            {supplierPrices.length > 0 ? (
              <div className="supplier-price-list">
                {supplierPrices.map((item, index) => (
                  <article
                    className={`supplier-price-card ${
                      index === 0 ? "lowest-price" : ""
                    }`}
                    key={item.supplier.id}
                  >
                    <div className="supplier-rank">
                      #{index + 1}
                    </div>

                    <div className="supplier-info">
                      <div className="supplier-name-row">
                        <h3>{item.supplier.businessName}</h3>

                        {item.supplier.verified && (
                          <span className="verified-tag">
                            ✓ Verified
                          </span>
                        )}
                      </div>

                      <p>📍 {item.supplier.location}</p>

                      <div className="supplier-meta">
                        <span>★ {item.supplier.rating}</span>
                        <span>{item.stockStatus}</span>
                        <span>Updated {item.updatedAt}</span>
                      </div>
                    </div>

                    <div className="supplier-price">
                      {item.price === lowestPrice && index === 0 && (
                        <span className="lowest-badge">
                          Lowest Price
                        </span>
                      )}

                      <strong>
                        ₹{item.price.toLocaleString("en-IN")}
                      </strong>

                      <span>/ {item.unit}</span>
                    </div>

                    <Link
                      to={`/suppliers/${item.supplier.id}`}
                      className="supplier-view-button"
                    >
                      View Supplier
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <div className="no-results">
                <h3>No supplier prices available</h3>

                <p>
                  There are currently no supplier listings for this material.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default MaterialDetails;
