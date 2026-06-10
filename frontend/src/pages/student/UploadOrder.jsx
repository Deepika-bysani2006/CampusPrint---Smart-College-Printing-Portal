import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/client.js";
import { FileDropzone } from "../../components/FileDropzone.jsx";
import { Shell } from "../../components/Layout.jsx";

export default function UploadOrder() {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [settings, setSettings] = useState({ side: "single", color: "bw", copies: 1, slidesPerPage: 1 });
  const [options, setOptions] = useState({ spiralBinding: false, fileBinding: false, stapling: false });
  const [quote, setQuote] = useState(null);
  const [uploading, setUploading] = useState(false);

  const estimatedFiles = useMemo(() => files.map((file) => ({ originalName: file.name, pages: 12, settings })), [files, settings]);

  async function calculate() {
    const { data } = await api.post("/orders/quote", { files: estimatedFiles, options });
    setQuote(data);
  }

  async function continueToPayment() {
    setUploading(true);
    try {
      const body = new FormData();
      files.forEach((file) => body.append("files", file));
      const { data } = await api.post("/uploads/pdfs", body, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("PDFs uploaded successfully");
      sessionStorage.setItem("campusprint_checkout", JSON.stringify({ files: data.files.map((file) => ({ ...file, settings })), options, quote }));
      navigate("/student/payment");
    } catch (error) {
      toast.error(error.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Shell role="student">
      <h1 className="text-3xl font-black">Upload Order</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <FileDropzone files={files} setFiles={setFiles} />
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-lg p-5">
          <h2 className="text-xl font-black">Print Settings</h2>
          <div className="mt-4 grid gap-3">
            <select className="input" value={settings.side} onChange={(e) => setSettings({ ...settings, side: e.target.value })}><option value="single">Single Side</option><option value="double">Double Side</option></select>
            <select className="input" value={settings.color} onChange={(e) => setSettings({ ...settings, color: e.target.value })}><option value="bw">Black & White</option><option value="color">Color Print</option></select>
            <input className="input" type="number" min="1" max="10" value={settings.copies} onChange={(e) => setSettings({ ...settings, copies: Number(e.target.value) })} />
            <select className="input" value={settings.slidesPerPage} onChange={(e) => setSettings({ ...settings, slidesPerPage: Number(e.target.value) })}><option value="1">1 slide/page</option><option value="2">2 slides/page</option><option value="4">4 slides/page</option><option value="6">6 slides/page</option></select>
            {Object.keys(options).map((key) => (
              <label key={key} className="flex items-center justify-between rounded-md bg-white px-3 py-2 text-sm font-semibold dark:bg-white/10">
                {key.replace(/([A-Z])/g, " $1")}
                <input type="checkbox" checked={options[key]} onChange={(event) => setOptions({ ...options, [key]: event.target.checked })} />
              </label>
            ))}
          </div>
          <button className="btn-soft mt-4 w-full" onClick={calculate} disabled={!files.length}>Calculate Cost</button>
          {quote && <div className="mt-4 rounded-md bg-campus p-4 text-white"><p>Total pages: {quote.totalPages}</p><p className="text-2xl font-black">₹{quote.totalAmount}</p><p>Workload points: {quote.workloadPoints}</p></div>}
          <button className="btn-primary mt-4 w-full" disabled={!quote || uploading} onClick={continueToPayment}>{uploading ? "Uploading..." : "Continue to Payment"}</button>
        </motion.div>
      </div>
    </Shell>
  );
}
