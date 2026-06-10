import { useState } from "react";
import toast from "react-hot-toast";
import { api } from "../../api/client.js";

export default function ShopRegister() {
  const [form, setForm] = useState({ shopName: "", ownerName: "", phone: "", collegeName: "", location: "", email: "", password: "" });
  const [images, setImages] = useState([]);
  const [registered, setRegistered] = useState(null);

  async function submit(event) {
    event.preventDefault();
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    images.forEach((image) => body.append("images", image));
    const { data } = await api.post("/shops/register", body, { headers: { "Content-Type": "multipart/form-data" } });
    setRegistered(data);
    toast.success(`Submitted. Your Shop ID is ${data.shopId}`);
  }

  return (
    <div className="min-h-screen bg-[#f7f5f1] px-4 py-10">
      <form onSubmit={submit} className="mx-auto max-w-2xl rounded-lg bg-white p-6 shadow-glow">
        <h1 className="text-3xl font-black text-campus">Shop Registration</h1>
        <p className="mt-2 text-sm text-black/60">Set a password here. After admin approval, use your generated Shop ID or email with this password to open the shop portal.</p>
        {registered && (
          <div className="mt-4 rounded-md bg-campus p-4 text-white">
            <p className="text-sm opacity-80">Registration submitted. Save this Shop ID.</p>
            <p className="text-2xl font-black">{registered.shopId}</p>
            <p className="text-sm opacity-80">Login after admin approval with this Shop ID or your email.</p>
          </div>
        )}
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {Object.keys(form).map((key) => <input key={key} className="input" type={key === "password" ? "password" : "text"} placeholder={key.replace(/([A-Z])/g, " $1")} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />)}
        </div>
        <input className="mt-4" type="file" accept="image/*" multiple onChange={(e) => setImages(Array.from(e.target.files))} />
        <button className="btn-primary mt-5">Submit for Approval</button>
      </form>
    </div>
  );
}
