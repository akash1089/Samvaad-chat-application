import { useEffect, useRef, useState } from "react";
import Avatar from "./Avatar.jsx";

export default function VideoCallModal({ callState, peer, localStream, remoteStream, onEnd }) {
  const localRef = useRef(null);
  const remoteRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);

  useEffect(() => {
    if (localRef.current) localRef.current.srcObject = localStream || null;
  }, [localStream]);

  useEffect(() => {
    if (remoteRef.current) remoteRef.current.srcObject = remoteStream || null;
  }, [remoteStream]);

  if (callState !== "outgoing" && callState !== "active") return null;

  const toggleMute = () => {
    localStream?.getAudioTracks().forEach((t) => (t.enabled = muted));
    setMuted((m) => !m);
  };

  const toggleCamera = () => {
    localStream?.getVideoTracks().forEach((t) => (t.enabled = cameraOff));
    setCameraOff((c) => !c);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-3xl bg-ink shadow-panel">
        {/* Remote video / waiting state */}
        <div className="relative flex aspect-video items-center justify-center bg-ink-700">
          {remoteStream ? (
            <video ref={remoteRef} autoPlay playsInline className="h-full w-full object-cover" />
          ) : (
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <span className="absolute inset-0 rounded-full bg-saffron/40 animate-pulse-ring" />
                <Avatar name={peer?.name} color={peer?.avatarColor || "#E8873A"} size={88} />
              </div>
              <p className="font-display text-lg text-paper">{peer?.name}</p>
              <p className="text-sm text-paper/50">
                {callState === "outgoing" ? "Calling…" : "Connecting…"}
              </p>
            </div>
          )}

          {/* Local PIP */}
          <div className="absolute bottom-4 right-4 h-28 w-40 overflow-hidden rounded-xl border-2 border-white/10 bg-ink shadow-lg">
            {localStream && !cameraOff ? (
              <video ref={localRef} autoPlay playsInline muted className="h-full w-full object-cover scale-x-[-1]" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-paper/40">
                Camera off
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 bg-ink px-6 py-5">
          <button
            onClick={toggleMute}
            className="focus-ring flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-paper transition hover:bg-white/20"
            aria-label={muted ? "Unmute" : "Mute"}
            title={muted ? "Unmute" : "Mute"}
          >
            {muted ? "🔇" : "🎤"}
          </button>
          <button
            onClick={toggleCamera}
            className="focus-ring flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-paper transition hover:bg-white/20"
            aria-label={cameraOff ? "Turn camera on" : "Turn camera off"}
            title={cameraOff ? "Turn camera on" : "Turn camera off"}
          >
            {cameraOff ? "📷" : "🎥"}
          </button>
          <button
            onClick={onEnd}
            className="focus-ring flex h-12 w-12 items-center justify-center rounded-full bg-rose-600 text-white transition hover:bg-rose-700"
            aria-label="End call"
            title="End call"
          >
            📞
          </button>
        </div>
      </div>
    </div>
  );
}
