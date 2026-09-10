import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/SignUp";
import Dashboard from "./pages/Dashboard";
import Categories from "./pages/Categories";
import Products from "./pages/Products";
import RackHierarchyAdmin from "./pages/RackHierarchyAdmin";
import StockMovements from "./pages/StockMovements";
import RackMap from "./pages/RackMap";
import InventorySearch from "./pages/InventorySearch";
import UsersAdmin from "./pages/UsersAdmin";
import AppLayout from "./layouts/AppLayout";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/search" element={<InventorySearch />} />
          <Route path="/rack-map" element={<RackMap />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/products" element={<Products />} />
          <Route path="/stock-movements" element={<StockMovements />} />
          <Route path="/rack-hierarchy" element={<RackHierarchyAdmin />} />
          <Route path="/users" element={<UsersAdmin />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}