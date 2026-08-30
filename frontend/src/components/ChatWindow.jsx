import { useEffect, useRef } from "react";
import Avatar from "./Avatar.jsx";
import MessageBubble from "./MessageBubble.jsx";
import TypingIndicator from "./TypingIndicator.jsx";
import ChatInput from "./ChatInput.jsx";

export default function ChatWindow({
  conversation,
  peer,
  isPeerOnline,
  messages,
  currentUserId,
  peerTyping,
  onSend,
  onTyping,
  onStopTyping,
  onStartCall,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, peerTyping]);

  if (!conversation) {
    return (
      <div className="flex h-full flex-1 flex-col items-center justify-center gap-3 bg-paper text-center px-6">
        <span className="font-display italic text-5xl text-saffron">सं</span>
        <h2 className="font-display text-2xl text-ink">Welcome to Samvaad</h2>
        <p className="max-w-xs text-sm text-charcoal/50">
          Select a conversation, or search for someone to start a new one.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-1 flex-col bg-paper">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-ink/10 bg-white px-5 py-3">
        <div className="flex items-center gap-3">
          <Avatar name={peer?.name} color={peer?.avatarColor} isOnline={isPeerOnline} size={40} />
          <div>
            <p className="text-sm font-medium text-ink">{peer?.name}</p>
            <p className="text-xs text-charcoal/45">
              {peerTyping ? "typing…" : isPeerOnline ? "Online" : "Offline"}
            </p>
          </div>
        </div>
        <button
          onClick={onStartCall}
          className="focus-ring flex h-10 w-10 items-center justify-center rounded-full bg-plum/10 text-plum transition hover:bg-plum/20"
          aria-label="Start video call"
          title="Start video call"
        >
          🎥
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-5 sm:px-8">
        {messages.map((m) => (
          <MessageBubble key={m._id} message={m} isMine={(m.sender?._id || m.sender) === currentUserId} />
        ))}
        {peerTyping && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      <ChatInput onSend={onSend} onTyping={onTyping} onStopTyping={onStopTyping} />
    </div>
  );
}
