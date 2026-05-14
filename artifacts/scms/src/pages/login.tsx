import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Layers, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

const DEMO_CREDENTIALS = {
  admin: { email: "admin@scms.com", password: "admin123" },
  dealer: { email: "dealer1@scms.com", password: "dealer123" },
  client: { email: "client1@scms.com", password: "client123" },
};

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"admin" | "dealer" | "client" | null>(null);

  const fillDemo = (role: "admin" | "dealer" | "client") => {
    setSelectedRole(role);
    setEmail(DEMO_CREDENTIALS[role].email);
    setPassword(DEMO_CREDENTIALS[role].password);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
    } catch {
      setError("Invalid email or password. Try a demo account below.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(215,35%,13%)] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-[hsl(199,89%,48%)] flex items-center justify-center">
              <Layers size={20} className="text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-lg leading-tight">SCMS</div>
              <div className="text-[hsl(210,20%,55%)] text-xs">Supply Chain Management System</div>
            </div>
          </div>

          <h1 className="text-white text-2xl font-bold mb-1">Welcome back</h1>
          <p className="text-[hsl(210,20%,55%)] text-sm mb-6">Sign in to access your dashboard</p>

          {/* Demo accounts */}
          <div className="mb-5">
            <p className="text-[hsl(210,20%,50%)] text-xs mb-2 uppercase tracking-wide font-medium">Quick access</p>
            <div className="grid grid-cols-3 gap-2">
              {(["admin", "dealer", "client"] as const).map((role) => (
                <button
                  key={role}
                  onClick={() => fillDemo(role)}
                  className={`py-2 px-3 rounded-md text-xs font-medium border transition-all ${
                    selectedRole === role
                      ? "bg-[hsl(199,89%,48%)] border-[hsl(199,89%,48%)] text-white"
                      : "border-[hsl(215,30%,28%)] text-[hsl(210,20%,65%)] hover:border-[hsl(199,89%,48%)] hover:text-white bg-[hsl(215,30%,18%)]"
                  }`}
                >
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-[hsl(210,20%,65%)] text-xs mb-1.5 block">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full bg-[hsl(215,30%,18%)] border border-[hsl(215,30%,28%)] text-white rounded-md px-3 py-2.5 text-sm placeholder:text-[hsl(210,20%,40%)] focus:outline-none focus:border-[hsl(199,89%,48%)] focus:ring-1 focus:ring-[hsl(199,89%,48%)] transition-colors"
              />
            </div>
            <div>
              <label className="text-[hsl(210,20%,65%)] text-xs mb-1.5 block">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-[hsl(215,30%,18%)] border border-[hsl(215,30%,28%)] text-white rounded-md px-3 py-2.5 text-sm placeholder:text-[hsl(210,20%,40%)] focus:outline-none focus:border-[hsl(199,89%,48%)] focus:ring-1 focus:ring-[hsl(199,89%,48%)] transition-colors"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 p-2.5 bg-[hsl(0,75%,45%)]/10 border border-[hsl(0,75%,45%)]/30 rounded-md">
                <AlertCircle size={14} className="text-[hsl(0,75%,65%)] mt-0.5 flex-shrink-0" />
                <p className="text-[hsl(0,75%,65%)] text-xs">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[hsl(199,89%,48%)] hover:bg-[hsl(199,89%,43%)] text-white font-medium py-2.5 rounded-md text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
