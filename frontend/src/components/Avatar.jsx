// Initials avatar with an online-presence ring, used throughout the app.
export default function Avatar({ name, color = "#E8873A", isOnline, size = 40 }) {
  const initials = (name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        className="flex items-center justify-center rounded-full text-white font-semibold select-none"
        style={{ width: size, height: size, backgroundColor: color, fontSize: size * 0.38 }}
      >
        {initials}
      </div>
      {isOnline && (
        <span
          className="absolute bottom-0 right-0 rounded-full bg-vaad-teal ring-2 ring-paper"
          style={{ width: size * 0.28, height: size * 0.28 }}
        />
      )}
    </div>
  );
}
