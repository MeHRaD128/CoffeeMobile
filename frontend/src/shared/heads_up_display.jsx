import { LiquidGlass } from "@specy/liquid-glass-react";
import React, { useEffect, useState } from "react";

export default function HeadsUpDisplay({
  show = false,
  title = "Silent Mode",
  status = "On",
  autoHide = true,
  duration = 2500,
  onHide,
}) {
  const [visible, setVisible] = useState(show);

  const glassStyle = {
    depth: 20,
    segments: 86,
    radius: 20,
    tint: null,
    reflectivity: 0.9,
    thickness: 50,
    dispersion: 10,
    roughness: 0.2,
  };

  useEffect(() => {
    setVisible(show);

    if (show && autoHide) {
      const timer = setTimeout(() => {
        setVisible(false);
        onHide?.();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [show, autoHide, duration, onHide]);

  return (
    <LiquidGlass glassStyle={glassStyle}>
      <div
        className={`
        fixed left-1/2 top-[calc(env(safe-area-inset-top)+42px)]
        z-9999
        h-20.5 w-[min(414px,calc(100vw-38px))]
        rounded-full
        backdrop-blur-[18px] backdrop-saturate-180
        shadow-[0_10px_28px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.7)]
        pointer-events-none select-none
        transition-all duration-300
        ease-[cubic-bezier(0.2,0.8,0.2,1)]
        ${
          visible
            ? "opacity-100 -translate-x-1/2 translate-y-0 scale-100"
            : "opacity-0 -translate-x-1/2 -translate-y-4.5 scale-[0.98]"
        }
      `}
      >
        <div className="absolute left-8.5 top-1/2 flex -translate-y-1/2 items-center justify-center">
          <svg
            className="h-10.5 w-10.5 text-[#e5483f]"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M18 8.4C18 5.7 16.45 3.45 14.15 2.6C13.9 1.75 13.1 1.1 12.15 1.1C11.2 1.1 10.4 1.75 10.15 2.6C9.25 2.95 8.45 3.5 7.85 4.25"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M6.1 10.2V12.7C6.1 14.1 5.55 15.45 4.55 16.45L4.25 16.75C3.8 17.2 4.1 18 4.75 18H17.35"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9.5 20C10 20.9 10.9 21.5 12 21.5C13.1 21.5 14 20.9 14.5 20"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M3.2 3.2L20.8 20.8"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center whitespace-nowrap leading-none font-sans">
          <div className="text-[27px] font-bold tracking-[-0.4px] text-white">
            {title}
          </div>

          <div className="mt-1.75 text-[25px] font-bold font-sf tracking-[-0.3px] text-[#e5483f]">
            {status}
          </div>
        </div>
      </div>
    </LiquidGlass>
  );
}

// import { LiquidGlass } from "@specy/liquid-glass-react";
// import { useEffect, useState, useMemo } from "react";

// export default function HeadsUpDisplay({
//   show = false,
//   title = "Silent Mode",
//   status = "On",
//   autoHide = true,
//   duration = 2500,
//   onHide,
// }) {
//   const [visible, setVisible] = useState(show);

//   const glassStyle = useMemo(
//     () => ({
//       depth: 20,
//       segments: 86,
//       radius: 20,
//       tint: null,
//       reflectivity: 0.9,
//       thickness: 50,
//       dispersion: 10,
//       roughness: 0.2,
//     }),
//     []
//   );

//   useEffect(() => {
//     setVisible(show);

//     if (show && autoHide) {
//       const timer = setTimeout(() => {
//         setVisible(false);
//         onHide?.();
//       }, duration);

//       return () => clearTimeout(timer);
//     }
//   }, [show, autoHide, duration, onHide]);

//   return (
//     <LiquidGlass
//       glassStyle={glassStyle}
//       wrapperStyle={{
//         position: "fixed",
//         left: "50%",
//         top: "calc(env(safe-area-inset-top) + 42px)",
//         zIndex: 9999,
//         pointerEvents: "none",
//         userSelect: "none",
//         transition: "all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)",
//         opacity: visible ? 1 : 0,
//         transform: visible
//           ? "translateX(-50%) translateY(0) scale(1)"
//           : "translateX(-50%) translateY(-18px) scale(0.98)",
//       }}
//       style={`
//         width: min(414px, calc(100vw - 38px));
//         height: 82px;
//         border-radius: 41px;
//         overflow: hidden;
//         display: flex;
//         align-items: center;
//         justify-content: center;
//         box-shadow: 0 10px 28px rgba(0,0,0,0.12);
//       `}
//     >
//       <div className="relative flex w-full h-full items-center justify-center">
//         <div className="absolute left-8 flex items-center justify-center">
//           <svg
//             className="h-10.5 w-10.5 text-[#e5483f]"
//             viewBox="0 0 24 24"
//             fill="none"
//             aria-hidden="true"
//           >
//             <path
//               d="M18 8.4C18 5.7 16.45 3.45 14.15 2.6C13.9 1.75 13.1 1.1 12.15 1.1C11.2 1.1 10.4 1.75 10.15 2.6C9.25 2.95 8.45 3.5 7.85 4.25"
//               stroke="currentColor"
//               strokeWidth="1.9"
//               strokeLinecap="round"
//             />
//             <path
//               d="M6.1 10.2V12.7C6.1 14.1 5.55 15.45 4.55 16.45L4.25 16.75C3.8 17.2 4.1 18 4.75 18H17.35"
//               stroke="currentColor"
//               strokeWidth="1.9"
//               strokeLinecap="round"
//               strokeLinejoin="round"
//             />
//             <path
//               d="M9.5 20C10 20.9 10.9 21.5 12 21.5C13.1 21.5 14 20.9 14.5 20"
//               stroke="currentColor"
//               strokeWidth="1.9"
//               strokeLinecap="round"
//             />
//             <path
//               d="M3.2 3.2L20.8 20.8"
//               stroke="currentColor"
//               strokeWidth="2.3"
//               strokeLinecap="round"
//             />
//           </svg>
//         </div>

//         <div className="flex flex-col items-center justify-center whitespace-nowrap leading-none">
//           <div className="text-[27px] font-bold tracking-tight text-[#75727a]">
//             {title}
//           </div>

//           <div className="mt-1 text-[25px] font-bold tracking-tight text-[#e5483f]">
//             {status}
//           </div>
//         </div>
//       </div>
//     </LiquidGlass>
//   );
// }
