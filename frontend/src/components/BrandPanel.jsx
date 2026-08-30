import TickIcon from "./TickIcon.jsx";

// Signature element: three ghost bubbles that visually narrate the app's
// own core feature — a message moving from sent -> delivered -> seen —
// staged as an ambient, looping animation on the brand panel.
const stages = [
  { text: "Reached the venue?", status: "sent", delay: "0s" },
  { text: "On my way, 5 mins.", status: "delivered", delay: "0.15s" },
  { text: "See you there 🎉", status: "read", delay: "0.3s" },
];

export default function BrandPanel({ heading, sub }) {
  return (
    <div className="relative hidden md:flex flex-col justify-between overflow-hidden bg-ink text-paper px-12 py-10">
      {/* ambient gradient wash */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-plum/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 -left-16 h-72 w-72 rounded-full bg-saffron/20 blur-3xl" />

      <div className="relative z-10">
        <div className="flex items-center gap-2">
          <span className="font-display italic text-2xl text-saffron">सं</span>
          <span className="font-display text-2xl font-semibold tracking-tight">Samvaad</span>
        </div>
      </div>

      <div className="relative z-10 max-w-sm">
        <h1 className="font-display text-4xl leading-tight font-semibold mb-4">{heading}</h1>
        <p className="text-paper/60 text-[15px] leading-relaxed mb-10">{sub}</p>

        <div className="space-y-3">
          {stages.map((s, i) => (
            <div
              key={i}
              style={{ animationDelay: s.delay }}
              className="animate-bubble-in opacity-0 [animation-fill-mode:forwards] flex items-center gap-2 bg-white/[0.06] border border-white/10 backdrop-blur-sm rounded-2xl bubble-received px-4 py-2.5 w-fit max-w-[85%]"
            >
              <span className="text-sm text-paper/90">{s.text}</span>
              <TickIcon status={s.status} size={13} />
            </div>
          ))}
        </div>
      </div>

      <p className="relative z-10 text-xs text-paper/40">
        End-to-end presence, typing and read receipts — built on MERN, Socket.io &amp; WebRTC.
      </p>
    </div>
  );
}
