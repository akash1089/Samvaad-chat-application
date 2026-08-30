import Avatar from "./Avatar.jsx";

export default function IncomingCallToast({ callState, incomingCall, onAccept, onReject }) {
  if (callState !== "incoming" || !incomingCall) return null;

  return (
    <div className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <div className="flex w-full max-w-sm items-center gap-3 rounded-2xl border border-ink/10 bg-white p-3 shadow-panel animate-bubble-in">
        <div className="relative">
          <span className="absolute inset-0 rounded-full bg-saffron/30 animate-pulse-ring" />
          <Avatar name={incomingCall.fromUser?.name} color={incomingCall.fromUser?.avatarColor} size={44} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{incomingCall.fromUser?.name}</p>
          <p className="text-xs text-charcoal/50">Incoming video call…</p>
        </div>
        <button
          onClick={onReject}
          className="focus-ring flex h-9 w-9 items-center justify-center rounded-full bg-rose-100 text-rose-600 transition hover:bg-rose-200"
          aria-label="Decline"
        >
          ✕
        </button>
        <button
          onClick={onAccept}
          className="focus-ring flex h-9 w-9 items-center justify-center rounded-full bg-vaad-teal text-white transition hover:brightness-95"
          aria-label="Accept"
        >
          ✓
        </button>
      </div>
    </div>
  );
}
