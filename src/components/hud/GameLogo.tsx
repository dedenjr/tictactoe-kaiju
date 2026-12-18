"use client";

interface GameLogoProps {
  size?: "hud" | "menu";
}

/**
 * Custom bold italic retro arcade SVG wordmark for "KAIJU CRISIS"
 * with fiery yellow-to-orange-to-crimson gradient and heavy extruded navy shadow.
 */
export function GameLogo({ size = "hud" }: GameLogoProps) {
  const dimensions =
    size === "menu"
      ? "w-[min(90vw,600px)] h-auto"
      : "w-[165px] sm:w-[175px] md:w-[235px] lg:w-[325px] xl:w-[360px] h-auto";

  return (
    <svg
      viewBox="0 0 490 92"
      className={`${dimensions} select-none overflow-visible drop-shadow-[0_5px_0_rgba(8,13,40,0.98)]`}
      role="img"
      aria-label="KAIJU CRISIS"
    >
      <defs>
        <linearGradient id="kaijuFireGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF785" />
          <stop offset="30%" stopColor="#FFD83D" />
          <stop offset="68%" stopColor="#FF7A1A" />
          <stop offset="100%" stopColor="#D61926" />
        </linearGradient>
      </defs>

      <g transform="skewX(-15) translate(28, 0)">
        {/* Thick extruded deep-navy 3D block shadow */}
        <text
          x="232"
          y="74"
          textAnchor="middle"
          fontFamily="var(--font-arcade), Impact, sans-serif"
          fontSize="48"
          fontWeight="900"
          letterSpacing="-3"
          fill="#080D28"
          stroke="#080D28"
          strokeWidth="16"
          strokeLinejoin="miter"
        >
          KAIJU CRISIS
        </text>
        <text
          x="227"
          y="69"
          textAnchor="middle"
          fontFamily="var(--font-arcade), Impact, sans-serif"
          fontSize="48"
          fontWeight="900"
          letterSpacing="-3"
          fill="#260A18"
          stroke="#080D28"
          strokeWidth="10"
          strokeLinejoin="miter"
        >
          KAIJU CRISIS
        </text>

        {/* Bright yellow-orange-red arcade gradient face */}
        <text
          x="224"
          y="65"
          textAnchor="middle"
          fontFamily="var(--font-arcade), Impact, sans-serif"
          fontSize="48"
          fontWeight="900"
          letterSpacing="-3"
          fill="url(#kaijuFireGrad)"
          stroke="#FFF8D1"
          strokeWidth="1.2"
          strokeLinejoin="miter"
        >
          KAIJU CRISIS
        </text>
      </g>
    </svg>
  );
}
