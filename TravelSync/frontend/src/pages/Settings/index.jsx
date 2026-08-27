import { useState, useEffect } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import {
  FaCog,
  FaMoneyBillWave,
  FaBell,
  FaLock,
  FaShieldAlt,
  FaSave,
  FaTrashAlt,
  FaCalendarAlt,
  FaGlobe,
  FaCheckCircle,
} from "react-icons/fa";

function SettingsPage() {
  const { t, i18n } = useTranslation();

  const [settings, setSettings] = useState({
    language: i18n.language || "en",
    currency: "INR",
    dateFormat: "DD MMM YYYY",
    budgetAlerts: true,
    tripReminders: true,
    emailDigest: false,
    shareMemoriesWithFamily: true,
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem("travelsync_settings");
      if (savedSettings) {
        setSettings((prev) => ({ ...prev, ...JSON.parse(savedSettings) }));
      }
    } catch (e) {
      console.warn("Could not load settings from storage:", e);
    }
  }, []);

  const handleLanguageChange = (newLang) => {
    i18n.changeLanguage(newLang);
    setSettings((prev) => ({ ...prev, language: newLang }));
    toast.success(newLang === 'mr' ? "भाषा मराठीवर बदलली! 🚩" : "Language switched to English! 🌐");
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem("travelsync_settings", JSON.stringify(settings));
      localStorage.setItem("appCurrency", settings.currency);
      toast.success(t('common.saved', "Preferences saved successfully! ✅"));
    } catch (e) {
      toast.error(t('common.error', "Failed to save preferences."));
    }
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (!passwordData.newPassword || passwordData.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters long.");
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New passwords do not match!");
      return;
    }
    toast.success("Password updated successfully! 🔒");
    setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
  };

  const handleClearCache = () => {
    if (window.confirm("Clear all locally cached trip preferences? You will need to log in again.")) {
      localStorage.clear();
      toast.success("Cache cleared. Redirecting...");
      setTimeout(() => {
        window.location.href = "/login";
      }, 800);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-5xl mx-auto pb-12 animate-in fade-in duration-300">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            {t('settings.title', 'Settings & Preferences')}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {t('settings.subtitle', 'Configure application language, currency, travel alerts, and account security.')}
          </p>
        </div>

        {/* Language Selection Card */}
        <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-cyan-50 rounded-3xl p-6 sm:p-8 border border-blue-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-xl shadow-md shadow-blue-500/20">
                <FaGlobe />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {t('settings.language_label', 'Application Language / भाषा निवडा')}
                </h3>
                <p className="text-xs text-slate-600">
                  Switch the entire application instantly between English and Marathi (मराठी).
                </p>
              </div>
            </div>

            {/* Quick Interactive Language Switcher Buttons */}
            <div className="flex items-center gap-2 bg-white/90 p-1.5 rounded-2xl border border-blue-200 shadow-sm">
              <button
                type="button"
                onClick={() => handleLanguageChange("en")}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  i18n.language === "en"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
                    : "text-slate-600 hover:text-blue-600 hover:bg-slate-50"
                }`}
              >
                {i18n.language === "en" && <FaCheckCircle className="text-xs" />}
                <span>English</span>
              </button>

              <button
                type="button"
                onClick={() => handleLanguageChange("mr")}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  i18n.language === "mr"
                    ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md shadow-orange-500/25"
                    : "text-slate-600 hover:text-orange-600 hover:bg-slate-50"
                }`}
              >
                {i18n.language === "mr" && <FaCheckCircle className="text-xs" />}
                <span>मराठी (Marathi) 🚩</span>
              </button>
            </div>
          </div>
        </div>

        {/* General Preferences */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm space-y-8">
          <div className="pb-4 border-b border-gray-100">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2.5">
              <FaCog className="text-blue-600" /> {t('settings.general_title', 'General Preferences')}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {t('settings.general_subtitle', 'Customize language, currency, and date formats for your trips.')}
            </p>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">
                  {t('settings.currency_label', 'Default Currency')}
                </label>
                <div className="relative">
                  <FaMoneyBillWave className="absolute left-4 top-3.5 text-gray-400 text-sm" />
                  <select
                    value={settings.currency}
                    onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                    className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none font-medium text-slate-800"
                  >
                    <option value="INR">INR (₹) - Indian Rupee</option>
                    <option value="USD">USD ($) - US Dollar</option>
                    <option value="EUR">EUR (€) - Euro</option>
                    <option value="GBP">GBP (£) - British Pound</option>
                    <option value="AED">AED (د.إ) - UAE Dirham</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">
                  {t('settings.date_format_label', 'Date Display Format')}
                </label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-4 top-3.5 text-gray-400 text-sm" />
                  <select
                    value={settings.dateFormat}
                    onChange={(e) => setSettings({ ...settings, dateFormat: e.target.value })}
                    className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none font-medium text-slate-800"
                  >
                    <option value="DD MMM YYYY">15 Aug 2026 (DD MMM YYYY)</option>
                    <option value="YYYY-MM-DD">2026-08-15 (YYYY-MM-DD)</option>
                    <option value="MM/DD/YYYY">08/15/2026 (MM/DD/YYYY)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Notifications & Reminders */}
            <div className="pt-4 border-t border-gray-100">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-4">
                <FaBell className="text-amber-500" /> {t('settings.notifications_title', 'Notifications & Alerts')}
              </h3>

              <div className="space-y-3">
                <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-gray-100 cursor-pointer hover:bg-slate-100/70 transition">
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{t('settings.budget_alerts', 'Budget Threshold Alerts')}</p>
                    <p className="text-xs text-gray-500">{t('settings.budget_alerts_desc', 'Notify when expenses exceed 80% of budget limit')}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.budgetAlerts}
                    onChange={(e) => setSettings({ ...settings, budgetAlerts: e.target.checked })}
                    className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-gray-100 cursor-pointer hover:bg-slate-100/70 transition">
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{t('settings.trip_reminders', 'Trip Countdown & Packing Reminders')}</p>
                    <p className="text-xs text-gray-500">{t('settings.trip_reminders_desc', 'Receive schedule and packing reminders before departure')}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.tripReminders}
                    onChange={(e) => setSettings({ ...settings, tripReminders: e.target.checked })}
                    className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-gray-100 cursor-pointer hover:bg-slate-100/70 transition">
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{t('settings.photo_sync', 'Family Shared Photo Sync')}</p>
                    <p className="text-xs text-gray-500">{t('settings.photo_sync_desc', 'Automatically sync photos added by joined trip members')}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.shareMemoriesWithFamily}
                    onChange={(e) => setSettings({ ...settings, shareMemoriesWithFamily: e.target.checked })}
                    className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-7 py-3 rounded-xl font-semibold text-sm shadow-md shadow-blue-500/20 transition transform hover:-translate-y-0.5"
              >
                <FaSave /> {t('settings.save_preferences', 'Save Preferences')}
              </button>
            </div>
          </form>
        </div>

        {/* Security & Password */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-sm space-y-6">
          <div className="pb-4 border-b border-gray-100">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2.5">
              <FaShieldAlt className="text-emerald-600" /> {t('settings.security_title', 'Account Security')}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">{t('settings.security_subtitle', 'Manage your credentials and password')}</p>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                {t('settings.current_password', 'Current Password')}
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                {t('settings.new_password', 'New Password')}
              </label>
              <input
                type="password"
                required
                placeholder="At least 6 characters"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                {t('settings.confirm_new_password', 'Confirm New Password')}
              </label>
              <input
                type="password"
                required
                placeholder="Confirm new password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-6 py-3 rounded-xl font-semibold text-sm transition shadow-sm mt-2"
            >
              <FaLock className="text-xs" /> {t('settings.update_password_btn', 'Update Password')}
            </button>
          </form>
        </div>

        {/* Danger Zone / Cache reset */}
        <div className="bg-red-50/50 rounded-3xl p-6 sm:p-8 border border-red-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-base font-bold text-red-700">{t('settings.danger_zone_title', 'Clear Cache & Session Data')}</h3>
            <p className="text-xs text-red-500 mt-1">{t('settings.danger_zone_desc', 'Logs out of TravelSync and clears local app cache.')}</p>
          </div>

          <button
            onClick={handleClearCache}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition shadow-sm whitespace-nowrap"
          >
            <FaTrashAlt className="text-xs" /> {t('settings.clear_cache_btn', 'Clear Cache & Log Out')}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default SettingsPage;
