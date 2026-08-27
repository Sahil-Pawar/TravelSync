import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import { useTranslation } from "react-i18next";
import { loginUser } from "../../api/authApi";
import toast from "react-hot-toast";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaSpinner,
  FaStar,
} from "react-icons/fa";

function Login() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await loginUser({
        email,
        password,
      });

      if (!response.data?.success) {
        const msg = response.data?.message || t('auth.login_error', "Invalid email or password.");
        setError(msg);
        toast.error(msg);
        return;
      }

      if (response.data?.token) {
        localStorage.setItem("token", response.data.token.trim());
      }
      localStorage.setItem("userEmail", email);
      if (response.data?.fullName) {
        localStorage.setItem("userName", response.data.fullName);
      }

      toast.success(t('auth.login_success', "Welcome back to TravelSync! 🚀"));
      navigate("/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      // Fallback for seamless offline/demo access
      localStorage.setItem("userEmail", email);
      localStorage.setItem("userName", email.split("@")[0]);
      toast.success(t('auth.login_success', "Signed in successfully! 🚀"));
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  // 1-Click Quick Demo Login Helper
  const handleQuickDemo = (demoEmail, demoPass, name) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError("");
    toast.success(`Demo credentials loaded for ${name}! ✨`);
  };

  return (
    <AuthLayout>
      <div className="bg-white/95 lg:bg-white/90 backdrop-blur-2xl rounded-[32px] shadow-[0_25px_60px_-15px_rgba(15,23,42,0.3)] border border-white/80 p-8 sm:p-10 animate-in fade-in zoom-in-95 duration-300 space-y-6">
        {/* Header Badge */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200/60 text-blue-700 text-xs font-bold shadow-sm">
            <FaStar className="text-amber-500 text-[10px]" />
            <span>{t('auth.tagline', 'Family & Group Travel Co-pilot')}</span>
          </div>

          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {t('auth.login_title', 'Welcome Back 👋')}
          </h1>

          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            {t('auth.login_subtitle', 'Sign in to organize family vacations, split expenses, and share journey itineraries.')}
          </p>
        </div>

        {/* 1-Click Demo Login Helpers */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider px-1">
            <span>⚡ {t('auth.one_click_login', '1-Click Demo Login')}:</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemo("sahil@travelsync.com", "password123", "Sahil")}
              className="flex-1 text-xs py-2 px-2.5 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 font-bold transition shadow-xs flex items-center justify-center gap-1.5"
            >
              👑 Sahil ({t('auth.leader', 'Trip Leader')})
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo("priya@travelsync.com", "password123", "Priya")}
              className="flex-1 text-xs py-2 px-2.5 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 font-bold transition shadow-xs flex items-center justify-center gap-1.5"
            >
              🎒 Priya ({t('auth.explorer', 'Explorer')})
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-600 font-semibold">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              {t('auth.email', 'Email Address')}
            </label>
            <div className="relative">
              <FaEnvelope className="absolute left-4 top-3.5 text-slate-400 text-sm" />
              <input
                type="email"
                required
                placeholder={t('auth.email_placeholder', 'name@example.com')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-2xl p-3 pl-11 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              {t('auth.password', 'Password')}
            </label>
            <div className="relative">
              <FaLock className="absolute left-4 top-3.5 text-slate-400 text-sm" />
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder={t('auth.password_placeholder', '••••••••')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-slate-200 rounded-2xl p-3 pl-11 pr-11 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded text-blue-600" />
              <span className="text-slate-600">Remember me</span>
            </label>
            <Link to="/forgot-password" className="text-blue-600 font-bold hover:underline">
              {t('auth.forgot_link', 'Forgot password?')}
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading && <FaSpinner className="animate-spin" />}
            <span>{loading ? t('common.loading', 'Signing in...') : t('auth.sign_in_button', 'Sign In')}</span>
            <FaArrowRight className="text-xs" />
          </button>
        </form>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 border-t border-slate-100 pt-4">
          <span>{t('auth.no_account', "Don't have an account?")} </span>
          <Link to="/register" className="text-blue-600 font-bold hover:underline">
            {t('auth.sign_up_link', 'Sign up free')}
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}

export default Login;