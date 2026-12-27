interface BrushArrowProps {
  className: string;
  /** points left instead of right */
  back?: boolean;
}

export const BrushArrow = ({ className, back = false }: BrushArrowProps) => (
  <svg viewBox="0 0 34 14" className={className} aria-hidden="true">
    <path
      d="M1 8C10 6 20 8 31 7M24 1C26 4 29 6 32 7 29 8 26 10 24 13"
      transform={back ? "matrix(-1 0 0 1 34 0)" : undefined}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);
