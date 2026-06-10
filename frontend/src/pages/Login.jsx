import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { googleLogin } from "../api/firebase.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ name: "", rollNumber: "", collegeName: "", phone: "" });
  const [needsProfile, setNeedsProfile] = useState(false);

  async function signIn() {
    try {
      const idToken = await googleLogin();
      const { data } = await api.post("/auth/firebase", { idToken, role: "student" });
      login(data);
      if (!data.user.profileComplete) setNeedsProfile(true);
      else navigate("/student");
    } catch (error) {
      toast.error(error.response?.data?.message || "Google login failed");
    }
  }

  async function demoSignIn() {
    const { data } = await api.post("/auth/demo", { role: "student" });
    login(data);
    navigate("/student");
  }

  async function saveProfile() {
    const { data } = await api.post("/auth/student/profile", profile);
    login({ token: localStorage.getItem("campusprint_token"), user: data.user });
    navigate("/student");
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#f7f5f1] px-4">
      <div className="glass w-full max-w-md rounded-lg p-6 shadow-glow">
        <h1 className="text-3xl font-black text-campus">Student Portal</h1>
        <p className="mt-2 text-black/60">Google login keeps file ownership and order tracking private.</p>
        {!needsProfile ? (
          <div className="mt-6">
            <button className="btn-primary w-full" onClick={signIn}>Continue with Google</button>
            <button className="btn-soft mt-3 w-full" onClick={demoSignIn}>Enter Demo Student Portal</button>
          </div>
        ) : (
          <div className="mt-6 grid gap-3">
            {Object.keys(profile).map((key) => (
              <input key={key} className="input" placeholder={key.replace(/([A-Z])/g, " $1")} value={profile[key]} onChange={(event) => setProfile({ ...profile, [key]: event.target.value })} />
            ))}
            <button className="btn-primary" onClick={saveProfile}>Save Profile</button>
          </div>
        )}
      </div>
    </div>
  );
}
