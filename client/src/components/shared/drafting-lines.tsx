// Faint geometry behind the writing, like an old drafting sheet. Fills its positioned parent.
export const DraftingLines = () => (
  <svg
    viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMid slice"
    className="pointer-events-none absolute inset-0 size-full opacity-20"
    aria-hidden="true"
  >
    <g fill="none" stroke="#7a4c1d" strokeWidth="2">
      <circle cx="1230" cy="190" r="170" />
      <circle cx="1230" cy="190" r="250" strokeDasharray="3 12" />
      <circle cx="1230" cy="190" r="60" />
      <path d="M1230 190 210 760M1230 190 1440 620M210 760 0 300" />
      <circle cx="210" cy="760" r="140" />
      <circle cx="210" cy="760" r="215" strokeDasharray="3 12" />
      <path d="M640 690 760 880H520Z" />
      <path d="M660 730 730 850H590Z" strokeDasharray="3 9" />
      <rect x="60" y="120" width="130" height="130" transform="rotate(18 125 185)" />
      <rect x="90" y="150" width="70" height="70" transform="rotate(18 125 185)" strokeDasharray="3 9" />
      <path d="M1010 700 1090 660 1170 700 1170 790 1090 830 1010 790Z" />
      <path d="M1090 660V745M1010 790 1090 745 1170 790" />
    </g>
    <g fill="#7a4c1d">
      <circle cx="1230" cy="190" r="7" />
      <circle cx="210" cy="760" r="7" />
      <circle cx="640" cy="690" r="5" />
      <circle cx="1090" cy="745" r="5" />
    </g>
  </svg>
);
