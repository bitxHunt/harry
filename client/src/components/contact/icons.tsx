const Icon = ({ path, stroke }: { path: string; stroke?: number }) => (
  <svg viewBox="0 0 16 16" className="size-[23px] flex-none" aria-hidden="true">
    <path
      d={path}
      fill={stroke ? "none" : "currentColor"}
      stroke={stroke ? "currentColor" : undefined}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const MailIcon = () => <Icon stroke={1.4} path="M1.5 3.5H14.5V12.5H1.5ZM1.5 4 8 9 14.5 4" />;

export const LinkedInIcon = () => (
  <Icon path="M1.2 0H14.8C15.5 0 16 .5 16 1.2V14.8C16 15.5 15.5 16 14.8 16H1.2C.5 16 0 15.5 0 14.8V1.2C0 .5.5 0 1.2 0ZM2.4 6V13.6H4.7V6ZM3.5 2.3A1.35 1.35 0 1 0 3.5 5 1.35 1.35 0 0 0 3.5 2.3ZM6.2 6V13.6H8.5V9.8C8.5 8.8 8.7 7.9 9.9 7.9 11.1 7.9 11.2 9 11.2 9.9V13.6H13.6V9.4C13.6 7.4 13.1 5.8 10.8 5.8 9.6 5.8 8.9 6.4 8.5 7V6Z" />
);

export const DocumentIcon = () => (
  <Icon stroke={1.35} path="M3 1.5H9.5L13 5V14.5H3ZM9.5 1.5V5H13M5.3 8H10.7M5.3 10.3H10.7M5.3 12.3H8.6" />
);

/** The small arrow a link shows while it is pointed at. */
export const LinkArrow = ({ className }: { className: string }) => (
  <svg viewBox="0 0 20 12" className={className} aria-hidden="true">
    <path
      d="M1 6.3C6 5.6 12 5.7 18 6M13 1.5 18.5 6 13 10.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
