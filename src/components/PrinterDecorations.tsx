import React from 'react';

interface FairyBulb {
  id: number;
  left: string;
  top: string;
  size: number;
  delaySec: number;
  durationSec: number;
}

/**
 * 13 warm amber fairy lights distributed along the top, left, and right pine garland.
 */
const FAIRY_BULBS: readonly FairyBulb[] = [
  // Top arc (7 bulbs)
  { id: 1, left: '6%', top: '-11px', size: 5.5, delaySec: 0.0, durationSec: 2.9 },
  { id: 2, left: '19%', top: '-15px', size: 6.0, delaySec: 0.85, durationSec: 3.4 },
  { id: 3, left: '34%', top: '-13px', size: 5.5, delaySec: 1.7, durationSec: 2.7 },
  { id: 4, left: '50%', top: '-16px', size: 6.5, delaySec: 0.4, durationSec: 3.6 },
  { id: 5, left: '66%', top: '-13px', size: 5.5, delaySec: 2.1, durationSec: 3.1 },
  { id: 6, left: '81%', top: '-15px', size: 6.0, delaySec: 1.15, durationSec: 2.8 },
  { id: 7, left: '94%', top: '-10px', size: 5.5, delaySec: 2.6, durationSec: 3.5 },
  // Left garland edge (3 bulbs)
  { id: 8, left: '-12px', top: '20%', size: 5.5, delaySec: 1.4, durationSec: 3.2 },
  { id: 9, left: '-14px', top: '52%', size: 6.0, delaySec: 0.3, durationSec: 2.6 },
  { id: 10, left: '-11px', top: '76%', size: 5.5, delaySec: 2.2, durationSec: 3.7 },
  // Right garland edge (3 bulbs)
  { id: 11, left: 'calc(100% + 7px)', top: '22%', size: 5.5, delaySec: 0.65, durationSec: 3.0 },
  { id: 12, left: 'calc(100% + 9px)', top: '50%', size: 6.0, delaySec: 1.9, durationSec: 2.8 },
  { id: 13, left: 'calc(100% + 6px)', top: '76%', size: 5.5, delaySec: 0.95, durationSec: 3.5 },
];

/**
 * Reusable detailed pine sprig SVG cluster.
 */
const PineBranchSvg: React.FC<{
  className?: string;
  flipX?: boolean;
}> = ({ className, flipX }) => (
  <svg
    className={className}
    viewBox="0 0 140 52"
    fill="none"
    style={flipX ? { transform: 'scaleX(-1)' } : undefined}
    aria-hidden="true"
  >
    {/* Back shadow foliage */}
    <path
      d="M6 42 C24 22, 48 16, 74 20 C98 23, 118 28, 134 38 C116 42, 92 44, 66 43 C42 42, 22 44, 6 42 Z"
      fill="#142E21"
    />
    {/* Mid spruce needle clusters */}
    <g stroke="#1F4A34" strokeWidth="2.8" strokeLinecap="round">
      <path d="M16 36 L10 21" />
      <path d="M24 33 L18 14" />
      <path d="M34 30 L28 11" />
      <path d="M44 28 L40 9" />
      <path d="M55 27 L54 7" />
      <path d="M66 27 L68 8" />
      <path d="M77 28 L82 9" />
      <path d="M88 29 L96 12" />
      <path d="M99 31 L109 15" />
      <path d="M110 34 L122 19" />
      <path d="M120 37 L133 25" />
    </g>
    {/* Front highlight pine needles */}
    <g stroke="#2F6A4A" strokeWidth="2" strokeLinecap="round">
      <path d="M20 37 L15 24" />
      <path d="M30 33 L26 17" />
      <path d="M41 31 L39 14" />
      <path d="M52 30 L53 12" />
      <path d="M64 30 L67 13" />
      <path d="M75 31 L81 15" />
      <path d="M87 32 L95 17" />
      <path d="M98 34 L108 21" />
      <path d="M110 37 L120 25" />
    </g>
    {/* Subtle frosted tips */}
    <g stroke="#4B8B66" strokeWidth="1.2" strokeLinecap="round" opacity="0.72">
      <path d="M27 21 L25 15" />
      <path d="M53 16 L54 10" />
      <path d="M80 18 L83 12" />
      <path d="M107 23 L111 18" />
    </g>
  </svg>
);

