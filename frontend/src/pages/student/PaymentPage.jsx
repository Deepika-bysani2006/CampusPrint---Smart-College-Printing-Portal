import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/client.js";
import { Shell } from "../../components/Layout.jsx";

const today = new Date().toISOString().slice(0, 10);

export default function PaymentPage() {
  const navigate = useNavigate();
  const checkout = JSON.parse(sessionStorage.getItem("campusprint_checkout") || "{}");
  const [slots, setSlots] = useState([]);
  const [slot, setSlot] = useState("");
  const [shops, setShops] = useState([]);
  const [shopId, setShopId] = useState(checkout.shopId || "");
  const [order, setOrder] = useState(null);
  const [paymentMode, setPaymentMode] = useState("online");
  const [slotDate, setSlotDate] = useState(today);

  useEffect(() => {
    api.get("/shops/approved").then(({ data }) => {
      setShops(data.shops);
      if (!shopId && data.shops[0]?._id) setShopId(data.shops[0]._id);
    });
  }, []);

  useEffect(() => {
    if (!shopId) return;
    api.get(`/slots/${shopId}?date=${slotDate}`).then(({ data }) => setSlots(data.slots)).catch(() => setSlots([]));
    setSlot("");
  }, [shopId, slotDate]);

  async function payAndCreate() {
    try {
      let paymentId;
      if (paymentMode === "online") {
        const { data } = await api.post("/payments/razorpay/order", { amount: checkout.quote.totalAmount, metadata: checkout });
        paymentId = data.payment._id;
      }
      const { data } = await api.post("/orders", { shopId, files: checkout.files, options: checkout.options, pickupSlotStart: slot, paymentMode, paymentId });
      setOrder(data.order);
      toast.success("Order created");
    } catch (error) {
      toast.error(error.response?.data?.message || "Payment/order failed");
    }
  }

  return (
    <Shell role="student">
      <h1 className="text-3xl font-black">Payment & Token</h1>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="glass rounded-lg p-5">
          <p className="text-sm text-black/60 dark:text-white/60">Amount payable</p>
          <p className="text-5xl font-black text-campus">Rs {checkout.quote?.totalAmount || 0}</p>
          <select className="input mt-5" value={shopId} onChange={(e) => setShopId(e.target.value)}>
            <option value="">Select print shop</option>
            {shops.map((shop) => <option key={shop._id} value={shop._id}>{shop.shopName} - {shop.location}</option>)}
          </select>
          <div className="mt-4">
            <label className="text-sm font-bold text-black/60 dark:text-white/60">Pickup date</label>
            <input className="input mt-2" type="date" min={today} value={slotDate} onChange={(e) => setSlotDate(e.target.value)} />
          </div>
          <div className="mt-4">
            <p className="text-sm font-bold text-black/60 dark:text-white/60">Available pickup slots</p>
            <div className="mt-2 grid max-h-80 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {slots.length === 0 && (
                <div className="rounded-md border border-dashed border-black/20 p-3 text-sm text-black/60 dark:border-white/20 dark:text-white/60">
                  No slots available for this date. Try the next working day.
                </div>
              )}
              {slots.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  disabled={item.disabled}
                  onClick={() => setSlot(item.start)}
                  className={`rounded-md border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    slot === item.start
                      ? "border-campus bg-campus text-white"
                      : "border-black/10 bg-white hover:border-campus dark:border-white/10 dark:bg-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black">{item.label}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-black uppercase ${loadClass(item.pressure?.color, slot === item.start)}`}>
                      {item.disabled ? "full" : item.pressure?.label || "low"}
                    </span>
                  </div>
                  <p className={`mt-2 text-xs ${slot === item.start ? "text-white/80" : "text-black/60 dark:text-white/60"}`}>
                    Ready in {item.estimatedPickupDelayMinutes || 120} mins · {item.workloadPoints}/{item.maxPoints} points
                  </p>
                </button>
              ))}
            </div>
          </div>
          <select className="input mt-3" value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
            <option value="online">Razorpay Online</option>
            <option value="offline">Pay at Shop</option>
          </select>
          <button className="btn-primary mt-4 w-full" onClick={payAndCreate} disabled={!slot}>Confirm Order</button>
        </div>
        {order && (
          <div className="rounded-lg bg-white p-5 text-center shadow-sm dark:bg-white/5">
            <p className="text-sm text-black/60 dark:text-white/60">Your token</p>
            <p className="text-6xl font-black text-berry">{order.token}</p>
            <p className="mt-2">{order.pickupSlot?.label}</p>
            <div className="mx-auto mt-4 w-fit rounded-md bg-white p-3"><QRCodeSVG value={order._id} /></div>
            <button className="btn-soft mt-4" onClick={() => navigate("/student/orders")}>Track Order</button>
          </div>
        )}
      </div>
    </Shell>
  );
}

function loadClass(color, selected) {
  if (selected) return "bg-white/20 text-white";
  if (color === "red") return "bg-red-100 text-red-800";
  if (color === "yellow") return "bg-yellow-100 text-yellow-800";
  return "bg-emerald-100 text-emerald-800";
}
