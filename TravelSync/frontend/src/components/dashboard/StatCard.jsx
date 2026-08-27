function StatCard({
  title,
  value,
  subtitle,
  icon,
  color = "blue",
}) {
  const colorSchemes = {
    blue: {
      bg: "bg-blue-500/10 text-blue-600 border-blue-200/60 shadow-blue-500/10",
      accent: "from-blue-600 to-indigo-600",
      pill: "text-blue-600 bg-blue-50/80",
    },
    green: {
      bg: "bg-emerald-500/10 text-emerald-600 border-emerald-200/60 shadow-emerald-500/10",
      accent: "from-emerald-600 to-teal-600",
      pill: "text-emerald-600 bg-emerald-50/80",
    },
    orange: {
      bg: "bg-amber-500/10 text-amber-600 border-amber-200/60 shadow-amber-500/10",
      accent: "from-amber-500 to-orange-500",
      pill: "text-amber-600 bg-amber-50/80",
    },
    purple: {
      bg: "bg-purple-500/10 text-purple-600 border-purple-200/60 shadow-purple-500/10",
      accent: "from-purple-600 to-pink-600",
      pill: "text-purple-600 bg-purple-50/80",
    },
  };

  const scheme = colorSchemes[color] || colorSchemes.blue;

  return (
    <div className="glass-card rounded-3xl p-6 relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
      {/* Top subtle glow bar on hover */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${scheme.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{title}</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
            {value}
          </h2>
          <div className="pt-2">
            <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full border border-gray-100 ${scheme.pill}`}>
              {subtitle}
            </span>
          </div>
        </div>

        <div
          className={`w-13 h-13 rounded-2xl flex items-center justify-center text-2xl border shadow-sm group-hover:scale-110 transition-transform duration-300 ${scheme.bg}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

export default StatCard;