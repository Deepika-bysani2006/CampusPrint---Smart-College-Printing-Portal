import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function Shell({ role = "student", children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = role === "student"
    ? [["/student", "Dashboard"], ["/student/upload", "Upload"], ["/student/orders", "Orders"]]
    : role === "shop"
      ? [["/shop", "Dashboard"]]
      : [["/admin", "Dashboard"]];

  return (
    <div className="min-h-screen bg-[#f7f5f1] text-ink dark:bg-[#111122] dark:text-white">
      <header className="sticky top-0 z-20 border-b border-black/10 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-[#111122]/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-black text-campus dark:text-paper">
            <img src="/skip-the-queue-logo.png" alt="Skip the Queue logo" className="h-12 w-auto object-contain" />
          </Link>
          <nav className="hidden items-center gap-2 md:flex">
            {links.map(([href, label]) => (
              <NavLink key={href} to={href} end className={({ isActive }) => `rounded-md px-3 py-2 text-sm font-semibold ${isActive ? "bg-campus text-white" : "hover:bg-black/5 dark:hover:bg-white/10"}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-black/60 dark:text-white/60 sm:inline">{user?.name}</span>
            <button className="btn-soft" onClick={() => { logout(); navigate("/"); }}>Logout</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}

export function MetricCard({ label, value }) {
  return (
    <div className="glass rounded-lg p-5 shadow-glow">
      <p className="text-sm text-black/55 dark:text-white/60">{label}</p>
      <p className="mt-2 text-3xl font-black text-campus dark:text-paper">{value}</p>
    </div>
  );
}

export function StatusPill({ value }) {
  const map = {
    pending: "bg-paper text-ink",
    printing: "bg-lilac text-white",
    printed: "bg-orchid text-white",
    ready: "bg-campus text-white",
    completed: "bg-emerald-600 text-white",
    paid: "bg-emerald-600 text-white",
    failed: "bg-berry text-white"
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${map[value] || "bg-black/10 dark:bg-white/10"}`}>{value}</span>;
}
