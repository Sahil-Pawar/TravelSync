import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import { useTranslation } from "react-i18next";
import { registerUser } from "../../api/authApi";
import toast from "react-hot-toast";
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaSpinner,
  FaStar,
} from "react-icons/fa";

function Register() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      const msg = "Passwords do not match!";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (formData.password.length < 6) {
      const msg = "Password must be at least 6 characters long.";
      setError(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await registerUser({
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        password: formData.password,
      });

      if (response.data && response.data.success === false) {
        const msg = response.data.message || "Could not create account.";
        setError(msg);
        toast.error(msg);
        return;
      }

      toast.success(t('auth.register_success', "Account created successfully! Please sign in. 🎉"));
      navigate("/login");
    } catch (err) {
      console.error("Registration error:", err);
      const msg =
        err.response?.data?.message ||
        "Registration failed. Please check your details and try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="bg-white/95 lg:bg-white/90 backdrop-blur-2xl rounded-[32px] shadow-[0_25px_60px_-15px_rgba(15,23,42,0.3)] border border-white/80 p-8 sm:p-10 animate-in fade-in zoom-in-95 duration-300 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200/60 text-blue-700 text-xs font-bold shadow-sm">
            <FaStar className="text-amber-500 text-[10px]" />
            <span>{t('auth.register_title', 'Create TravelSync Account')}</span>
          </div>

          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {t('auth.register_title', 'Start Your Journey ✈️')}
          </h1>

          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            {t('auth.register_subtitle', 'Join TravelSync to plan unforgettable family vacations & split group expenses.')}
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-600 font-semibold">
            {error}
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              {t('auth.full_name', 'Full Name')} *
            </label>
            <div className="relative">
              <FaUser className="absolute left-4 top-3.5 text-slate-400 text-sm" />
              <input
                type="text"
                name="fullName"
                required
                placeholder={t('auth.full_name_placeholder', 'e.g. Sahil Pawar')}
                value={formData.fullName}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-2xl p-3 pl-11 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                {t('auth.email', 'Email Address')} *
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-4 top-3.5 text-slate-400 text-sm" />
                <input
                  type="email"
                  name="email"
                  required
                  placeholder={t('auth.email_placeholder', 'name@email.com')}
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-2xl p-3 pl-11 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                {t('auth.phone', 'Phone Number')} *
              </label>
              <div className="relative">
                <FaPhone className="absolute left-4 top-3.5 text-slate-400 text-sm" />
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder={t('auth.phone_placeholder', '+91 98765 43210')}
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-2xl p-3 pl-11 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                {t('auth.password', 'Password')} *
              </label>
              <div className="relative">
                <FaLock className="absolute left-4 top-3.5 text-slate-400 text-sm" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  placeholder={t('auth.password_placeholder', 'Min 6 chars')}
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-2xl p-3 pl-11 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                {t('auth.confirm_password', 'Confirm Password')} *
              </label>
              <div className="relative">
                <FaLock className="absolute left-4 top-3.5 text-slate-400 text-sm" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  required
                  placeholder={t('auth.confirm_password_placeholder', 'Confirm password')}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-2xl p-3 pl-11 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-1.5"
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
              <span>{showPassword ? "Hide passwords" : "Show passwords"}</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading && <FaSpinner className="animate-spin" />}
            <span>{loading ? t('common.loading', 'Creating account...') : t('auth.sign_up_button', 'Create Account')}</span>
          </button>
        </form>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 border-t border-slate-100 pt-4">
          <span>{t('auth.has_account', 'Already have an account?')} </span>
          <Link to="/login" className="text-blue-600 font-bold hover:underline">
            {t('auth.sign_in_link', 'Sign in instead')}
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}

export default Register;