
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

const API = "https://buildcompare-backend.onrender.com";

function Inquiry() {
  const { id } = useParams();

  const [supplier, setSupplier] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const currentUser = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const [formData, setFormData] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    phone: currentUser?.phone || "",
    material: "",
    quantity: "",
    message: "",
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        const [supplierResponse, materialsResponse, listingsResponse] =
          await Promise.all([
            fetch(`${API}/api/suppliers`),
            fetch(`${API}/api/materials`),
            fetch(`${API}/api/supplier-listings/${id}`),
          ]);

        if (!supplierResponse.ok) {
          throw new Error("Failed to load supplier.");
        }

        const supplierResult = await supplierResponse.json();

        const materialResult = materialsResponse.ok
          ? await materialsResponse.json()
          : [];

        const listingResult = listingsResponse.ok
          ? await listingsResponse.json()
          : [];

        const getArray = (result, key) => {
          if (Array.isArray(result)) return result;
          if (Array.isArray(result[key])) return result[key];
          if (Array.isArray(result.data)) return result.data;

          return Object.values(result).find(Array.isArray) || [];
        };

        const supplierData = getArray(supplierResult, "suppliers");
        const materialData = getArray(materialResult, "materials");
        const listingData = getArray(listingResult, "listings");

        const foundSupplier = supplierData.find(
          (item) => Number(item.id) === Number(id)
        );

        if (!foundSupplier) {
          setSupplier(null);
          return;
        }

        setSupplier(foundSupplier);

        const supplierMaterials = listingData.map((listing) => {
          const material = materialData.find(
            (item) => Number(item.id) === Number(listing.material_id)
          );

          return {
            ...listing,
            materialId: listing.material_id,
            materialName: material?.name || listing.material_name,
            unit: material?.unit || listing.unit || "",
          };
        });

        setMaterials(supplierMaterials);

        if (supplierMaterials.length > 0) {
          setFormData((previous) => ({
            ...previous,
            material: String(supplierMaterials[0].materialId),
          }));
        }
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!currentUser?.id) {
      setError("Please log in before sending an inquiry.");
      return;
    }

    if (!formData.material) {
      setError("Please select a material.");
      return;
    }

    try {
      const response = await fetch(`${API}/api/inquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerId: currentUser.id,
          supplierId: supplier.id,
          materialId: Number(formData.material),
          customerName: formData.name,
          customerEmail: formData.email,
          customerPhone: formData.phone,
          quantity: formData.quantity,
          message: formData.message,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to submit inquiry.");
      }

      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Unable to send inquiry. Please try again.");
    }
  };

  if (loading) {
    return (
      <main className="page-placeholder">
        <div className="container">
          <h1>Loading supplier...</h1>
        </div>
      </main>
    );
  }

  if (!supplier) {
    return (
      <main className="page-placeholder">
        <div className="container">
          <h1>Supplier Not Found</h1>
          <p>{error || "The requested supplier could not be found."}</p>

          <Link to="/suppliers" className="btn btn-primary">
            Back to Suppliers
          </Link>
        </div>
      </main>
    );
  }

  if (submitted) {
    return (
      <main className="inquiry-page">
        <section className="inquiry-success">
          <div className="container">
            <div className="success-card">
              <div className="success-icon">✓</div>

              <span className="page-label">INQUIRY SENT</span>

              <h1>Your inquiry has been submitted.</h1>

              <p>
                Your inquiry has been sent to{" "}
                <strong>{supplier.name}</strong>. The supplier can review
                your request and respond to you.
              </p>

              <div className="success-actions">
                <Link
                  to={`/suppliers/${supplier.id}`}
                  className="btn btn-primary"
                >
                  Back to Supplier
                </Link>

                <Link to="/materials" className="btn btn-secondary">
                  Explore Materials
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="inquiry-page">
      <section className="inquiry-header">
        <div className="container">
          <Link
            to={`/suppliers/${supplier.id}`}
            className="back-link"
          >
            ← Back to Supplier
          </Link>

          <span className="page-label">SUPPLIER INQUIRY</span>

          <h1>Send an Inquiry</h1>

          <p>
            Contact <strong>{supplier.name}</strong> about your construction
            material requirements.
          </p>
        </div>
      </section>

      <section className="inquiry-content">
        <div className="container">
          <div className="inquiry-layout">
            <div className="inquiry-form-card">
              <div className="form-card-heading">
                <h2>Inquiry Details</h2>
                <p>
                  Provide your requirements so the supplier can respond
                  with relevant information.
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="name">Full Name</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Enter your name"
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
                    <label htmlFor="material">Material Required</label>
                    <select
                      id="material"
                      name="material"
                      value={formData.material}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select material</option>
                      {materials.map((material) => (
                        <option
                          key={material.materialId}
                          value={material.materialId}
                        >
                          {material.materialName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="quantity">Quantity</label>
                    <input
                      id="quantity"
                      name="quantity"
                      type="text"
                      placeholder="e.g. 100 bags"
                      value={formData.quantity}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-field form-field-full">
                    <label htmlFor="message">Message</label>
                    <textarea
                      id="message"
                      name="message"
                      rows="5"
                      placeholder="Describe your requirement..."
                      value={formData.message}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {error && (
                  <p style={{ color: "red", marginTop: "15px" }}>
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn btn-primary inquiry-submit"
                >
                  Send Inquiry
                </button>
              </form>
            </div>

            <aside className="inquiry-supplier-card">
              <span className="page-label">SUPPLIER</span>

              <div className="inquiry-supplier-avatar">
                {supplier.name?.charAt(0) || "S"}
              </div>

              <h2>{supplier.name}</h2>

              {supplier.verified && (
                <span className="verified-tag">✓ Verified Supplier</span>
              )}

              <p className="inquiry-location">
                📍 Delhi NCR
              </p>

              <div className="inquiry-rating">
                <strong>★ New</strong>
                <span>Supplier Rating</span>
              </div>

              <div className="inquiry-info">
                <div>
                  <span>Contact</span>
                  <strong>{supplier.email || "Not available"}</strong>
                </div>

                <div>
                  <span>Materials Listed</span>
                  <strong>{materials.length}</strong>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Inquiry;
