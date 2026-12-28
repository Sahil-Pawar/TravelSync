import { memo } from "react";

function AnimatedTravelBackdrop() {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0"
      aria-hidden="true"
    >
      {/* Clean off-white canvas */}
      <div className="absolute inset-0 bg-[#F8FAFC]" />

      {/* Subtle Ocean Blue ambient light */}
      <div className="absolute -top-[20%] -left-[12%] w-[52vw] h-[52vw] rounded-full bg-[radial-gradient(circle,rgba(23,107,135,0.08)_0%,transparent_70%)] blur-3xl" />

      {/* Subtle Sky Blue ambient light */}
      <div className="absolute -top-[14%] -right-[14%] w-[46vw] h-[46vw] rounded-full bg-[radial-gradient(circle,rgba(100,181,208,0.12)_0%,transparent_70%)] blur-3xl" />

      {/* Subtle Warm Coral touch at lower right */}
      <div className="absolute -bottom-[22%] right-[6%] w-[42vw] h-[42vw] rounded-full bg-[radial-gradient(circle,rgba(255,138,101,0.07)_0%,transparent_70%)] blur-3xl" />

      {/* Extremely subtle architectural dot grid */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage: "radial-gradient(#94A3B8 0.85px, transparent 0.85px)",
          backgroundSize: "32px 32px",
        }}
      />
    </div>
  );
}

export default memo(AnimatedTravelBackdrop);
