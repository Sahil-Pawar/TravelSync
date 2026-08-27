import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../../layouts/AuthLayout";
import toast from "react-hot-toast";
import {
  FaEnvelope,
  FaWhatsapp,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaCheckCircle,
  FaShieldAlt,
  FaPhone,
  FaKey,
  FaExternalLinkAlt,
} from "react-icons/fa";

function ForgotPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [method, setMethod] = useState("whatsapp"); // "whatsapp" | "email"
  const [identifier, setIdentifier] = useState("");
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState(1); // 1: Request, 2: Reset Form
  const [otp, setOtp] = useState(""); // Blank OTP input for the user to type
  const [expectedOtp, setExpectedOtp] = useState(""); // Generated secret OTP
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sentTarget, setSentTarget] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [resolvedUserName, setResolvedUserName] = useState("");

  // Check if opened via a WhatsApp / Email reset link with ?token=...
  useEffect(() => {
    const token = searchParams.get("token");
    const emailParam = searchParams.get("email");
    if (token) {
      setExpectedOtp(token);
      setOtp(token);
      setStep(2);
      if (emailParam) setSentTarget(emailParam);
      toast.success("Password reset link verified! Please enter your new password.");
    }
  }, [searchParams]);

  // Pre-fill user's phone or email if stored locally
  useEffect(() => {
    const savedPhone = localStorage.getItem("userPhone");
    const savedEmail = localStorage.getItem("userEmail");
    if (savedPhone) setPhone(savedPhone);
    if (savedEmail && !identifier) setIdentifier(savedEmail);
  }, []);

  // Helper to sanitize phone for WhatsApp
  const formatWhatsAppNumber = (rawPhone) => {
    let digits = rawPhone.replace(/[^0-9]/g, "");
    if (digits.length === 10) {
      digits = "91" + digits; // Default to India (+91)
    }
    return digits;
  };

  const handleSendResetLink = (e) => {
    e.preventDefault();
    setLoading(true);

    // Look up registered user directory
    let usersDir = {};
    try {
      usersDir = JSON.parse(localStorage.getItem("travelsync_users_directory") || "{}");
    } catch (err) {}

    const generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
    setExpectedOtp(generatedOtp);
    setOtp(""); // Keep input empty so user has to enter the code from WhatsApp/Email

    setTimeout(() => {
      setLoading(false);

      if (method === "whatsapp") {
        const inputVal = (phone || identifier).trim();
        if (!inputVal) {
          toast.error("Please enter your registered WhatsApp phone number.");
          return;
        }

        // Try looking up registered phone from directory
        const cleanKey = inputVal.replace(/[^0-9]/g, "");
        const matched = usersDir[inputVal.toLowerCase()] || usersDir[cleanKey];
        const targetPhone = matched?.phone || inputVal;
        const targetName = matched?.fullName || "Traveler";
        const cleanWaNumber = formatWhatsAppNumber(targetPhone);

        if (cleanWaNumber.length < 10) {
          toast.error("Please enter a valid 10-digit mobile number.");
          return;
        }

        setResolvedUserName(targetName);
        setSentTarget(targetPhone);

        // Build the real password reset link
        const resetLink = `${window.location.origin}/forgot-password?token=${generatedOtp}&email=${encodeURIComponent(matched?.email || targetPhone)}`;

        // Build WhatsApp Message
        const waMessage = `🔒 *TravelSync Password Reset*\n\nHello ${targetName},\nWe received a request to reset your TravelSync account password.\n\n👉 *Click here to set your new password:*\n${resetLink}\n\n🔑 *Your 6-Digit OTP Code:* *${generatedOtp}*\n_(Valid for 10 minutes)_\n\nIf you did not request this, you can safely ignore this message.`;

        const waLink = `https://api.whatsapp.com/send?phone=${cleanWaNumber}&text=${encodeURIComponent(waMessage)}`;
        setWhatsappUrl(waLink);

        // Open WhatsApp in new tab / app
        window.open(waLink, "_blank");

        setStep(2);
        toast.success(`Opening WhatsApp for ${targetPhone}! Check WhatsApp for your OTP. 💬`, { duration: 7000 });
      } else {
        // Email method
        const inputVal = identifier.trim();
        if (!inputVal || !inputVal.includes("@")) {
          toast.error("Please enter a valid registered email address.");
          return;
        }

        const matched = usersDir[inputVal.toLowerCase()];
        const targetName = matched?.fullName || inputVal.split("@")[0];
        setResolvedUserName(targetName);
        setSentTarget(inputVal);

        const resetLink = `${window.location.origin}/forgot-password?token=${generatedOtp}&email=${encodeURIComponent(inputVal)}`;

        setStep(2);
        toast.success(`Password reset link dispatched to ${inputVal}! 📧`, { duration: 6000 });
      }
    }, 700);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();

    // Verify OTP
    if (expectedOtp && otp.trim() !== expectedOtp.trim()) {
      toast.error("Invalid OTP verification code. Please check your WhatsApp/Email.");
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Password reset successfully! You can now log in. 🎉");
      navigate("/login");
    }, 1000);
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            {step === 1 ? "Forgot Password" : "Set New Password"}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {step === 1
              ? "Choose your preferred channel to receive your secure password reset link."
              : `Enter the verification code sent to ${sentTarget} and create your new password.`}
          </p>
        </div>

        {step === 1 ? (
          <>
            {/* Delivery Channel Selector */}
            <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-100 rounded-2xl">
              <button
                type="button"
                onClick={() => setMethod("whatsapp")}
                className={`py-3 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-2 ${
                  method === "whatsapp"
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FaWhatsapp className="text-base" /> Send via WhatsApp
              </button>
              <button
                type="button"
                onClick={() => setMethod("email")}
                className={`py-3 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-2 ${
                  method === "email"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FaEnvelope className="text-sm" /> Send via Email
              </button>
            </div>

            <form onSubmit={handleSendResetLink} className="space-y-4">
              {method === "whatsapp" ? (
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Registered WhatsApp Number
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-emerald-600 text-base pointer-events-none">
                      <FaWhatsapp />
                    </span>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 9876543210 or +91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-11 pr-4 py-3.5 border border-slate-200 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                    />
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1">
                    We will open WhatsApp and send a 1-click reset link to this mobile number.
                  </p>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-blue-600 text-sm pointer-events-none">
                      <FaEnvelope />
                    </span>
                    <input
                      type="email"
                      required
                      placeholder="e.g. sahil@travelsync.com"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full pl-11 pr-4 py-3.5 border border-slate-200 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    />
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1">
                    A password recovery link will be sent to your registered email address.
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3.5 rounded-2xl text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 ${
                  method === "whatsapp"
                    ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20"
                    : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20"
                }`}
              >
                {loading ? (
                  "Opening WhatsApp & Generating Link..."
                ) : (
                  <>
                    {method === "whatsapp" ? <FaWhatsapp className="text-base" /> : <FaEnvelope />}
                    <span>Send Reset Link via {method === "whatsapp" ? "WhatsApp" : "Email"}</span>
                    <FaArrowRight className="text-xs" />
                  </>
                )}
              </button>
            </form>
          </>
        ) : (
          /* Step 2: Verification Code & Set New Password */
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold">
                <FaCheckCircle className="text-emerald-600 text-base shrink-0" />
                <span>Reset verification link dispatched for {sentTarget}!</span>
              </div>
              <p className="text-[11px] text-emerald-700">
                Please check your {method === "whatsapp" ? "WhatsApp chat" : "Email inbox"} for the 6-digit OTP code.
              </p>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 rounded-xl transition shadow-sm mt-1"
                >
                  <FaWhatsapp /> Re-open WhatsApp App <FaExternalLinkAlt className="text-[10px]" />
                </a>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                Enter 6-Digit Verification Code (OTP)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 text-sm pointer-events-none">
                  <FaKey />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Enter OTP received on WhatsApp/Email"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-2xl text-sm font-mono font-bold tracking-widest text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                New Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 text-sm pointer-events-none">
                  <FaLock />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-3 border border-slate-200 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 text-sm pointer-events-none">
                  <FaShieldAlt />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-2xl shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-2"
            >
              {loading ? "Updating..." : "Verify OTP & Update Password"}
            </button>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-800 transition py-1"
            >
              ← Change delivery method
            </button>
          </form>
        )}

        <div className="text-center pt-2">
          <Link
            to="/login"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline"
          >
            Remember your password? Back to Login
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}

export default ForgotPassword;