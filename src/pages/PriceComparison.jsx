
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

function PriceComparison() {
  const { id } = useParams();

  const [material, setMaterial] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchComparison = async () => {
      try {
        const [materialsResponse, suppliersResponse] =
          await Promise.all([
            fetch("https://buildcompare-backend.onrender.com/api/materials"),
            fetch("https://buildcompare-backend.onrender.com/api/suppliers"),
          ]);

        const materialsData = await materialsResponse.json();
        const suppliersData = await suppliersResponse.json();

        if (!materialsData.success || !suppliersData.success) {
          throw new Error("Data fetch failed");
        }

        const selectedMaterial = materialsData.materials.find(
          (item) => Number(item.id) === Number(id)
        );

        if (!selectedMaterial) {
          setMaterial(null);
          return;
        }

        const responses = await Promise.all(
          suppliersData.suppliers.map((supplier) =>
            fetch(
              `https://buildcompare-backend.onrender.com/api/supplier-listings/${supplier.id}`
            ).then((response) => response.json())
          )
        );

        const allListings = responses.flatMap(
          (data) => data.listings || []
        );

        const comparisonListings = suppliersData.suppliers
          .map((supplier) => {
            const listing = allListings.find(
              (item) =>
                Number(item.supplier_id) === Number(supplier.id) &&
                Number(item.material_id) === Number(id)
            );

            if (!listing) return null;

            return {
              supplier: {
                id: supplier.id,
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

        setMaterial(selectedMaterial);
        setListings(comparisonListings);
      } catch {
        setError("Unable to load comparison data from the server.");
      } finally {
        setLoading(false);
      }
    };

    fetchComparison();
  }, [id]);

  if (loading) {
    return (
      <main className="page-placeholder">
        <div className="container">
          <h1>Loading Price Comparison...</h1>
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
          <p>{error || "The requested material could not be found."}</p>

          <Link to="/materials" className="btn btn-primary">
            Back to Materials
          </Link>
        </div>
      </main>
    );
  }

  const lowestPrice =
    listings.length > 0 ? listings[0].price : null;

  const highestPrice =
    listings.length > 0
      ? listings[listings.length - 1].price
      : null;

  const averagePrice =
    listings.length > 0
      ? Math.round(
          listings.reduce((total, item) => total + item.price, 0) /
              listings.length
          )
      : 0;

  return (
    <main className="comparison-page">
      <section className="comparison-page-header">
        <div className="container">
          <Link
            to={`/materials/${material.id}`}
            className="back-link"
          >
            ← Back to Material Details
          </Link>

          <span className="page-label">PRICE COMPARISON</span>

          <h1>{material.name}</h1>

          <p>
            Compare supplier prices, availability and locations before
            making your purchase decision.
          </p>
        </div>
      </section>

      <section className="comparison-page-content">
        <div className="container">
          <div className="comparison-summary">
            <div className="comparison-stat">
              <span>Lowest Price</span>
              <strong>
                {lowestPrice !== null
                  ? `₹${lowestPrice.toLocaleString("en-IN")}`
                  : "—"}
              </strong>
              <small>/{material.unit}</small>
            </div>

            <div className="comparison-stat">
              <span>Average Price</span>
              <strong>
                ₹{averagePrice.toLocaleString("en-IN")}
              </strong>
              <small>/{material.unit}</small>
            </div>

            <div className="comparison-stat">
              <span>Highest Price</span>
              <strong>
                {highestPrice !== null
                  ? `₹${highestPrice.toLocaleString("en-IN")}`
                  : "—"}
              </strong>
              <small>/{material.unit}</small>
            </div>

            <div className="comparison-stat">
              <span>Suppliers</span>
              <strong>{listings.length}</strong>
              <small>available</small>
            </div>
          </div>

          <div className="comparison-table-card">
            <div className="comparison-table-header">
              <div>
                <h2>Supplier Comparison</h2>
                <p>Prices are sorted from lowest to highest.</p>
              </div>

              <span className="comparison-updated">
                Database prices
              </span>
            </div>

            {listings.length > 0 ? (
              <div className="comparison-table-wrapper">
                <table className="comparison-table">
                  <thead>
                    <tr>
                      <th>Supplier</th>
                      <th>Location</th>
                      <th>Rating</th>
                      <th>Stock</th>
                      <th>Updated</th>
                      <th>Price</th>
                      <th></th>
                    </tr>
                  </thead>

                  <tbody>
                    {listings.map((item, index) => (
                      <tr
                        key={item.supplier.id}
                        className={
                          index === 0
                            ? "comparison-lowest-row"
                            : ""
                        }
                      >
                        <td>
                          <div className="table-supplier">
                            <strong>{item.supplier.businessName}</strong>

                            {item.supplier.verified && (
                              <span className="verified-tag">
                                ✓ Verified
                              </span>
                            )}

                            {index === 0 && (
                              <span className="lowest-badge-inline">
                                Lowest
                              </span>
                            )}
                          </div>
                        </td>

                        <td>{item.supplier.location}</td>

                        <td>★ {item.supplier.rating}</td>

                        <td>
                          <span
                            className={
                              item.stockStatus === "In Stock"
                                ? "stock-in"
                                : item.stockStatus === "Limited Stock"
                                  ? "stock-limited"
                                  : "stock-out"
                            }
                          >
                            {item.stockStatus}
                          </span>
                        </td>

                        <td>{item.updatedAt}</td>

                        <td>
                          <strong className="table-price">
                            ₹{item.price.toLocaleString("en-IN")}
                          </strong>
                          <small>/{item.unit}</small>
                        </td>

                        <td>
                          <Link
                            to={`/suppliers/${item.supplier.id}`}
                            className="table-view-button"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="no-results">
                <h3>No supplier listings available</h3>
                <p>
                  There are currently no prices available for this material.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default PriceComparison;
