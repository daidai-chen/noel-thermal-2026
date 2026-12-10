import React from 'react';

export const BottomSnowfield: React.FC = () => {
  return (
    <div className="bottom-snowfield" aria-hidden="true">
      {/* Three collectible figurine-style snowmen flanking left & right snow hills */}
      <div className="snowfield-figurines">
        {/* === Left Snowman: Crimson Knitted Scarf + White Fluffy Earmuffs === */}
        <div className="snowman-slot snowman-slot--left">
          <svg
            className="snowman-svg snowman-svg--left"
            viewBox="0 0 88 96"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="snowBallL" cx="36%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="68%" stopColor="#F6F5F0" />
                <stop offset="100%" stopColor="#D3DDE8" />
              </radialGradient>
              <linearGradient id="scarfRedL" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#C9282D" />
                <stop offset="100%" stopColor="#851519" />
              </linearGradient>
              <radialGradient id="muffCream" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="72%" stopColor="#F4F1EA" />
                <stop offset="100%" stopColor="#CFD7E2" />
              </radialGradient>
            </defs>

            {/* Soft grounded contact shadow on snow slope */}
            <ellipse
              cx="44"
              cy="86"
              rx="23"
              ry="5.5"
              fill="rgba(104, 124, 150, 0.28)"
            />

            <g className="snowman-sway snowman-sway--left">
              {/* Twig arms */}
              <g
                stroke="#6C4932"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M23 58 L9 48 M14 52 L11 45 M16 53 L8 53" />
                <path d="M65 58 L79 49 M74 52 L77 45 M72 54 L80 54" />
              </g>

              {/* Lower plump body */}
              <circle cx="44" cy="65" r="21" fill="url(#snowBallL)" />
              {/* Subtle scarf cast shadow on torso */}
              <ellipse
                cx="44"
                cy="49"
                rx="14"
                ry="4"
                fill="rgba(120, 136, 158, 0.22)"
              />

              {/* Coal buttons */}
              <circle cx="44" cy="61" r="2.2" fill="#2A2C30" />
              <circle cx="44" cy="70" r="2.3" fill="#2A2C30" />

              {/* Head */}
              <circle cx="44" cy="35" r="14.5" fill="url(#snowBallL)" />

              {/* Earmuff headband */}
              <path
                d="M28.5 34 C29 19, 59 19, 59.5 34"
                stroke="#434750"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              {/* Fluffy white earmuffs */}
              <ellipse
                cx="28.5"
                cy="35"
                rx="5.4"
                ry="6.4"
                fill="url(#muffCream)"
                stroke="#DDE3EC"
                strokeWidth="0.9"
              />
              <ellipse
                cx="59.5"
                cy="35"
                rx="5.4"
                ry="6.4"
                fill="url(#muffCream)"
                stroke="#DDE3EC"
                strokeWidth="0.9"
              />

              {/* Eyes & rosy cheeks */}
              <circle cx="39.5" cy="32.5" r="1.75" fill="#23252A" />
              <circle cx="49" cy="32.5" r="1.75" fill="#23252A" />
              <circle cx="39" cy="31.9" r="0.55" fill="#FFFFFF" />
              <circle cx="48.5" cy="31.9" r="0.55" fill="#FFFFFF" />
              <ellipse
                cx="36.2"
                cy="36.2"
                rx="2.6"
                ry="1.6"
                fill="rgba(232, 128, 128, 0.36)"
              />
              <ellipse
                cx="52.2"
                cy="36.2"
                rx="2.6"
                ry="1.6"
                fill="rgba(232, 128, 128, 0.36)"
              />

              {/* Cheerful dotted smile */}
              <path
                d="M40.5 39.2 Q44.2 41.6 48 39.2"
                stroke="#2C2E33"
                strokeWidth="1.25"
                strokeLinecap="round"
                fill="none"
              />

              {/* Carrot nose */}
              <path
                d="M44.2 34.8 L54.2 36.8 L44.2 38.4 Z"
                fill="#EE722E"
              />
              <path
                d="M44.8 35.6 L51.5 36.7"
                stroke="#FFAA6B"
                strokeWidth="0.8"
                strokeLinecap="round"
              />

              {/* Deep crimson knitted scarf wrap + draping tasseled tail */}
              <path
                d="M31 44.5 C36 48.5, 52 48.5, 57 44.5 C58 47, 57.5 50.5, 55.5 52 C50 54.8, 38 54.8, 32.5 52 C30.5 50.5, 30 47, 31 44.5 Z"
                fill="url(#scarfRedL)"
              />
              {/* Hanging knitted scarf tail */}
              <path
                d="M49 50 L55 51 L58 66 L50.5 67 Z"
                fill="#9E1A1E"
              />
              {/* Knitted rib texture lines & fringe */}
              <g
                stroke="rgba(255, 224, 218, 0.32)"
                strokeWidth="1"
                strokeLinecap="round"
              >
                <line x1="36" y1="47.2" x2="35.5" y2="51.6" />
                <line x1="41.5" y1="48" x2="41.2" y2="52.5" />
                <line x1="47" y1="48" x2="47.2" y2="52.5" />
                <line x1="52.5" y1="47.2" x2="53" y2="51.6" />
                <line x1="51.5" y1="67" x2="51.2" y2="69.5" />
                <line x1="54.2" y1="66.8" x2="54.2" y2="69.6" />
                <line x1="57" y1="66.2" x2="57.3" y2="69" />
              </g>
            </g>
          </svg>
        </div>

        {/* === Right Snowman Duo: Big Snowman (Pine-Green Top Hat) + Little Tilted-Up Snowman === */}
        <div className="snowman-slot snowman-slot--right">
          <svg
            className="snowman-svg snowman-svg--right"
            viewBox="0 0 132 106"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="snowBallR" cx="35%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="68%" stopColor="#F6F5F0" />
                <stop offset="100%" stopColor="#D1DCE8" />
              </radialGradient>
              <linearGradient id="hatGreen" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2B6246" />
                <stop offset="100%" stopColor="#143323" />
              </linearGradient>
              <linearGradient id="scarfRedR" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#D42D30" />
                <stop offset="100%" stopColor="#8C161A" />
              </linearGradient>
            </defs>

            {/* Grounded contact shadows for both snowmen */}
            <ellipse
              cx="84"
              cy="95"
              rx="24"
              ry="5.5"
              fill="rgba(104, 124, 150, 0.28)"
            />
            <ellipse
              cx="36"
              cy="96"
              rx="15"
              ry="4.2"
              fill="rgba(104, 124, 150, 0.26)"
            />

            {/* --- Big Snowman (Right) --- */}
            <g className="snowman-sway snowman-sway--big">
              {/* Twig arms */}
              <g
                stroke="#6C4932"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M104 66 L119 56 M114 59 L117 53 M113 61 L120 62" />
                <path d="M64 67 L52 63" />
              </g>

              {/* Lower body */}
              <circle cx="84" cy="74" r="21.5" fill="url(#snowBallR)" />
              <ellipse
                cx="84"
                cy="57"
                rx="14"
                ry="4"
                fill="rgba(120, 136, 158, 0.22)"
              />

              {/* Coal buttons */}
              <circle cx="84" cy="70" r="2.2" fill="#2A2C30" />
              <circle cx="84" cy="79" r="2.3" fill="#2A2C30" />

              {/* Head */}
              <circle cx="84" cy="43" r="14.5" fill="url(#snowBallR)" />

              {/* Eyes, blush & carrot nose facing slightly toward little snowman */}
              <circle cx="79" cy="40.5" r="1.75" fill="#23252A" />
              <circle cx="88" cy="40.5" r="1.75" fill="#23252A" />
              <circle cx="78.5" cy="39.9" r="0.55" fill="#FFFFFF" />
              <circle cx="87.5" cy="39.9" r="0.55" fill="#FFFFFF" />
              <ellipse
                cx="75.8"
                cy="44.2"
                rx="2.4"
                ry="1.5"
                fill="rgba(232, 128, 128, 0.34)"
              />
              <ellipse
                cx="91.2"
                cy="44.2"
                rx="2.4"
                ry="1.5"
                fill="rgba(232, 128, 128, 0.34)"
              />
              <path
                d="M79.5 47.4 Q83.5 49.8 87.2 47.4"
                stroke="#2C2E33"
                strokeWidth="1.25"
                strokeLinecap="round"
                fill="none"
              />
              {/* Carrot nose */}
              <path d="M83 42.8 L73.5 44.8 L83 46.2 Z" fill="#EC6F2C" />

              {/* Pine-green top hat with red ribbon & tiny holly accent */}
              <g transform="rotate(6 84 29)">
                {/* Brim */}
                <ellipse cx="84" cy="30.5" rx="18" ry="4" fill="#173A28" />
                {/* Crown */}
                <path
                  d="M72 30 L74 11 C74.3 9.5, 93.7 9.5, 94 11 L96 30 Z"
                  fill="url(#hatGreen)"
                />
                {/* Top highlight */}
                <ellipse
                  cx="84"
                  cy="11.2"
                  rx="10"
                  ry="2.2"
                  fill="#377756"
                />
                {/* Red satin ribbon band */}
                <path
                  d="M72.4 26.2 Q84 28.6 95.6 26.2 L95.9 29.8 Q84 32.2 72.1 29.8 Z"
                  fill="#C82528"
                />
                {/* Tiny holly berry on hat brim */}
                <circle cx="92.5" cy="28.2" r="2" fill="#E33232" />
                <circle cx="95.2" cy="27.2" r="1.6" fill="#C41E22" />
              </g>

              {/* Red knitted scarf */}
              <path
                d="M71 52.5 C76 56.5, 92 56.5, 97 52.5 C98 55, 97.5 58.2, 95.5 59.8 C90 62.6, 78 62.6, 72.5 59.8 C70.5 58.2, 70 55, 71 52.5 Z"
                fill="url(#scarfRedR)"
              />
              <path
                d="M75 58 L81.5 59 L79 73 L72 72 Z"
                fill="#A31B1F"
              />
            </g>

            {/* --- Small Baby Snowman (Snuggled on the left, tilting slightly upward) --- */}
            <g className="snowman-sway snowman-sway--small">
              {/* Cute tiny twig arms */}
              <g
                stroke="#6C4932"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M23 77 L13 69 M17 72 L15 67" />
                <path d="M49 77 L56 71" />
              </g>

              {/* Small lower body */}
              <circle cx="36" cy="82" r="14" fill="url(#snowBallR)" />
              <circle cx="36" cy="80" r="1.5" fill="#2A2C30" />
              <circle cx="36" cy="86.5" r="1.6" fill="#2A2C30" />

              {/* Head gently tilted upward toward the big snowman & falling snow */}
              <g transform="rotate(-10 36 62)">
                <circle cx="36" cy="61" r="10.2" fill="url(#snowBallR)" />
                {/* Eyes looking gently up-right */}
                <circle cx="33.5" cy="58.4" r="1.35" fill="#23252A" />
                <circle cx="40.2" cy="58" r="1.35" fill="#23252A" />
                <circle cx="33.1" cy="57.9" r="0.45" fill="#FFFFFF" />
                <circle cx="39.8" cy="57.5" r="0.45" fill="#FFFFFF" />
                {/* Rosy cheeks */}
                <ellipse
                  cx="31"
                  cy="61.2"
                  rx="1.9"
                  ry="1.2"
                  fill="rgba(232, 128, 128, 0.38)"
                />
                <ellipse
                  cx="42.4"
                  cy="60.8"
                  rx="1.9"
                  ry="1.2"
                  fill="rgba(232, 128, 128, 0.38)"
                />
                {/* Cute upturned carrot nose */}
                <path d="M37.4 59.8 L45.2 58.6 L37.8 62.2 Z" fill="#F07630" />
                {/* Happy smile */}
                <path
                  d="M34.5 63.8 Q37.2 65.4 39.8 63.4"
                  stroke="#2C2E33"
                  strokeWidth="1.05"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* Petite cozy burgundy-gold mini scarf */}
              <path
                d="M27.5 68.5 C31.5 71.5, 40.5 71.5, 44.5 68.5 C45.2 70.5, 44.8 72.8, 43.2 73.8 C39.5 75.6, 32.5 75.6, 28.8 73.8 C27.2 72.8, 26.8 70.5, 27.5 68.5 Z"
                fill="#C4332B"
              />
              <path
                d="M39 72.8 L43.5 73 L45 81 L40.2 81.5 Z"
                fill="#9E211C"
              />
              <line
                x1="40.5"
                y1="78.8"
                x2="44.6"
                y2="78.4"
                stroke="#F5C76B"
                strokeWidth="1.2"
              />
            </g>
          </svg>
        </div>
      </div>

      {/* Two-layer soft undulating snow hills anchored to bottom */}
      <svg
        className="snowfield-hills"
        viewBox="0 0 420 120"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="snowHillBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E6EDF5" />
            <stop offset="52%" stopColor="#DCE3EC" />
            <stop offset="100%" stopColor="#C3CFE0" />
          </linearGradient>
          <linearGradient id="snowHillFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FAF9F5" />
            <stop offset="32%" stopColor="#F6F5F0" />
            <stop offset="100%" stopColor="#EAE7DF" />
          </linearGradient>
        </defs>

        {/* Back shaded snow hill (cool blue-gray depth gradient) */}
        <path
          d="M-6 50 C48 28, 102 32, 162 54 C216 74, 266 64, 320 42 C362 25, 396 28, 426 40 L426 122 L-6 122 Z"
          fill="url(#snowHillBack)"
        />

        {/* Soft cast shadow along crest of front snow hill */}
        <path
          d="M-6 69 C58 50, 128 60, 198 76 C268 92, 342 64, 426 52 L426 60 C342 72, 268 100, 198 84 C128 68, 58 58, -6 77 Z"
          fill="rgba(122, 140, 164, 0.16)"
        />

        {/* Front warm-white rolling snow slope (#F6F5F0) */}
        <path
          d="M-6 66 C58 47, 128 57, 198 73 C268 89, 342 61, 426 49 L426 122 L-6 122 Z"
          fill="url(#snowHillFront)"
        />

        {/* Crisp luminous snow rim highlight */}
        <path
          d="M-6 66 C58 47, 128 57, 198 73 C268 89, 342 61, 426 49"
          stroke="rgba(255, 255, 255, 0.9)"
          strokeWidth="1.8"
          fill="none"
        />
      </svg>

      {/* Safe-area bottom extension so snow reaches the very bottom edge on iPhone */}
      <div className="snowfield-safe-fill" />
    </div>
  );
};
