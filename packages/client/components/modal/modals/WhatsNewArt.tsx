/**
 * Open gift with everything that is new flying out of it
 */
export function WhatsNewArt() {
  return (
    <svg
      viewBox="0 0 480 210"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="wn-sky" cx="50%" cy="85%" r="85%">
          <stop offset="0" stop-color="#8a2a20" />
          <stop offset=".55" stop-color="#3a1210" />
          <stop offset="1" stop-color="#140809" />
        </radialGradient>
        <radialGradient id="wn-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#ffd9a8" stop-opacity=".95" />
          <stop offset=".5" stop-color="#ff8a5e" stop-opacity=".4" />
          <stop offset="1" stop-color="#ff6b5e" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="wn-front" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ff8272" />
          <stop offset="1" stop-color="#c93c31" />
        </linearGradient>
        <linearGradient id="wn-side" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#a82c24" />
          <stop offset="1" stop-color="#701812" />
        </linearGradient>
        <linearGradient id="wn-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffe9a6" />
          <stop offset="1" stop-color="#e79a35" />
        </linearGradient>
      </defs>
      <rect width="480" height="210" fill="url(#wn-sky)" />
      <g fill="none" stroke="#ff6b5e" stroke-opacity=".22">
        <path d="M-20 150C90 60 150 190 250 90S420 40 510 100" />
        <path d="M-20 175C110 90 170 215 270 115S430 70 510 130" />
        <path d="M-20 60C70 10 120 90 210 40S390-10 510 40" />
      </g>
      <g fill="#ffd9c9">
        <circle cx="52" cy="38" r="1.6" />
        <circle cx="112" cy="84" r="1.1" />
        <circle cx="428" cy="46" r="1.7" />
        <circle cx="386" cy="104" r="1.1" />
        <circle cx="30" cy="122" r="1.2" />
        <circle cx="456" cy="138" r="1.3" />
        <circle cx="180" cy="20" r="1.2" />
        <circle cx="318" cy="18" r="1.4" />
      </g>

      <ellipse cx="240" cy="122" rx="150" ry="92" fill="url(#wn-glow)" />
      <path
        d="M196 128 150 8h52l26 120zM284 128 330 8h-52l-26 120z"
        fill="#ffd9a8"
        opacity=".16"
      />

      {/* chat bubble */}
      <g transform="rotate(-11 128 78)">
        <path
          d="M88 48h74a14 14 0 0 1 14 14v28a14 14 0 0 1-14 14h-46l-18 15v-15H88a14 14 0 0 1-14-14V62a14 14 0 0 1 14-14z"
          fill="#fff4ee"
        />
        <path
          d="M176 76v14a14 14 0 0 1-14 14h-46l-18 15v-15H88a14 14 0 0 1-13-9c40 3 80 0 101-19z"
          fill="#ffcdbd"
        />
        <rect x="90" y="64" width="54" height="7" rx="3.5" fill="#ff6b5e" />
        <rect x="90" y="79" width="36" height="7" rx="3.5" fill="#e2a596" />
      </g>

      {/* tag of a server */}
      <g transform="rotate(9 356 62)">
        <rect x="306" y="42" width="104" height="38" rx="11" fill="#231a1d" />
        <rect
          x="306.5"
          y="42.5"
          width="103"
          height="37"
          rx="10.5"
          fill="none"
          stroke="#5b4044"
        />
        <path
          d="m327 49 3.700 7.800 8.500 1.100-6.200 5.900 1.500 8.500-7.500-4.200-7.500 4.200 1.500-8.500-6.200-5.900 8.500-1.100z"
          fill="#ffd24a"
        />
        <path
          d="m327 61.500 12.200-3.600-6.200 5.900 1.500 8.500-7.500-4.200z"
          fill="#e39a2c"
        />
        <text
          x="347"
          y="67.5"
          fill="#fff4ee"
          font-size="18"
          font-weight="800"
          font-family="inherit"
        >
          NEW
        </text>
      </g>

      {/* bot */}
      <g transform="rotate(-7 240 52)">
        <path d="M240 20v12" stroke="#b9c0cc" stroke-width="4" />
        <circle cx="240" cy="17" r="5.5" fill="#ff6b5e" />
        <circle cx="238.5" cy="15.5" r="1.8" fill="#ffc4ba" />
        <rect x="210" y="30" width="60" height="46" rx="15" fill="#e8ecf4" />
        <path
          d="M270 48v13a15 15 0 0 1-15 15h-30a15 15 0 0 1-14-9.500c28 3 50-2 59-18.500z"
          fill="#b4bccb"
        />
        <rect x="217" y="40" width="46" height="23" rx="11" fill="#221a24" />
        <circle cx="230" cy="51" r="4.5" fill="#4ff0d0" />
        <circle cx="250" cy="51" r="4.5" fill="#4ff0d0" />
        <circle cx="231.5" cy="49.5" r="1.4" fill="#fff" />
        <circle cx="251.5" cy="49.5" r="1.4" fill="#fff" />
        <rect x="203" y="46" width="7" height="15" rx="3" fill="#8f98aa" />
        <rect x="270" y="46" width="7" height="15" rx="3" fill="#8f98aa" />
      </g>

      {/* confetti */}
      <g>
        <path d="m176 34 9 4-5 7z" fill="#36e0c8" />
        <path d="m300 98 8-5 3 9z" fill="#8f7bff" />
        <path d="m64 132 8 2-4 7z" fill="#ffd24a" />
        <path d="m420 112 9-3-1 9z" fill="#ff8a7d" />
        <rect
          x="292"
          y="30"
          width="5"
          height="11"
          rx="2"
          transform="rotate(34 294 35)"
          fill="#ffd24a"
        />
        <rect
          x="188"
          y="96"
          width="5"
          height="11"
          rx="2"
          transform="rotate(-28 190 101)"
          fill="#f277c6"
        />
        <rect
          x="396"
          y="18"
          width="5"
          height="11"
          rx="2"
          transform="rotate(62 398 23)"
          fill="#36e0c8"
        />
        <rect
          x="44"
          y="74"
          width="5"
          height="11"
          rx="2"
          transform="rotate(24 46 79)"
          fill="#8f7bff"
        />
        <path
          d="M446 78q8-8 4 4t6 6"
          fill="none"
          stroke="#ffd24a"
          stroke-width="3"
          stroke-linecap="round"
        />
        <path
          d="M30 94q8-6 5 4t7 4"
          fill="none"
          stroke="#ff8a7d"
          stroke-width="3"
          stroke-linecap="round"
        />
      </g>

      {/* lid, thrown to the side */}
      <g transform="rotate(27 338 132)">
        <path d="M296 122h88l6 18h-100z" fill="url(#wn-front)" />
        <path d="M290 140h100v9H290z" fill="#8d231b" />
        <path d="M330 122h20l2 27h-24z" fill="url(#wn-gold)" />
        <path
          d="M340 122c-8-20-34-19-31-6 2 8 19 8 31 6zm0 0c8-20 34-19 31-6-2 8-19 8-31 6z"
          fill="url(#wn-gold)"
        />
        <path
          d="M340 121c-7-10-21-12-22-6s12 7 22 6zm0 0c7-10 21-12 22-6s-12 7-22 6z"
          fill="#a95d17"
        />
      </g>

      {/* box */}
      <path d="M176 132h128l-14 14H190z" fill="#3b0f0b" />
      <path d="M190 146h100l14-14H176z" fill="#ffcf93" opacity=".55" />
      <path d="M180 146h92v64h-86z" fill="url(#wn-front)" />
      <path d="m272 146 32-14-5 78h-27z" fill="url(#wn-side)" />
      <path
        d="m180 146-4-14h128l-32 14z"
        fill="none"
        stroke="#ffb3a6"
        stroke-width="1.5"
      />
      <path d="M216 146h22v64h-21z" fill="url(#wn-gold)" />
      <path d="m284 140.800 9-4-3.500 73.200H283z" fill="#c97c25" />
      <path d="M180 146h92v7h-91.500z" fill="#fff" opacity=".2" />
      <path
        d="M187 160v42"
        stroke="#ffb3a6"
        stroke-width="2.5"
        stroke-linecap="round"
        opacity=".6"
      />
    </svg>
  );
}
