import { format } from "date-fns";
import TickIcon from "./TickIcon.jsx";

export default function MessageBubble({ message, isMine }) {
  const time = message.createdAt ? format(new Date(message.createdAt), "h:mm a") : "";

  return (
    <div className={`flex ${isMine ? "justify-end" : "justify-start"} animate-bubble-in`}>
      <div
        className={`max-w-[70%] px-4 py-2.5 shadow-bubble ${
          isMine
            ? "bubble-sent bg-saffron text-white"
            : "bubble-received bg-white text-charcoal border border-ink/5"
        }`}
      >
        <p className="whitespace-pre-wrap break-words text-[14.5px] leading-relaxed">
          {message.content}
        </p>
        <div
          className={`mt-1 flex items-center justify-end gap-1 text-[11px] ${
            isMine ? "text-white/75" : "text-charcoal/40"
          }`}
        >
          <span>{time}</span>
          {isMine && <TickIcon status={message.status} size={13} className={isMine ? "brightness-125" : ""} />}
        </div>
      </div>
    </div>
  );
}
