import { motion } from "framer-motion";
import { ArrowRight, BarChart3, Building2, CheckCircle2, Clock, FileUp, GraduationCap, Printer, QrCode, ShieldCheck, Star } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  ["PDF Uploads", "Drag, preview, price, and submit print-ready files."],
  ["Smart Slots", "Two-hour lead time with live low, medium, and heavy load labels."],
  ["Shop Queue", "Owners see hourly pressure, pending work, and completion load."],
  ["Privacy Cleanup", "Files are deleted after completion or scheduled expiry."]
];

export default function Landing() {
  return (
    <div className="min-h-screen text-ink">
      <section className="relative overflow-hidden text-ink">
        <div className="absolute inset-0 bg-white/25 backdrop-blur-sm" />
        <div className="relative mx-auto grid min-h-[88vh] max-w-7xl items-center px-4 py-16">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/50 px-4 py-2 text-sm font-bold backdrop-blur">
              <Printer size={18} /> College printing without the queue
            </div>
            <img src="/skip-the-queue-logo.png" alt="Skip the Queue" className="max-h-52 w-auto object-contain" />
            <p className="mt-5 max-w-2xl text-lg text-black/70 md:text-xl">
              A digital printing portal where students upload PDFs, book pickup slots, pay securely, and shops manage every token in a real-time queue.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="btn bg-black text-white hover:bg-zinc-800" to="/login">Student Portal <ArrowRight size={18} /></Link>
              <Link className="btn bg-black text-white hover:bg-zinc-800" to="/shop/login">Shop Owner Portal</Link>
              <Link className="btn bg-black text-white hover:bg-zinc-800" to="/admin/login">Admin</Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-12 md:grid-cols-3">
        {[
          [GraduationCap, "For Students", "No crowding, no lost files, no repeated shop visits."],
          [Building2, "For Shops", "A clear queue with workload pressure and order actions."],
          [ShieldCheck, "For Colleges", "Cleaner operations, privacy controls, and analytics."]
        ].map(([Icon, title, copy]) => (
          <div key={title} className="rounded-lg bg-white p-6 shadow-sm">
            <Icon className="text-black" />
            <h2 className="mt-4 text-xl font-black">{title}</h2>
            <p className="mt-2 text-black/65">{copy}</p>
          </div>
        ))}
      </section>

      <section className="bg-white py-12">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-black">How It Works</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {[
              [FileUp, "Upload PDFs", "Students add files and print settings."],
              [Clock, "Pick Slot", "Available slots adjust with workload."],
              [QrCode, "Get Token", "Payment creates a token and QR receipt."],
              [CheckCircle2, "Collect Order", "Shop prints, marks ready, and verifies pickup."]
            ].map(([Icon, title, copy]) => (
              <div key={title} className="rounded-lg border border-black/10 bg-white p-5">
                <Icon className="text-black" />
                <h3 className="mt-4 font-black">{title}</h3>
                <p className="mt-2 text-sm text-black/60">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-12 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-black">Dashboard Mockups</h2>
          <p className="mt-3 text-black/65">The product separates student, shop, and admin workflows so each user sees only what they need.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-white p-5 text-ink shadow-glow">
            <p className="text-sm text-black/60">Student View</p>
            <p className="mt-2 text-2xl font-black">Token A12</p>
            <p className="mt-3 rounded-md bg-white/50 p-3 text-sm">Ready in 120 mins - Pickup 2:00 PM</p>
          </div>
          <div className="rounded-lg bg-white p-5 shadow-sm">
            <p className="text-sm text-black/55">Shop Queue</p>
            <p className="mt-2 text-2xl font-black text-black">9-10 AM</p>
            <p className="mt-3 rounded-md bg-yellow-100 p-3 text-sm font-bold text-yellow-800">Medium load - 12 orders</p>
          </div>
        </div>
      </section>

      <section className="bg-white py-12 text-ink">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-black">Features</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {features.map(([title, copy]) => (
              <div key={title} className="rounded-lg bg-white p-5">
                <BarChart3 className="text-black" />
                <h3 className="mt-4 font-black">{title}</h3>
                <p className="mt-2 text-sm text-black/65">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-3xl font-black">What Users Say</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["Student", "I can upload before class and just collect with my token."],
            ["Shop Owner", "The workload view makes rush hours manageable."],
            ["Admin", "Approvals and monitoring are finally in one dashboard."]
          ].map(([name, quote]) => (
            <div key={name} className="rounded-lg bg-white p-6 shadow-sm">
              <div className="flex gap-1 text-black">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={16} fill="currentColor" />)}</div>
              <p className="mt-4 text-black/70">"{quote}"</p>
              <p className="mt-4 font-black text-black">{name}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 pb-12">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-6 text-ink shadow-glow">
          <div>
            <h2 className="text-2xl font-black">Ready to skip the queue?</h2>
            <p className="text-black/65">Start with the student portal or manage orders as a shop owner.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="btn bg-black text-white" to="/login">Upload Print Job</Link>
            <Link className="btn bg-black text-white" to="/shop/register">Register Shop</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
