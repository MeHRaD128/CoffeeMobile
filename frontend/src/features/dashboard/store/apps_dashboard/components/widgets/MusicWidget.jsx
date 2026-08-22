import { useEffect, useState } from "react";
import { Play, Pause, SkipForward, SkipBack, Music2 } from "lucide-react";
import WidgetShell from "./WidgetShell";

const TRACK_DURATION = 240; // ثانیه

const toFa = (n) => n.toLocaleString("fa-IR");

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${toFa(minutes)}:${seconds < 10 ? "۰" : ""}${toFa(seconds)}`;
}

/* ویجت موزیک — مثل ویجت Music در iPadOS (با پخش واقعی نوار پیشرفت) */
export default function MusicWidget() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(83);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      setElapsed((prev) => (prev >= TRACK_DURATION ? 0 : prev + 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const progress = (elapsed / TRACK_DURATION) * 100;

  return (
    <WidgetShell
      size="medium"
      className="bg-gradient-to-br from-rose-500 via-pink-600 to-purple-700 text-white"
    >
      <div className="flex h-full flex-col justify-between p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
            <Music2 size={26} />
          </div>
          <div className="min-w-0">
            <h4 className="truncate font-bold">موسیقی بی‌کلام آرامش‌بخش</h4>
            <p className="truncate text-sm text-white/70">پلی‌لیست تمرکز کاری</p>
          </div>
        </div>

        {/* نوار پیشرفت */}
        <div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white transition-all duration-1000"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-white/60">
            <span>{formatTime(elapsed)}</span>
            <span>{formatTime(TRACK_DURATION)}</span>
          </div>
        </div>

        {/* کنترل‌ها */}
        <div className="flex items-center justify-center gap-8">
          <button className="text-white/80 transition-colors hover:text-white">
            <SkipForward size={22} />
          </button>
          <button
            onClick={() => setIsPlaying((prev) => !prev)}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-pink-600 shadow-lg transition-transform hover:scale-105 active:scale-95"
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} className="-mr-0.5" />}
          </button>
          <button className="text-white/80 transition-colors hover:text-white">
            <SkipBack size={22} />
          </button>
        </div>
      </div>
    </WidgetShell>
  );
}
