import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";

export default function ShopLogin() {
  const [form, setForm] = useState({ identifier: "", password: "" });
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    try {
      const { data } = await api.post("/auth/shop/login", form);
      login(data);
      navigate("/shop");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    }
  }

  async function demoLogin() {
    const { data } = await api.post("/auth/demo", { role: "shop" });
    login(data);
    navigate("/shop");
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#18172A] px-4 text-white">
      <form onSubmit={submit} className="glass w-full max-w-md rounded-lg p-6">
        <h1 className="text-3xl font-black text-paper">Shop Owner Portal</h1>
        <div className="mt-6 grid gap-3">
          <input className="input" placeholder="Shop ID or email" value={form.identifier} onChange={(e) => setForm({ ...form, identifier: e.target.value })} />
          <input className="input" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <button className="btn-primary">Login</button>
          <button className="btn-soft" type="button" onClick={demoLogin}>Enter Demo Shop Portal</button>
        </div>
        <Link to="/shop/register" className="mt-4 block text-sm font-semibold text-paper">Register a print shop</Link>
      </form>
    </div>
  );
}
