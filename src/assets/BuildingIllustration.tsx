export function BuildingIllustration() {
  return (
    <svg
      viewBox="0 0 420 320"
      className="mx-auto w-full max-w-md"
      role="img"
      aria-label="Illustration of a modern PG building"
    >
      <defs>
        <linearGradient id="stayops-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="420" height="320" fill="url(#stayops-sky)" rx="24" />
      <rect x="52" y="254" width="316" height="10" rx="5" fill="#3d2f96" opacity="0.45" />
      <rect x="64" y="96" width="84" height="160" rx="10" fill="#ffffff" opacity="0.95" />
      <rect x="156" y="48" width="116" height="208" rx="10" fill="#f4f1ff" />
      <rect x="280" y="120" width="76" height="136" rx="10" fill="#ffffff" opacity="0.92" />
      {[0, 1, 2, 3, 4].map((row) =>
        [0, 1].map((col) => (
          <rect
            key={`l-${row}-${col}`}
            x={82 + col * 30}
            y={114 + row * 26}
            width="18"
            height="16"
            rx="3"
            fill="#6C5DD3"
            opacity={row === 4 && col === 0 ? 0.35 : 0.75}
          />
        )),
      )}
      {[0, 1, 2, 3, 4].map((row) =>
        [0, 1, 2].map((col) => (
          <rect
            key={`c-${row}-${col}`}
            x={172 + col * 32}
            y={68 + row * 26}
            width="20"
            height="16"
            rx="3"
            fill="#6C5DD3"
            opacity={0.55 + ((row + col) % 3) * 0.12}
          />
        )),
      )}
      {[0, 1, 2, 3].map((row) =>
        [0, 1].map((col) => (
          <rect
            key={`r-${row}-${col}`}
            x={296 + col * 28}
            y={140 + row * 26}
            width="16"
            height="14"
            rx="3"
            fill="#6C5DD3"
            opacity="0.7"
          />
        )),
      )}
      <rect x="196" y="214" width="36" height="42" rx="6" fill="#0F182E" />
      <circle cx="226" cy="236" r="2.5" fill="#C4B5FD" />
    </svg>
  );
}
