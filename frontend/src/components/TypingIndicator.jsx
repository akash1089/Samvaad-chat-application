// The "audio wave" — three bars pulsing at staggered offsets, echoing
// the app's dialogue theme instead of the generic three-dot bounce.
export default function TypingIndicator({ name }) {
  return (
    <div className="flex items-center gap-2 px-1 animate-bubble-in">
      <div className="flex items-end gap-0.5 rounded-2xl bubble-received bg-white border border-ink/5 px-3 py-2.5 shadow-bubble">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1 h-3 rounded-full bg-charcoal/30 animate-wave origin-bottom"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
      {name && <span className="text-xs text-charcoal/40">{name} is typing…</span>}
    </div>
  );
}
