function Button({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  disabled = false,
  className = "",
  onClick,
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#176B87]/40 active:scale-[0.98] cursor-pointer";

  const variants = {
    primary:
      "bg-[#176B87] text-white hover:bg-[#12566D] shadow-sm shadow-[#176B87]/20 hover:shadow-md hover:shadow-[#176B87]/25",
    coral:
      "bg-[#FF8A65] text-white hover:bg-[#F2744D] shadow-sm shadow-[#FF8A65]/25 hover:shadow-md hover:shadow-[#FF8A65]/30",
    secondary:
      "bg-white border border-slate-200 text-[#172B3A] hover:bg-[#F0F7FA] hover:border-[#64B5D0]",
    ghost:
      "text-[#176B87] hover:bg-[#E6F2F6]/70",
    success:
      "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/20",
    danger:
      "bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-600 hover:text-white",
  };

  const sizes = {
    sm: "px-3.5 py-2 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-7 py-3.5 text-base",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size]} ${
        disabled ? "opacity-50 cursor-not-allowed pointer-events-none" : ""
      } ${className}`}
    >
      {children}
    </button>
  );
}

export default Button;
