export default function BrandCrest({ className = 'h-10 w-10', onDark = false }) {
  return (
    <svg
      viewBox="0 0 64 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="maraasBurgundy" x1="30" y1="10" x2="54" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A31934" />
          <stop offset="55%" stopColor="#7E1025" />
          <stop offset="100%" stopColor="#5C0A1A" />
        </linearGradient>
      </defs>
      {/* Stylized interlocking G */}
      <path
        d="M28.5 10.5 C16.5 10.5 8 17.8 8 27.2 C8 36.6 16.2 43 29 43 L44 43 L36.5 34.5 L24 34.5 L24 28.5 L38.5 28.5"
        stroke={onDark ? '#FFFFFF' : '#1A1013'}
        strokeWidth="5.4"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      {/* Interlocking M in rich burgundy */}
      <path
        d="M30.5 23.5 L30.5 10.5 L41.5 19.2 L52.5 10.5 L52.5 43 L46.5 36.8 L46.5 21.6 L41.5 25.8 L36.5 21.6 L36.5 23.5 Z"
        fill="url(#maraasBurgundy)"
      />
    </svg>
  );
}
