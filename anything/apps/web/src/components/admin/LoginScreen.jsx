import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shield, Eye, EyeOff, Mail, Lock, AlertTriangle } from "lucide-react";
import { Toaster } from "sonner";
import { getCredentials, setSession } from "@/utils/adminAuth";

export function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    await new Promise((r) => setTimeout(r, 700)); // simulate check

    const creds = getCredentials();
    if (
      email.trim().toLowerCase() === creds.email.toLowerCase() &&
      password === creds.password
    ) {
      setSession({ email, loggedAt: new Date().toISOString() });
      onLogin();
    } else {
      setError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 flex items-center justify-center p-4">
      {/* Background circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.6 }}
        className="relative w-full max-w-md"
      >
        {/* Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          {/* Icon */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-blue-500/30">
              <Shield size={40} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">لوحة إدارة المنصة</h1>
            <p className="text-blue-300 text-sm mt-1">
              يرجى تسجيل الدخول للمتابعة
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-blue-200 mb-2">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@school.com"
                  className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3.5 pr-11 text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white/15 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-blue-200 mb-2">
                كلمة المرور
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3.5 pr-11 pl-11 text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white/15 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2 bg-red-500/20 border border-red-500/30 rounded-xl px-4 py-3"
                >
                  <AlertTriangle
                    size={16}
                    className="text-red-400 flex-shrink-0"
                  />
                  <p className="text-red-300 text-sm">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-2xl font-bold text-base hover:shadow-xl hover:shadow-blue-500/30 transition-all disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  جاري التحقق...
                </>
              ) : (
                <>
                  <Shield size={20} />
                  دخول لوحة الإدارة
                </>
              )}
            </button>
          </form>

          {/* Hint */}
          <div className="mt-6 p-4 bg-white/5 rounded-2xl border border-white/10">
            <p className="text-xs text-gray-400 text-center leading-relaxed">
              🔐 بيانات الدخول الافتراضية:
              <br />
              <span className="text-blue-300 font-mono">admin@school.com</span>
              <br />
              <span className="text-blue-300 font-mono">School@2024#Admin</span>
            </p>
          </div>

          <p className="text-center mt-4">
            <a
              href="/register"
              className="text-xs text-blue-400 hover:text-blue-300 underline"
            >
              ← صفحة تسجيل الطلاب
            </a>
          </p>
        </div>
      </motion.div>

      <Toaster position="top-center" richColors />
    </div>
  );
}
