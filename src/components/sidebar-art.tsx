/** Decorative skyline and hills for the foot of the sidebar. */
export function SidebarArt() {
  return (
    <svg
      viewBox="0 0 240 170"
      className="block w-full"
      aria-hidden="true"
      preserveAspectRatio="xMidYMax slice"
    >
      <g className="fill-primary/10">
        <rect x="26" y="62" width="9" height="80" rx="3" />
        <path d="M30.5 44c7 7 8 13 4 19h-8c-4-6-3-12 4-19z" />
        <rect x="52" y="104" width="74" height="40" />
        <path d="M60 106c0-20 14-26 29-40 15 14 29 20 29 40z" />
        <rect x="88" y="52" width="2" height="16" />
        <rect x="138" y="88" width="8" height="56" rx="3" />
        <path d="M142 72c6 6 7 12 3 17h-6c-4-5-3-11 3-17z" />
      </g>
      <path d="M0 118c46-12 80 8 124 26 40 15 82 8 116-4v30H0z" className="fill-secondary/35" />
      <path d="M0 136c50 2 82 22 140 24 40 1 74-8 100-16v26H0z" className="fill-primary/30" />
    </svg>
  );
}
