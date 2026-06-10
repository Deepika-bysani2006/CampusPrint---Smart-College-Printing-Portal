import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";

export default function AdminLogin() {
  const [form, setForm] = useState({ email: "", password: "" });
  const { login } = useAuth();
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault();
    try {
      const { data } = await api.post("/auth/admin/login", form);
      login(data);
      navigate("/admin");
    } catch (error) {
      toast.error(error.response?.data?.message || "Admin login failed");
    }
  }
  async function demoLogin() {
    const { data } = await api.post("/auth/demo", { role: "admin" });
    login(data);
    navigate("/admin");
  }
  return (
    <div className="grid min-h-screen place-items-center bg-[#f7f5f1] px-4">
      <form onSubmit={submit} className="glass w-full max-w-md rounded-lg p-6 shadow-glow">
        <h1 className="text-3xl font-black text-berry">Admin Panel</h1>
        <input className="input mt-6" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="input mt-3" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button className="btn-primary mt-4 w-full">Login</button>
        <button className="btn-soft mt-3 w-full" type="button" onClick={demoLogin}>Enter Demo Admin Panel</button>
      </form>
    </div>
  );
}
