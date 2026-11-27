import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="container navbar-content">
        <Link to="/" className="logo">
          BuildCompare
        </Link>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/materials">Materials</Link>
          <Link to="/suppliers">Suppliers</Link>

          {!user ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          ) : (
            <>
              {user.role === "Admin" ? (
                <Link to="/admin-dashboard">
                  Admin Dashboard
                </Link>
              ) : user.role === "Supplier" ? (
                <Link to="/supplier-dashboard">
                  Supplier Dashboard
                </Link>
              ) : (
                <Link to="/dashboard">
                  Dashboard
                </Link>
              )}

              <button
                type="button"
                className="nav-logout"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;