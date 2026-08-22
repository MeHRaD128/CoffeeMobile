import React from "react";
import IconButton from "./IconButton";

export default function TrackPanel() {
  return (
    <div className="relative rounded-[26px] bg-white/10 border border-white/10 backdrop-blur-md p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-white/90">
          <span className="w-9 h-9 rounded-full bg-white/12 border border-white/10 flex items-center justify-center">
            ⌁
          </span>
          <div>
            <div className="text-[12px] uppercase tracking-wide text-white/60">
              Track
            </div>
            <div className="text-[14px] font-semibold">Artist</div>
          </div>
        </div>

        <div className="text-white/70 text-sm">∞</div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <button className="w-11 h-11 rounded-full bg-white/10 border border-white/10 text-white/90 grid place-items-center backdrop-blur-md">
          ⏮
        </button>

        <button className="w-14 h-14 rounded-full bg-white/25 border border-white/25 text-white grid place-items-center backdrop-blur-md">
          ▶
        </button>

        <button className="w-11 h-11 rounded-full bg-white/10 border border-white/10 text-white/90 grid place-items-center backdrop-blur-md">
          ⏭
        </button>

        <div className="flex-1" />

        <button className="w-11 h-11 rounded-full bg-white/10 border border-white/10 text-white/90 grid place-items-center backdrop-blur-md">
          🔁
        </button>
      </div>

      {/* Progress */}
      <div className="mt-4">
        <div className="h-[6px] rounded-full bg-white/10 overflow-hidden">
          <div className="h-full w-[42%] bg-white/70 rounded-full" />
        </div>
        <div className="mt-2 flex items-center justify-between text-[12px] text-white/60">
          <span>1:12</span>
          <span>3:46</span>
        </div>
      </div>

      {/* Right icon column (simple placeholders like screenshot) */}
      <div className="absolute right-4 bottom-4 flex gap-2">
        <button className="w-12 h-12 rounded-full bg-white/10 border border-white/10 text-white/90 grid place-items-center backdrop-blur-md">
          ♥
        </button>
      </div>
    </div>
  );
}