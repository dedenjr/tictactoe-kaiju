"use client";

/**
 * Hand-crafted crisp pixel-art SVG portraits for Gorax and Mekatron
 * matching the 3D characters and the 1990s arcade HUD reference.
 */

export function GoraxPortrait({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Deep arcade navy background */}
      <rect width="24" height="24" fill="#130D2E" />
      {/* Subtle magenta rim glow behind crystals */}
      <rect x="0" y="10" width="6" height="14" fill="#3B104A" />

      {/* Glowing Magenta Dorsal/Shoulder Crystals */}
      <rect x="1" y="10" width="3" height="6" fill="#FF1493" />
      <rect x="2" y="8" width="2" height="4" fill="#FF66C4" />
      <rect x="4" y="12" width="3" height="5" fill="#FF1493" />
      <rect x="5" y="11" width="1" height="3" fill="#FFA6DF" />

      {/* Curved Ivory Horns */}
      <rect x="6" y="3" width="3" height="2" fill="#FFF3D4" />
      <rect x="8" y="4" width="3" height="2" fill="#EFE2C4" />
      <rect x="10" y="5" width="3" height="3" fill="#B8A17A" />
      <rect x="14" y="2" width="3" height="2" fill="#FFF3D4" />
      <rect x="15" y="4" width="2" height="3" fill="#EFE2C4" />
      <rect x="14" y="6" width="2" height="2" fill="#B8A17A" />

      {/* Muscular Purple Neck & Shoulders */}
      <rect x="1" y="17" width="14" height="7" fill="#321550" />
      <rect x="3" y="16" width="10" height="8" fill="#7131A0" />
      <rect x="5" y="18" width="6" height="4" fill="#9B52CE" />

      {/* Faceted Head & Heavy Brow */}
      <rect x="8" y="7" width="11" height="8" fill="#7131A0" />
      <rect x="9" y="8" width="9" height="3" fill="#321550" />
      <rect x="10" y="7" width="6" height="2" fill="#9B52CE" />

      {/* Snout */}
      <rect x="15" y="10" width="6" height="4" fill="#7131A0" />
      <rect x="16" y="10" width="4" height="2" fill="#9B52CE" />

      {/* Glowing Magenta Fierce Eye */}
      <rect x="14" y="10" width="3" height="1" fill="#FF2A86" />
      <rect x="15" y="10" width="1" height="1" fill="#FFB8E6" />

      {/* Roaring Crimson Open Mouth */}
      <rect x="13" y="14" width="8" height="5" fill="#9E0F36" />
      <rect x="14" y="15" width="5" height="3" fill="#D91E4B" />

      {/* Sharp White Upper & Lower Fangs */}
      <rect x="14" y="14" width="1" height="2" fill="#FFFFFF" />
      <rect x="16" y="14" width="1" height="2" fill="#FFFFFF" />
      <rect x="19" y="14" width="2" height="2" fill="#FFFFFF" />
      <rect x="15" y="18" width="1" height="1" fill="#FFFFFF" />
      <rect x="18" y="17" width="2" height="2" fill="#FFFFFF" />

      {/* Lower Jaw */}
      <rect x="12" y="19" width="9" height="3" fill="#321550" />
      <rect x="13" y="20" width="7" height="2" fill="#5B2485" />
    </svg>
  );
}

export function MekatronPortrait({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Deep navy background with subtle cyan tech glow */}
      <rect width="24" height="24" fill="#0D1938" />
      <rect x="16" y="0" width="8" height="24" fill="#13294F" />

      {/* Swept White Antenna & Red Crest Fin */}
      <rect x="16" y="2" width="3" height="2" fill="#E5DFE4" />
      <rect x="15" y="4" width="3" height="3" fill="#BCB7C9" />
      <rect x="9" y="2" width="4" height="3" fill="#E6334A" />
      <rect x="10" y="3" width="2" height="2" fill="#FF6B7D" />

      {/* Armored Shoulder & Neck */}
      <rect x="10" y="16" width="14" height="8" fill="#202644" />
      <rect x="13" y="16" width="10" height="8" fill="#E5DFE4" />
      <rect x="15" y="17" width="7" height="2" fill="#E6334A" />
      <rect x="14" y="20" width="8" height="4" fill="#BCB7C9" />

      {/* Angular White Mecha Helmet */}
      <rect x="5" y="5" width="13" height="11" fill="#E5DFE4" />
      <rect x="7" y="4" width="9" height="2" fill="#FFFFFF" />
      <rect x="14" y="6" width="4" height="10" fill="#BCB7C9" />

      {/* Dark Navy Faceplate Visor Recess */}
      <rect x="4" y="9" width="10" height="4" fill="#202644" />

      {/* Glowing Cyan Horizontal Visor */}
      <rect x="4" y="10" width="9" height="2" fill="#00E5FF" />
      <rect x="5" y="10" width="6" height="1" fill="#C4FFFF" />

      {/* Lower Chin Guard & Jaw Armor */}
      <rect x="6" y="13" width="9" height="4" fill="#BCB7C9" />
      <rect x="7" y="14" width="5" height="2" fill="#E5DFE4" />
      <rect x="6" y="16" width="8" height="2" fill="#777B91" />

      {/* Ear Joint Detail */}
      <rect x="15" y="9" width="3" height="4" fill="#202644" />
      <rect x="16" y="10" width="1" height="2" fill="#777B91" />
    </svg>
  );
}