const SidePineSvg: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg
    className={`garland-side-svg garland-side-svg--${side}`}
    viewBox="0 0 46 150"
    fill="none"
    style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}
    aria-hidden="true"
  >
    {/* Deep spruce spine behind chassis rim */}
    <path
      d="M42 10 C22 24, 15 54, 17 82 C19 108, 26 128, 42 142 L45 140 L45 12 Z"
      fill="#132C1F"
    />
    {/* Mid needles fanning outward */}
    <g stroke="#1E4A34" strokeWidth="2.8" strokeLinecap="round">
      <path d="M36 18 L18 12" />
      <path d="M34 29 L12 22" />
      <path d="M32 41 L9 36" />
      <path d="M31 54 L7 51" />
      <path d="M31 67 L6 66" />
      <path d="M31 80 L8 82" />
      <path d="M32 93 L10 97" />
      <path d="M34 106 L14 112" />
      <path d="M36 118 L19 126" />
      <path d="M38 129 L24 138" />
    </g>
    {/* Upper brighter needles */}
    <g stroke="#306B4B" strokeWidth="2" strokeLinecap="round">
      <path d="M35 24 L17 19" />
      <path d="M32 36 L13 31" />
      <path d="M31 49 L11 46" />
      <path d="M31 62 L10 61" />
      <path d="M31 75 L11 77" />
      <path d="M32 88 L13 91" />
      <path d="M34 101 L16 106" />
      <path d="M36 114 L21 120" />
    </g>
    {/* Subtle evergreen highlights */}
    <g stroke="#4E8E69" strokeWidth="1.15" strokeLinecap="round" opacity="0.7">
      <path d="M17 32 L12 30" />
      <path d="M15 61 L9 61" />
      <path d="M16 90 L11 92" />
      <path d="M21 118 L16 121" />
    </g>
  </svg>
);

const PineconeSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 28 32" fill="none" aria-hidden="true">
    <ellipse cx="14" cy="17" rx="9.5" ry="11.5" fill="#492B19" />
    {/* Layered scales */}
    <path
      d="M7 13 C10 10, 18 10, 21 13 C18 15, 10 15, 7 13 Z"
      fill="#76492B"
    />
    <path
      d="M6 18 C10 15, 18 15, 22 18 C18 20.5, 10 20.5, 6 18 Z"
      fill="#8A5735"
    />
    <path
      d="M7.5 23 C10.5 20.5, 17.5 20.5, 20.5 23 C17.5 25.5, 10.5 25.5, 7.5 23 Z"
      fill="#6D4226"
    />
    <path
      d="M9.5 9 C11.5 7, 16.5 7, 18.5 9 C16.5 11, 11.5 11, 9.5 9 Z"
      fill="#8D5B39"
    />
    {/* Tiny frost rim on pinecone scales */}
    <path
      d="M9 12.6 Q14 11 19 12.6 M8 17.6 Q14 16 20 17.6 M9.5 22.6 Q14 21.2 18.5 22.6"
      stroke="rgba(244, 240, 232, 0.35)"
      strokeWidth="0.9"
      strokeLinecap="round"
    />
  </svg>
);

const HollyBerriesSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 30 26" fill="none" aria-hidden="true">
    <circle cx="11" cy="14" r="4.6" fill="#A61C1C" />
    <circle cx="10.4" cy="13.4" r="4.1" fill="#D92929" />
    <circle cx="9.1" cy="12" r="1.2" fill="rgba(255,255,255,0.78)" />

    <circle cx="19.5" cy="15.5" r="4.4" fill="#9B1818" />
    <circle cx="19" cy="15" r="3.9" fill="#CE2424" />
    <circle cx="17.8" cy="13.6" r="1.15" fill="rgba(255,255,255,0.74)" />

    <circle cx="15.2" cy="9.2" r="4.2" fill="#AE1E1E" />
    <circle cx="14.7" cy="8.7" r="3.7" fill="#E33232" />
    <circle cx="13.5" cy="7.4" r="1.1" fill="rgba(255,255,255,0.82)" />
  </svg>
);

