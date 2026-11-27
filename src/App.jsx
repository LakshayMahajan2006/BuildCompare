import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import "./App.css";
import Materials from "./pages/Materials";
import MaterialDetails from "./pages/MaterialDetails";
import PriceComparison from "./pages/PriceComparison";
import SupplierProfile from "./pages/SupplierProfile";
import Inquiry from "./pages/Inquiry";
import Register from "./pages/Register";
import Suppliers from "./pages/Suppliers";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import SupplierDashboard from "./pages/SupplierDashboard";
import AddMaterial from "./pages/AddMaterial";

function App() {
  return (
    <div className="app">
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/materials" element={<Materials />} />

        <Route
          path="/materials/:id"
          element={<MaterialDetails />}
        />

        <Route
          path="/compare/:id"
          element={<PriceComparison />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/suppliers/:id"
          element={<SupplierProfile />}
        />

        <Route
          path="/inquiry/:id"
          element={<Inquiry />}
        />

        <Route
          path="/suppliers"
          element={<Suppliers />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/supplier-dashboard"
          element={<SupplierDashboard />}
        />

        <Route
          path="/supplier/materials/add"
          element={<AddMaterial />}
        />

        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

      </Routes>

      <footer className="footer">
        <div className="container footer-content">
          <div>
            <strong>BuildCompare</strong>
            <p>Construction Material Price Comparison Portal</p>
          </div>

          <p>© 2026 BuildCompare. Internship Project.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;