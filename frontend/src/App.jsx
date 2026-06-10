import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import StudentDashboard from "./pages/student/StudentDashboard.jsx";
import UploadOrder from "./pages/student/UploadOrder.jsx";
import OrderHistory from "./pages/student/OrderHistory.jsx";
import PaymentPage from "./pages/student/PaymentPage.jsx";
import ShopLogin from "./pages/shop/ShopLogin.jsx";
import ShopRegister from "./pages/shop/ShopRegister.jsx";
import ShopDashboard from "./pages/shop/ShopDashboard.jsx";
import AdminLogin from "./pages/admin/AdminLogin.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login role="student" />} />
      <Route path="/shop/login" element={<ShopLogin />} />
      <Route path="/shop/register" element={<ShopRegister />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/student" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/upload" element={<ProtectedRoute role="student"><UploadOrder /></ProtectedRoute>} />
      <Route path="/student/orders" element={<ProtectedRoute role="student"><OrderHistory /></ProtectedRoute>} />
      <Route path="/student/payment" element={<ProtectedRoute role="student"><PaymentPage /></ProtectedRoute>} />
      <Route path="/shop" element={<ProtectedRoute role="shop"><ShopDashboard /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
