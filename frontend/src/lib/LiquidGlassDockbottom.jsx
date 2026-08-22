import { useState } from "react";

const ICONS = [
  {
    src: "https://raw.githubusercontent.com/lucasromerodb/liquid-glass-effect-macos/refs/heads/main/assets/finder.png",
    alt: "Finder",
  },
  {
    src: "https://raw.githubusercontent.com/lucasromerodb/liquid-glass-effect-macos/refs/heads/main/assets/map.png",
    alt: "Map",
  },
  {
    src: "https://raw.githubusercontent.com/lucasromerodb/liquid-glass-effect-macos/refs/heads/main/assets/messages.png",
    alt: "Messages",
  },
  {
    src: "https://raw.githubusercontent.com/lucasromerodb/liquid-glass-effect-macos/refs/heads/main/assets/notes.png",
    alt: "Notes",
  },
  {
    src: "https://raw.githubusercontent.com/lucasromerodb/liquid-glass-effect-macos/refs/heads/main/assets/safari.png",
    alt: "Safari",
  },
  {
    src: "https://raw.githubusercontent.com/lucasromerodb/liquid-glass-effect-macos/refs/heads/main/assets/books.png",
    alt: "Books",
  },
];

const GlassDistortionFilter = () => (
  <svg style={{ display: "none" }}>
    <filter
      id="glass-distortion"
      x="0%"
      y="0%"
      width="100px"
      height="100px"
      filterUnits="objectBoundingBox"
    >
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.01 0.01"
        numOctaves="1"
        seed="5"
        result="turbulence"
      />
      <feComponentTransfer in="turbulence" result="mapped">
        <feFuncR type="gamma" amplitude="1" exponent="10" offset="0.5" />
        <feFuncG type="gamma" amplitude="0" exponent="1" offset="0" />
        <feFuncB type="gamma" amplitude="0" exponent="1" offset="0.5" />
      </feComponentTransfer>
      <feGaussianBlur in="turbulence" stdDeviation="3" result="softMap" />
      <feSpecularLighting
        in="softMap"
        surfaceScale="5"
        specularConstant="1"
        specularExponent="100"
        lightingColor="white"
        result="specLight"
      >
        <fePointLight x="-200" y="-200" z="300" />
      </feSpecularLighting>
      <feComposite
        in="specLight"
        operator="arithmetic"
        k1="0"
        k2="1"
        k3="1"
        k4="0"
        result="litImage"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="softMap"
        scale="150"
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  </svg>
);

const styles = {
  body: {
    padding: 0,
    margin: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    // height: "100vh",
    // backgroundImage:
    //   'url("https://media.istockphoto.com/id/1430511443/vector/christmas-mistletoe-foliage-and-berries-vector-seamless-pattern.jpg?s=612x612&w=0&k=20&c=oqxlH7ytgd5yjBQroACirJ1gH7Au1tq8gmsdeGd-Crk=")',
    backgroundPosition: "center center",
    backgroundSize: "500px",
    fontFamily: "sans-serif",
    fontWeight: 300,
    animation: "moveBackground 60s linear infinite",
    // overflow: "hidden",
  },
  wrapper: {
    display: "flex",
    gap: "25px",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "flex-end",
  },
  liquidGlassWrapper: {
    position: "relative",
    display: "flex",
    fontWeight: 600,
    overflow: "hidden",
    boxShadow: "0 6px 6px rgba(0,0,0,0.2), 0 0 20px rgba(0,0,0,0.1)",
    transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 2.2)",
  },
  liquidGlassEffect: {
    position: "absolute",
    zIndex: 0,
    inset: 0,
    backdropFilter: "blur(3px)",
    filter: "url(#glass-distortion)",
    overflow: "hidden",
  },
  liquidGlassTint: {
    zIndex: 1,
    position: "absolute",
    inset: 0,
    background: "rgba(255,255,255,0.50)",
  },
  liquidGlassShine: {
    position: "absolute",
    inset: 0,
    zIndex: 2,
    overflow: "hidden",
    boxShadow:
      "inset 2px 2px 1px 0 rgba(255,255,255,0.5), inset -1px -1px 1px 1px rgba(255,255,255,0.5)",
  },
  liquidGlassText: {
    zIndex: 3,
    fontSize: "2rem",
    color: "black",
  },
};

// Dock border radius values for normal and hover states
const DOCK_RADIUS_NORMAL = "2rem";
const DOCK_RADIUS_HOVER = "2.5rem";
const DOCK_PADDING_NORMAL = "0.6rem";
const DOCK_PADDING_HOVER = "0.8rem";

const LiquidGlassDockBottom = () => {
  const [dockHovered, setDockHovered] = useState(false);
  const [hoveredIcon, setHoveredIcon] = useState(null);

  const currentRadius = dockHovered ? DOCK_RADIUS_HOVER : DOCK_RADIUS_NORMAL;
  const currentPadding = dockHovered ? DOCK_PADDING_HOVER : DOCK_PADDING_NORMAL;

  const dockStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    borderRadius: currentRadius,
    padding: currentPadding,
    transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 2.2)",
  };

  const wrapperWithRadius = {
    ...styles.liquidGlassWrapper,
    borderRadius: currentRadius,
  };

  const effectWithRadius = {
    ...styles.liquidGlassEffect,
    borderRadius: currentRadius,
  };

  const tintWithRadius = {
    ...styles.liquidGlassTint,
    borderRadius: currentRadius,
  };

  const shineWithRadius = {
    ...styles.liquidGlassShine,
    borderRadius: currentRadius,
  };

  return (
    <>
      <style>{`
        @keyframes moveBackground {
          from { background-position: 0% 0%; }
          to   { background-position: 0% -1500%; }
        }
      `}</style>

      <div style={styles.body}>
        <GlassDistortionFilter />

        <div style={styles.wrapper}>
          {/* Liquid Glass Dock */}
          <div
            style={wrapperWithRadius}
            onMouseEnter={() => setDockHovered(true)}
            onMouseLeave={() => setDockHovered(false)}
          >
            {/* Glass layers */}
            <div style={effectWithRadius} />
            <div style={tintWithRadius} />
            <div style={shineWithRadius} />

            {/* Dock content */}
            <div style={styles.liquidGlassText}>
              <div style={dockStyle}>
                {ICONS.map((icon, i) => (
                  <img
                    key={i}
                    src={icon.src}
                    alt={icon.alt}
                    style={{
                      width: "75px",
                      padding: 0,
                      transition:
                        "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 2.2)",
                      cursor: "pointer",
                      transform: hoveredIcon === i ? "scale(0.95)" : "scale(1)",
                      transformOrigin: "center center",
                      display: "block",
                    }}
                    onMouseEnter={() => setHoveredIcon(i)}
                    onMouseLeave={() => setHoveredIcon(null)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LiquidGlassDockBottom;
