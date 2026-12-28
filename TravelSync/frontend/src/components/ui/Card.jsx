function Card({ children, className = "", hover = false }) {
  return (
    <div
      className={`bg-white rounded-3xl border border-slate-200/70 shadow-[0_2px_12px_-4px_rgba(23,43,58,0.06)] ${
        hover
          ? "transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-8px_rgba(23,107,135,0.14)] hover:border-[#64B5D0]/50"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default Card;
