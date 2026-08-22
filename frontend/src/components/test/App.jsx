"use client";
import { useState } from "react";
import VisionWindow from "./VisionWindow";

function App() {
  const [windows, setWindows] = useState([
    {
      id: 1,
      title: "Safari",
      position: { x: 150, y: 120 },
      size: { width: 780, height: 520 },
    },
    {
      id: 2,
      title: "Photos",
      position: { x: 420, y: 280 },
      size: { width: 680, height: 460 },
    },
  ]);

  const openNewWindow = () => {
    const newWin = {
      id: Date.now(),
      title: "New Window",
      position: { x: 200 + Math.random() * 300, y: 150 + Math.random() * 200 },
      size: { width: 640, height: 480 },
    };
    setWindows([...windows, newWin]);
  };

  const closeWindow = (id) => {
    setWindows(windows.filter((w) => w.id !== id));
  };

  return (
    <div className="min-h-screen overflow-hidden bg-gradient-to-br from-violet-950 via-indigo-950 to-black relative">
      {/* Spatial Background Effect */}
      <div className="absolute inset-0 bg-[radial-gradient(at_50%_30%,rgba(167,139,250,0.15),transparent_70%)]" />
      <div className="absolute inset-0 bg-[url('https://picsum.photos/id/1015/2000/1200')] bg-cover opacity-30 mix-blend-overlay" />

      {/* Top Control Bar (VisionOS Style) */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-white/10 backdrop-blur-2xl px-6 py-2 rounded-3xl border border-white/20 shadow-2xl">
        <button
          onClick={openNewWindow}
          className="px-5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-2xl transition-all active:scale-95 flex items-center gap-2"
        >
          <span className="text-xl">+</span>
          New Window
        </button>
      </div>

      {/* Windows */}
      {windows.map((win) => (
        <VisionWindow
          key={win.id}
          id={win.id}
          title={win.title}
          initialPosition={win.position}
          initialSize={win.size}
          onClose={() => closeWindow(win.id)}
        >
          <div className="space-y-6">
            <h1 className="text-4xl font-semibold tracking-tight">
              Welcome to Vision
            </h1>
            <p className="text-lg text-white/70 leading-relaxed">
              این یک شبیه‌سازی کامل visionOS با React و Tailwind است.
              <br />
              پنجره‌ها را جابجا و تغییر اندازه دهید.
            </p>

            <div className="grid grid-cols-2 gap-4 mt-8">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                <p className="text-sm opacity-70">Depth</p>
                <p className="text-3xl font-medium mt-1">Spatial Computing</p>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                <p className="text-sm opacity-70">Glass Level</p>
                <p className="text-3xl font-medium mt-1">Liquid Glass</p>
              </div>
            </div>
          </div>
        </VisionWindow>
      ))}

      {/* Instruction */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 text-white/50 text-sm">
        Drag header • Resize from bottom-right corner
      </div>
    </div>
  );
}

export default App;