const RibbonBowSvg: React.FC = () => (
  <svg className="garland-bow" viewBox="0 0 56 58" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="bowRedMain" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#E63930" />
        <stop offset="55%" stopColor="#BC1E1B" />
        <stop offset="100%" stopColor="#7C1111" />
      </linearGradient>
      <linearGradient id="bowRedLight" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#F55B4C" />
        <stop offset="100%" stopColor="#B81D1A" />
      </linearGradient>
    </defs>
    {/* Trailing ribbon tails */}
    <path
      d="M25 27 L12 52 L19 48 L23 54 L29 29 Z"
      fill="url(#bowRedMain)"
    />
    <path
      d="M31 27 L43 52 L36 48 L32 54 L27 29 Z"
      fill="#9A1615"
    />
    {/* Left & right sculpted bow loops */}
    <path
      d="M27 24 C17 10, 4 12, 6 24 C8 34, 18 33, 27 26 Z"
      fill="url(#bowRedMain)"
    />
    <path
      d="M25 24 C17 14, 9 16, 10 23 C11 28, 18 28, 25 25 Z"
      fill="url(#bowRedLight)"
      opacity="0.75"
    />
    <path
      d="M29 24 C39 10, 52 12, 50 24 C48 34, 38 33, 29 26 Z"
      fill="url(#bowRedMain)"
    />
    <path
      d="M31 24 C39 14, 47 16, 46 23 C45 28, 38 28, 31 25 Z"
      fill="url(#bowRedLight)"
      opacity="0.72"
    />
    {/* Satin knot center */}
    <rect
      x="22.5"
      y="19.5"
      width="11"
      height="11"
      rx="4"
      fill="url(#bowRedLight)"
    />
    <path
      d="M24.5 22.5 Q28 20.8 31.5 22.5"
      stroke="rgba(255,235,230,0.48)"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

const CandyCaneSvg: React.FC = () => (
  <svg
    className="garland-candycane"
    viewBox="0 0 54 78"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <clipPath id="candyCaneClip">
        <path d="M18 72 L18 26 C18 11, 40 11, 40 25 C40 29, 36 31, 33 29 C30 27, 30 25, 30 23 C30 19, 26 19, 26 26 L26 72 C26 75, 18 75, 18 72 Z" />
      </clipPath>
    </defs>
    {/* Base ivory peppermint cane */}
    <path
      d="M18 72 L18 26 C18 11, 40 11, 40 25 C40 29, 36 31, 33 29 C30 27, 30 25, 30 23 C30 19, 26 19, 26 26 L26 72 C26 75, 18 75, 18 72 Z"
      fill="#F7F2EA"
    />
    {/* Diagonal crimson stripes */}
    <g clipPath="url(#candyCaneClip)">
      <g stroke="#CF2723" strokeWidth="5.2">
        <line x1="8" y1="18" x2="36" y2="4" />
        <line x1="8" y1="30" x2="46" y2="12" />
        <line x1="10" y1="42" x2="44" y2="26" />
        <line x1="10" y1="54" x2="38" y2="41" />
        <line x1="10" y1="66" x2="38" y2="53" />
        <line x1="12" y1="78" x2="38" y2="65" />
      </g>
      {/* Glossy cylindrical highlight */}
      <path
        d="M20.5 72 L20.5 25 C20.5 16, 33 14, 36.5 21"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  </svg>
);

/**
 * Back layer: sits behind `.printer-chassis` (z-index: 9), pointer-events: none.
 * Contains lush layered pine garland boughs & bottom-left peeking candy cane.
 */
export const PrinterGarlandBack: React.FC = () => (
  <div className="printer-decor-back" aria-hidden="true">
    {/* Top layered pine wreath */}
    <div className="garland-top">
      <PineBranchSvg className="garland-top__branch garland-top__branch--left" />
      <PineBranchSvg className="garland-top__branch garland-top__branch--center" />
      <PineBranchSvg
        className="garland-top__branch garland-top__branch--right"
        flipX
      />
    </div>

    {/* Left & right side evergreen fronds */}
    <SidePineSvg side="left" />
    <SidePineSvg side="right" />

    {/* Red & white striped candy cane peeking from bottom-left */}
    <CandyCaneSvg />
  </div>
);

/**
 * Front layer: sits along the top corners and outer rim of `.printer-chassis` (z-index: 14),
 * strictly pointer-events: none so no control, button, or paper slot is ever blocked.
 */
export const PrinterGarlandFront: React.FC = () => (
  <div className="printer-decor-front" aria-hidden="true">
    {/* Top-left plump sculpted snow cap */}
    <svg
      className="snow-cap snow-cap--left"
      viewBox="0 0 96 34"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="snowGradL" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#EEF3F8" />
          <stop offset="100%" stopColor="#CCD8E6" />
        </linearGradient>
      </defs>
      <path
        d="M4 21 C4 10, 14 4, 27 4 C35 4, 41 6.5, 48 6 C57 5.2, 65 2.5, 76 4.5 C86 6.2, 92 10.5, 92 14 C92 18.5, 84 19, 77 17.5 C70 16, 65 21, 56 20.5 C46 20, 41 16, 33 18.5 C24 21.5, 19 29, 11 28 C6.5 27.4, 4 25, 4 21 Z"
        fill="url(#snowGradL)"
      />
      <path
        d="M14 10 C22 6.8, 32 7.5, 42 8.2 M56 7.5 C64 5.5, 74 5.8, 82 8.5"
        stroke="rgba(255,255,255,0.92)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>

    {/* Top-right plump sculpted snow cap */}
    <svg
      className="snow-cap snow-cap--right"
      viewBox="0 0 90 34"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="snowGradR" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#EDF2F8" />
          <stop offset="100%" stopColor="#CAD6E4" />
        </linearGradient>
      </defs>
      <path
        d="M86 21 C86 10, 76 4, 63 4 C54 4, 47 7, 39 5.5 C30 3.8, 21 3.5, 12 6.5 C5.5 8.8, 3 12, 4 15.5 C5 19, 13 18.5, 20 17 C28 15.5, 34 20.5, 44 19.5 C53 18.5, 59 15.5, 66 18.5 C73 21.5, 75 28.5, 81 27.5 C84.5 27, 86 24.5, 86 21 Z"
        fill="url(#snowGradR)"
      />
      <path
        d="M76 9.5 C68 6.8, 59 7.2, 50 8.2 M34 7.5 C26 6.2, 18 6.8, 12 9.2"
        stroke="rgba(255,255,255,0.92)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>

    {/* Holly berries & petite pinecones along the garland */}
    <HollyBerriesSvg className="garland-berries garland-berries--top-left" />
    <HollyBerriesSvg className="garland-berries garland-berries--top-right" />
    <HollyBerriesSvg className="garland-berries garland-berries--side-right" />

    <PineconeSvg className="garland-pinecone garland-pinecone--top" />
    <PineconeSvg className="garland-pinecone garland-pinecone--right" />

    {/* Dimensional red satin ribbon bow on the left garland */}
    <RibbonBowSvg />

    {/* 13 Warm Amber Breathing Fairy Lights */}
    <div className="garland-lights">
      {FAIRY_BULBS.map((bulb) => (
        <span
          key={bulb.id}
          className="garland-bulb"
          style={{
            left: bulb.left,
            top: bulb.top,
            width: `${bulb.size}px`,
            height: `${bulb.size}px`,
            animationDelay: `${bulb.delaySec}s`,
            animationDuration: `${bulb.durationSec}s`,
          }}
        />
      ))}
    </div>
  </div>
);
