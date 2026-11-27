import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import suppliers from "../data/suppliers";
import materials from "../data/materials";

function AddMaterial() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const supplierProfiles = JSON.parse(
    localStorage.getItem("supplierProfiles") || "[]"
  );

  const supplier =
    supplierProfiles.find(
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

  const [materialId, setMaterialId] = useState("");
  const [price, setPrice] = useState("");
  const [stockStatus, setStockStatus] = useState("In Stock");
  const [error, setError] = useState("");

  const savedListings = JSON.parse(
    localStorage.getItem(
      `supplierListings_${supplier.id}`
    ) || "null"
  );

  const currentListings =
    savedListings || supplier.materials || [];

  const availableMaterials = materials.filter(
    (material) =>
      !currentListings.some(
        (listing) =>
          listing.materialId === material.id
      )
  );

  const selectedMaterial = materials.find(
    (material) =>
      material.id === Number(materialId)
  );

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!materialId || !price) {
      setError(
        "Please select a material and enter a price."
      );
      return;
    }

    if (Number(price) <= 0) {
      setError("Price must be greater than 0.");
      return;
    }

    if (!selectedMaterial) {
      setError("Please select a valid material.");
      return;
    }

    const newListing = {
      materialId: selectedMaterial.id,
      price: Number(price),
      unit: selectedMaterial.unit,
      stockStatus,
      updatedAt: new Date().toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      ),
    };

    const updatedListings = [
      ...currentListings,
      newListing,
    ];

    localStorage.setItem(
      `supplierListings_${supplier.id}`,
      JSON.stringify(updatedListings)
    );

    navigate("/supplier-dashboard");
  };

  return (
    <main className="add-material-page">
      <section className="add-material-header">
        <div className="container">
          <Link
            to="/supplier-dashboard"
            className="back-link"
          >
            ← Back to Supplier Dashboard
          </Link>

          <div className="add-material-heading">
            <span className="page-label">
              SUPPLIER MATERIALS
            </span>

            <h1>Add Material</h1>

            <p>
              Add a construction material to your supplier
              listings with its current price and stock
              status.
            </p>
          </div>
        </div>
      </section>

      <section className="add-material-content">
        <div className="container">
          <div className="add-material-layout">

            <div className="add-material-card">
              <div className="add-material-card-heading">
                <div>
                  <span className="page-label">
                    NEW LISTING
                  </span>

                  <h2>Material Details</h2>

                  <p>
                    Provide the current price and
                    availability for this material.
                  </p>
                </div>
              </div>

              {error && (
                <div className="auth-error">
                  {error}
                </div>
              )}

              {availableMaterials.length > 0 ? (
                <form
                  onSubmit={handleSubmit}
                  className="add-material-form"
                >
                  <div className="form-field">
                    <label htmlFor="material">
                      Material
                    </label>

                    <select
                      id="material"
                      value={materialId}
                      onChange={(event) => {
                        setMaterialId(
                          event.target.value
                        );
                        setError("");
                      }}
                      required
                    >
                      <option value="">
                        Select a material
                      </option>

                      {availableMaterials.map(
                        (material) => (
                          <option
                            key={material.id}
                            value={material.id}
                          >
                            {material.name}
                          </option>
                        )
                      )}
                    </select>

                    {selectedMaterial && (
                      <small className="add-material-unit">
                        Unit: per{" "}
                        {selectedMaterial.unit}
                      </small>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="price">
                      Supplier Price
                    </label>

                    <div className="add-material-price-input">
                      <span>₹</span>

                      <input
                        id="price"
                        type="number"
                        min="0"
                        placeholder="Enter price"
                        value={price}
                        onChange={(event) => {
                          setPrice(
                            event.target.value
                          );
                          setError("");
                        }}
                        required
                      />

                      {selectedMaterial && (
                        <small>
                          /{selectedMaterial.unit}
                        </small>
                      )}
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="stock">
                      Stock Status
                    </label>

                    <select
                      id="stock"
                      value={stockStatus}
                      onChange={(event) =>
                        setStockStatus(
                          event.target.value
                        )
                      }
                    >
                      <option value="In Stock">
                        In Stock
                      </option>

                      <option value="Limited Stock">
                        Limited Stock
                      </option>

                      <option value="Out of Stock">
                        Out of Stock
                      </option>
                    </select>
                  </div>

                  <div className="add-material-form-actions">
                    <Link
                      to="/supplier-dashboard"
                      className="btn btn-secondary"
                    >
                      Cancel
                    </Link>

                    <button
                      type="submit"
                      className="btn btn-primary"
                    >
                      Add Material
                    </button>
                  </div>
                </form>
              ) : (
                <div className="add-material-empty">
                  <div className="add-material-empty-icon">
                    ✓
                  </div>

                  <h2>
                    All materials are already listed
                  </h2>

                  <p>
                    There are no additional materials
                    available to add from the current
                    catalog.
                  </p>

                  <Link
                    to="/supplier-dashboard"
                    className="btn btn-primary"
                  >
                    Back to Dashboard
                  </Link>
                </div>
              )}
            </div>

            <aside className="add-material-info">
              <div className="add-material-info-card">
                <span className="page-label">
                  LISTING GUIDE
                </span>

                <h3>Keep your listing updated</h3>

                <p>
                  Customers use your material price and
                  stock information when comparing
                  suppliers.
                </p>

                <div className="add-material-tip">
                  <strong>Price</strong>
                  <span>
                    Enter your current selling price.
                  </span>
                </div>

                <div className="add-material-tip">
                  <strong>Stock</strong>
                  <span>
                    Keep availability updated for
                    customers.
                  </span>
                </div>

                <div className="add-material-tip">
                  <strong>Updates</strong>
                  <span>
                    Your listing will show the latest
                    update date.
                  </span>
                </div>
              </div>
            </aside>

          </div>
        </div>
      </section>
    </main>
  );
}

export default AddMaterial;