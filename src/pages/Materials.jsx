
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

function Materials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [proximity, setProximity] = useState("All");

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const materialResponse = await fetch(
          "https://buildcompare-backend.onrender.com/api/materials"
        );

        const materialData = await materialResponse.json();

        if (!materialResponse.ok || !materialData.success) {
          throw new Error("Failed to load materials.");
        }

        const supplierResponse = await fetch(
          "https://buildcompare-backend.onrender.com/api/suppliers"
        );

        const supplierData = await supplierResponse.json();

        if (!supplierResponse.ok || !supplierData.success) {
          throw new Error("Failed to load suppliers.");
        }

        const listingResponses = await Promise.all(
          supplierData.suppliers.map((supplier) =>
            fetch(
              `https://buildcompare-backend.onrender.com/api/supplier-listings/${supplier.id}`
            ).then((response) => response.json())
          )
        );

        const allListings = listingResponses.flatMap(
          (data) => data.listings || []
        );

        const updatedMaterials = materialData.materials.map(
          (material) => {
            const matchingListings = allListings.filter(
              (listing) =>
                Number(listing.material_id) ===
                Number(material.id)
            );

            const availablePrices = matchingListings
              .filter(
                (listing) =>
                  listing.stock_status !== "Out of Stock"
              )
              .map((listing) => Number(listing.price));

            return {
              ...material,
              price:
                availablePrices.length > 0
                  ? Math.min(...availablePrices)
                  : 0,
              suppliers: matchingListings.length,
              location: "NCR",
            };
          }
        );

        setMaterials(updatedMaterials);
      } catch {
        setError(
          "Unable to load materials. Please make sure the backend server is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMaterials();
  }, []);

  const categories = [
    "All",
    ...new Set(materials.map((material) => material.category)),
  ];

  const locations = ["All", "NCR"];

  const locationDistances = {
    NCR: 0,
  };

  const filteredMaterials = useMemo(() => {
    let result = materials.filter((material) => {
      const matchesSearch =
        material.name.toLowerCase().includes(search.toLowerCase()) ||
        material.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || material.category === category;

      const matchesLocation =
        location === "All" || material.location === location;

      const matchesMinPrice =
        minPrice === "" || material.price >= Number(minPrice);

      const matchesMaxPrice =
        maxPrice === "" || material.price <= Number(maxPrice);

      const distance = locationDistances[material.location] ?? 999;

      const matchesProximity =
        proximity === "All" ||
        (proximity === "10" && distance <= 10) ||
        (proximity === "25" && distance <= 25) ||
        (proximity === "50" && distance <= 50);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesLocation &&
        matchesMinPrice &&
        matchesMaxPrice &&
        matchesProximity
      );
    });

    if (sortBy === "low") {
      result = [...result].sort((a, b) => a.price - b.price);
    }

    if (sortBy === "high") {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    if (sortBy === "name") {
      result = [...result].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    if (sortBy === "nearby") {
      result = [...result].sort(
        (a, b) =>
          (locationDistances[a.location] ?? 999) -
          (locationDistances[b.location] ?? 999)
      );
    }

    return result;
  }, [
    materials,
    search,
    category,
    location,
    minPrice,
    maxPrice,
    sortBy,
    proximity,
    locationDistances,
  ]);

  return (
    <main className="materials-page">
      <section className="materials-header">
        <div className="container">
          <span className="page-label">MATERIAL DIRECTORY</span>

          <h1>Construction Materials</h1>

          <p>
            Search and compare construction materials from
            suppliers in different locations.
          </p>
        </div>
      </section>

      <section className="materials-content">
        <div className="container">
          <div className="material-filters">
            <div className="search-box">
              <label htmlFor="material-search">
                Search materials
              </label>

              <input
                id="material-search"
                type="text"
                placeholder="Search cement, steel, bricks..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="category-filter">Category</label>

              <select
                id="category-filter"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="location-filter">Location</label>

              <select
                id="location-filter"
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
              <label htmlFor="proximity-filter">Proximity</label>

              <select
                id="proximity-filter"
                value={proximity}
                onChange={(event) => setProximity(event.target.value)}
              >
                <option value="All">Any Distance</option>
                <option value="10">Within 10 km</option>
                <option value="25">Within 25 km</option>
                <option value="50">Within 50 km</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="min-price">Minimum Price</label>

              <input
                id="min-price"
                type="number"
                min="0"
                placeholder="₹ Min"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="max-price">Maximum Price</label>

              <input
                id="max-price"
                type="number"
                min="0"
                placeholder="₹ Max"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="sort-filter">Sort by</label>

              <select
                id="sort-filter"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="default">Default</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="name">Name</option>
                <option value="nearby">Nearest Location</option>
              </select>
            </div>
          </div>

          <div className="materials-result-header">
            <div>
              <h2>Available Materials</h2>

              <p>
                {loading
                  ? "Loading materials..."
                  : `${filteredMaterials.length} materials found`}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="no-results">
              <p>Loading material listings from database...</p>
            </div>
          ) : error ? (
            <div className="no-results">
              <h3>Something went wrong</h3>
              <p>{error}</p>
            </div>
          ) : filteredMaterials.length > 0 ? (
            <div className="materials-grid">
              {filteredMaterials.map((material) => (
                <article className="material-card" key={material.id}>
                  <div className="material-card-top">
                    <span className="material-category">
                      {material.category}
                    </span>

                    <span className="material-location">
                      {material.location}
                    </span>
                  </div>

                  <h3>{material.name}</h3>

                  <p className="material-description">
                    {material.description}
                  </p>

                  <div className="material-price">
                    <span>
                      {material.price > 0
                        ? "Starting from"
                        : "No active price"}
                    </span>

                    <strong>
                      {material.price > 0
                        ? `₹${material.price.toLocaleString("en-IN")}`
                        : "—"}
                    </strong>

                    {material.price > 0 && (
                      <small> / {material.unit}</small>
                    )}
                  </div>

                  <div className="material-card-bottom">
                    <span>{material.suppliers} suppliers</span>

                    <Link
                      to={`/materials/${material.id}`}
                      className="material-button"
                    >
                      View Details
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="no-results">
              <h3>No materials found</h3>

              <p>Try changing your search or filter options.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Materials;
