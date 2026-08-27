import { memo } from "react";
import { FaPlane, FaCompass, FaCloud, FaSun, FaStar } from "react-icons/fa";

function AnimatedTravelBackdrop() {
  return (
    <div 
      className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0" 
      aria-hidden="true"
    >
      {/* Dynamic Animated Ambient Mesh Gradients */}
      <div className="absolute inset-0 bg-slate-50/70" />
      
      {/* Glow Orb 1 - Top Left Blue */}
      <div 
        className="absolute -top-[15%] -left-[10%] w-[55vw] h-[55vw] rounded-full bg-gradient-to-br from-blue-400/20 via-indigo-400/15 to-transparent blur-[100px] animate-float-slow"
      />

      {/* Glow Orb 2 - Top Right Sky/Cyan */}
      <div 
        className="absolute -top-[10%] -right-[15%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-bl from-sky-400/20 via-cyan-300/15 to-transparent blur-[90px] animate-float-reverse"
      />

      {/* Glow Orb 3 - Bottom Left Violet/Emerald */}
      <div 
        className="absolute -bottom-[20%] -left-[10%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-tr from-purple-400/15 via-emerald-300/10 to-transparent blur-[110px] animate-float-reverse"
      />

      {/* Glow Orb 4 - Center Right Amber Glow */}
      <div 
        className="absolute top-[40%] -right-[10%] w-[45vw] h-[45vw] rounded-full bg-gradient-to-l from-amber-300/15 via-rose-300/10 to-transparent blur-[100px] animate-float-slow"
      />

      {/* Animated Drifting Flight Path & Airplane */}
      <div className="absolute top-[18%] left-0 w-full animate-plane-drift">
        <div className="flex items-center gap-3 text-blue-500/30">
          <div className="w-48 h-[1.5px] border-b border-dashed border-blue-400/40" />
          <FaPlane className="text-xl transform rotate-45 text-blue-500/40 filter drop-shadow" />
        </div>
      </div>

      {/* Floating Travel Ambient Elements */}
      <div className="absolute top-[12%] right-[18%] text-sky-400/25 text-3xl animate-float-slow">
        <FaCloud />
      </div>
      
      <div className="absolute bottom-[25%] left-[8%] text-indigo-400/20 text-4xl animate-float-reverse">
        <FaCompass />
      </div>

      <div className="absolute top-[60%] right-[8%] text-amber-400/25 text-2xl animate-pulse-glow">
        <FaStar />
      </div>

      <div className="absolute top-[35%] left-[15%] text-purple-400/20 text-xs animate-pulse-glow">
        ✦
      </div>

      <div className="absolute bottom-[15%] right-[25%] text-blue-400/25 text-sm animate-float-slow">
        ✦
      </div>

      {/* Subtle Dot Grid Overlay for Modern Tech Feel */}
      <div 
        className="absolute inset-0 opacity-[0.25]" 
        style={{
          backgroundImage: "radial-gradient(#94a3b8 1px, transparent 1px)",
          backgroundSize: "28px 28px"
        }}
      />
    </div>
  );
}

export default memo(AnimatedTravelBackdrop);
