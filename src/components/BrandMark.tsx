interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 32, className = '' }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="zyqorix-z-grad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="52%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id="zyqorix-z-edge" x1="12" y1="54" x2="52" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#C4B5FD" />
        </linearGradient>
      </defs>
      {/* Precision octagonal shield frame */}
      <polygon
        points="16,4 48,4 60,16 60,48 48,60 16,60 4,48 4,16"
        fill="#0D101B"
        stroke="url(#zyqorix-z-edge)"
        strokeWidth="2"
      />
      {/* Sculpted geometric Z-blade */}
      <path
        d="M15 17H49L43.5 25H29.5L49 47H15L20.5 39H34.5L15 17Z"
        fill="url(#zyqorix-z-grad)"
      />
      {/* Tactical cyan apex cut */}
      <path d="M49 17L43.5 25H49V17Z" fill="#22D3EE" fillOpacity="0.45" />
      <path d="M15 47L20.5 39H15V47Z" fill="#A78BFA" fillOpacity="0.45" />
    </svg>
  );
}
