export default function AppLogo({
  width = 100,
  height = 100,
  inverted = false,
}: {
  width?: number;
  height?: number;
  inverted?: boolean;
}) {
  const shield = inverted ? "white" : "#0d9488";
  const lock = inverted ? "#0d9488" : "white";
  const keyhole = inverted ? "white" : "#0d9488";

  return (
    <div className="flex items-center justify-center">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        width={width}
        height={height}
      >
        <path
          d="M50 8L88 24V52C88 70 72 86 50 95C28 86 12 70 12 52V24Z"
          fill={shield}
        />
        <rect x="34" y="50" width="32" height="24" rx="4" fill={lock} />
        <path
          d="M38 50V41C38 32.7 62 32.7 62 41V50"
          fill="none"
          stroke={lock}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="50" cy="61" r="3.5" fill={keyhole} />
        <rect x="48.5" y="61" width="3" height="6" rx="1.5" fill={keyhole} />
      </svg>
    </div>
  );
}
