import React from "react";

interface IconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

/** Sculpted luxury perfume flacon — fine-line haute-parfumerie emblem */
export function FlaconIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.35}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M9.5 3h5v3h-5z" />
      <path d="M10.5 6v2.2h3V6" />
      <rect x="5.5" y="8.2" width="13" height="12.8" rx="3" />
      <rect x="8.5" y="11.5" width="7" height="5.5" rx="0.8" />
      <path d="M10.5 14.25h3" />
    </svg>
  );
}

/** Resinous oudh essence droplet with subtle inner gleam */
export function OudhDropIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.35}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12 2.75C12 2.75 6 10.1 6 14.5a6 6 0 0 0 12 0C18 10.1 12 2.75 12 2.75Z" />
      <path d="M9.5 15.2a2.6 2.6 0 0 0 2.5 2.3" />
    </svg>
  );
}

/** Editorial four-point brilliance star for top notes & highlights */
export function BrillianceStarIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.35}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12 2.5 14.4 9.6 21.5 12l-7.1 2.4L12 21.5l-2.4-7.1L2.5 12l7.1-2.4L12 2.5Z" />
    </svg>
  );
}

/** Atelier geometric seal — Mumbai Craftsmanship */
export function AtelierSealIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.35}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12 2.5 15 5h4v4l2.5 3-2.5 3v4h-4l-3 2.5L9 19H5v-4l-2.5-3L5 9V5h4l3-2.5Z" />
      <path d="m9.2 12.2 1.9 1.9 3.8-4.1" />
    </svg>
  );
}

/** Refined geometric prepaid vault lock */
export function VaultShieldIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.35}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12 2.75 5 5.6v5.9c0 4.6 3 8.5 7 9.75 4-1.25 7-5.15 7-9.75V5.6L12 2.75Z" />
      <rect x="9.5" y="11" width="5" height="4.2" rx="0.8" />
      <path d="M10.6 11V9.6a1.4 1.4 0 0 1 2.8 0V11" />
    </svg>
  );
}

/** Boutique shopping tote with arched handle */
export function BoutiqueBagIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.35}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M5.5 8.5h13l-1 11.5a1.5 1.5 0 0 1-1.5 1.35H8a1.5 1.5 0 0 1-1.5-1.35l-1-11.5Z" />
      <path d="M9 8.5V6.75a3 3 0 0 1 6 0V8.5" />
    </svg>
  );
}

/** Layered floral/spice heart emblem */
export function HeartAccordIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.35}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12 3.5 19.5 12 12 20.5 4.5 12 12 3.5Z" />
      <circle cx="12" cy="12" r="2.2" />
    </svg>
  );
}
