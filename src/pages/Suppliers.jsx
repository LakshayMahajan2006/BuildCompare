
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Suppliers() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All");
  const [sortBy, setSortBy] = useState("materials");
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const response = await fetch(
          "https://buildcompare-backend.onrender.com/api/suppliers"
        );
        const data = await response.json();

        if (!data.success) {
          throw new Error("Failed to fetch suppliers");
        }

        const suppliersWithListings = await Promise.all(
          data.suppliers.map(async (supplier) => {
            const listingResponse = await fetch(
              `https://buildcompare-backend.onrender.com/api/supplier-listings/${supplier.id}`
            );
            const listingData = await listingResponse.json();

            return {
              ...supplier,
              id: Number(supplier.id),
              businessName: supplier.name,
              location: "Delhi NCR",
              rating: null,
              verified: Boolean(supplier.verified),
              description: "Construction material supplier registered on BuildCompare.",
              materials: listingData.listings || [],
            };
          })
        );

        setSuppliers(suppliersWithListings);
      } catch (error) {
        console.error("Supplier loading failed:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSuppliers();
  }, []);

  const locations = [
    "All",
    ...new Set(suppliers.map((supplier) => supplier.location)),
  ];

  let filteredSuppliers = suppliers.filter((supplier) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      supplier.businessName.toLowerCase().includes(searchText) ||
      supplier.location.toLowerCase().includes(searchText);

    const matchesLocation =
      location === "All" || supplier.location === location;

    return matchesSearch && matchesLocation;
  });

  if (sortBy === "materials") {
    filteredSuppliers = [...filteredSuppliers].sort(
      (a, b) => b.materials.length - a.materials.length
    );
  }

  if (sortBy === "name") {
    filteredSuppliers = [...filteredSuppliers].sort(
      (a, b) => a.businessName.localeCompare(b.businessName)
    );
  }

  return (
    <main className="suppliers-page">
      <section className="suppliers-header">
        <div className="container">
          <span className="page-label">SUPPLIER DIRECTORY</span>

          <h1>Find Construction Suppliers</h1>

          <p>
            Discover verified suppliers, compare their listings and connect
            with businesses supplying construction materials.
          </p>
        </div>
      </section>

      <section className="suppliers-content">
        <div className="container">
          <div className="supplier-filters">
            <div className="search-box">
              <label htmlFor="supplier-search">Search suppliers</label>

              <input
                id="supplier-search"
                type="text"
                placeholder="Search supplier or location..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="supplier-location">Location</label>

              <select
                id="supplier-location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
              >
                {locations.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="supplier-sort">Sort by</label>

              <select
                id="supplier-sort"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="materials">Materials Listed</option>
                <option value="name">Name</option>
              </select>
            </div>
          </div>

          <div className="suppliers-result-header">
            <div>
              <h2>Available Suppliers</h2>
              <p>{filteredSuppliers.length} suppliers found</p>
            </div>
          </div>

          {loading ? (
            <div className="no-results">
              <h3>Loading suppliers...</h3>
            </div>
          ) : filteredSuppliers.length > 0 ? (
            <div className="suppliers-grid">
              {filteredSuppliers.map((supplier) => (
                <article
                  className="supplier-directory-card"
                  key={supplier.id}
                >
                  <div className="supplier-directory-top">
                    <div className="supplier-directory-avatar">
                      {supplier.businessName.charAt(0)}
                    </div>

                    <div className="supplier-directory-title">
                      <div>
                        <h3>{supplier.businessName}</h3>

                        {supplier.verified && (
                          <span className="verified-tag">
                            ✓ Verified
                          </span>
                        )}
                      </div>

                      <p>📍 {supplier.location}</p>
                    </div>
                  </div>

                  <p className="supplier-directory-description">
                    {supplier.description}
                  </p>

                  <div className="supplier-directory-meta">
                    <div>
                      <span>Rating</span>
                      <strong>New</strong>
                    </div>

                    <div>
                      <span>Materials</span>
                      <strong>{supplier.materials.length}</strong>
                    </div>

                    <div>
                      <span>Status</span>
                      <strong>
                        {supplier.verified ? "Verified" : "Pending"}
                      </strong>
                    </div>
                  </div>

                  <div className="supplier-directory-actions">
                    <Link
                      to={`/suppliers/${supplier.id}`}
                      className="supplier-directory-button"
                    >
                      View Profile
                    </Link>

                    <Link
                      to={`/inquiry/${supplier.id}`}
                      className="supplier-directory-inquiry"
                    >
                      Send Inquiry
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="no-results">
              <h3>No suppliers found</h3>
              <p>Try changing your search or location filter.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Suppliers;