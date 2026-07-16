import { useState } from "react";
import API from "../api";
import { useNavigate, Link } from "react-router-dom";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async () => {
    setLoading(true);
    try {
      const { data } = await API.post("/auth/register", {
        name,
        email,
        password,
      });
      if (data.token) {
        localStorage.setItem("token", data.token);
        navigate("/todos");
      } else {
        setMessage(data.message);
      }
    } catch {
      setMessage("কিছু একটা সমস্যা হয়েছে!");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center relative overflow-hidden">
      {/* Aurora */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-0 left-1/4 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1.5s" }}
        />
      </div>

      <div className="relative w-full max-w-md px-4">
        <div className="bg-gray-900/80 backdrop-blur-xl border border-gray-800 rounded-3xl p-8 shadow-2xl">
          {/* Avatar Generator */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/30 text-3xl font-black">
                {name ? name[0].toUpperCase() : "?"}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-violet-400 rounded-full border-2 border-gray-900 flex items-center justify-center text-xs">
                ✦
              </div>
            </div>
          </div>

          <h1 className="text-2xl font-black text-center text-white mb-1">
            Create Account
          </h1>
          <p className="text-gray-500 text-center text-sm mb-8">
            নতুন account বানাও
          </p>

          {/* Name */}
          <div className="relative mb-4">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
              👤
            </span>
            <input
              className="w-full bg-gray-800/50 border border-gray-700 focus:border-violet-500 pl-10 pr-4 py-3.5 rounded-2xl outline-none transition-all text-white placeholder-gray-600 text-sm"
              placeholder="তোমার নাম"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Email */}
          <div className="relative mb-4">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
              ✉
            </span>
            <input
              className="w-full bg-gray-800/50 border border-gray-700 focus:border-violet-500 pl-10 pr-4 py-3.5 rounded-2xl outline-none transition-all text-white placeholder-gray-600 text-sm"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Password */}
          <div className="relative mb-6">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
              🔒
            </span>
            <input
              className="w-full bg-gray-800/50 border border-gray-700 focus:border-violet-500 pl-10 pr-4 py-3.5 rounded-2xl outline-none transition-all text-white placeholder-gray-600 text-sm"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleRegister()}
            />
          </div>

          {message && (
            <div className="mb-4 bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-2xl">
              ⚠️ {message}
            </div>
          )}

          <button
            onClick={handleRegister}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 py-3.5 rounded-2xl font-bold text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-violet-500/25 disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Account →"}
          </button>

          <p className="text-center text-gray-500 text-sm mt-6">
            Account আছে?{" "}
            <Link
              to="/login"
              className="text-violet-400 hover:text-violet-300 font-medium"
            >
              Login করো
            </Link>
          </p>
        </div>

        <p className="text-center text-gray-700 text-xs mt-6">
          ✦ Secure & Private
        </p>
      </div>
    </div>
  );
}

export default Register;
