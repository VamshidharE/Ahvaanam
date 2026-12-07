"use client";

import { useBlushBliss } from "../context";

interface CircularStampProps {
  text?: string;
  centerLabel?: string;
  size?: number;
  className?: string;
  accentColor?: string;
  ringColor?: string;
}

/**
 * Editorial rotating circular stamp seal.
 */
export function CircularStamp({
  text,
  centerLabel = "01",
  size = 86,
  className = "",
  accentColor = "#B86B77",
  ringColor = "#FBF5F2",
}: CircularStampProps) {
  const { data } = useBlushBliss();
  const resolvedText =
    text ??
    `${data.invitation.city.toUpperCase()} · ${data.invitation.dateDisplay.toUpperCase()} · ${data.families.firstSide.firstName} & ${data.families.secondSide.firstName} · `;
  const id = `stamp-path-${centerLabel.replace(/[^a-zA-Z0-9]/g, "")}-${size}`;

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full animate-[spin_18s_linear_infinite] motion-reduce:animate-none"
      >
        <defs>
          <path
            id={id}
            d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
          />
        </defs>
        <circle
          cx="60"
          cy="60"
          r="55"
          fill="none"
          stroke={ringColor}
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <text
          fill={ringColor}
          fontSize="8.3"
          fontWeight="700"
          letterSpacing="2.4"
          className="font-mono-tech uppercase"
        >
          <textPath href={`#${id}`} startOffset="0%">
            {resolvedText}
          </textPath>
        </text>
      </svg>
      <span
        className="absolute inset-0 m-auto flex items-center justify-center rounded-full font-mono-tech text-[11px] font-bold tracking-wider"
        style={{
          width: size * 0.42,
          height: size * 0.42,
          backgroundColor: accentColor,
          color: "#FBF5F2",
        }}
      >
        {centerLabel}
      </span>
    </div>
  );
}
