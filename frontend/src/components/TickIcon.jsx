// The core visual language of Samvaad's delivery states:
//  sent      -> single grey tick
//  delivered -> double grey tick
//  read      -> double tick in Samvaad teal
export default function TickIcon({ status, size = 16, className = "" }) {
  const colorClass = status === "read" ? "text-vaad-teal" : "text-charcoal/40";

  if (status === "sent") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        className={`${colorClass} ${className}`}
        aria-label="Sent"
      >
        <path
          d="M4 10.5L7.5 14L16 5.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // delivered or read -> double tick
  return (
    <svg
      width={size + 5}
      height={size}
      viewBox="0 0 25 20"
      fill="none"
      className={`${colorClass} ${className} transition-colors duration-300`}
      aria-label={status === "read" ? "Seen" : "Delivered"}
    >
      <path
        d="M1 10.5L4.5 14L13 5.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 10.5L11.5 14L20 5.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
