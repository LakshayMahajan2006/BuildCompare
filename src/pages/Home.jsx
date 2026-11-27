import { Link } from "react-router-dom";

function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-text">
            <span className="hero-badge">
              Construction Material Price Comparison
            </span>

            <h1>
              Find the right materials at the right price.
            </h1>

            <p>
              Compare construction material prices from multiple local
              suppliers and make better procurement decisions with confidence.
            </p>

            <div className="hero-actions">
              <Link to="/materials" className="btn btn-primary">
                Explore Materials
              </Link>

              <Link to="/suppliers" className="btn btn-secondary">
                Find Suppliers
              </Link>
            </div>
          </div>

          <div className="hero-card">
            <div className="hero-card-header">
              <div>
                <span className="hero-card-label">PRICE COMPARISON</span>
                <h3>Popular Materials</h3>
              </div>
            </div>

            <div className="material-preview">
              <div>
                <strong>Cement</strong>
                <span>₹420 / bag</span>
              </div>
              <span>3 suppliers</span>
            </div>

            <div className="material-preview">
              <div>
                <strong>TMT Steel</strong>
                <span>₹62,500 / ton</span>
              </div>
              <span>5 suppliers</span>
            </div>

            <div className="material-preview">
              <div>
                <strong>Bricks</strong>
                <span>₹8 / piece</span>
              </div>
              <span>4 suppliers</span>
            </div>

            <Link to="/materials" className="comparison-link">
              View all materials →
            </Link>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <div className="section-heading">
            <span>WHY BUILDCOMPARE</span>
            <h2>
              A simpler way to compare construction material prices.
            </h2>
            <p>
              Search materials, discover suppliers and compare available
              prices from one platform.
            </p>
          </div>

          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon">₹</div>
              <h3>Compare Prices</h3>
              <p>
                Compare prices from multiple suppliers before making a
                procurement decision.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">⌕</div>
              <h3>Find Materials</h3>
              <p>
                Search materials and filter results by location, price and
                supplier.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">✓</div>
              <h3>Discover Suppliers</h3>
              <p>
                View supplier information, available materials and pricing
                details in one place.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="how-section">
        <div className="container">
          <div className="section-heading">
            <span>HOW IT WORKS</span>
            <h2>Compare materials in three simple steps.</h2>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <span>01</span>
              <h3>Search</h3>
              <p>
                Find the construction material you need using the search and
                filter options.
              </p>
            </div>

            <div className="step-card">
              <span>02</span>
              <h3>Compare</h3>
              <p>
                Compare prices, locations and supplier information side by
                side.
              </p>
            </div>

            <div className="step-card">
              <span>03</span>
              <h3>Connect</h3>
              <p>
                Select a supplier and send an inquiry for further discussion.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;