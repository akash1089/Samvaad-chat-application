import { useRef, useState } from "react";

export default function ChatInput({ onSend, onTyping, onStopTyping }) {
  const [value, setValue] = useState("");
  const typingTimeoutRef = useRef(null);

  const handleChange = (e) => {
    setValue(e.target.value);
    onTyping?.();
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => onStopTyping?.(), 1200);
  };

  const submit = (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setValue("");
    onStopTyping?.();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      submit(e);
    }
  };

  return (
    <form onSubmit={submit} className="flex items-end gap-2 border-t border-ink/10 bg-white px-4 py-3">
      <textarea
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        rows={1}
        placeholder="Type a message"
        className="focus-ring max-h-32 flex-1 resize-none rounded-2xl border border-ink/10 bg-paper px-4 py-2.5 text-[14.5px] placeholder:text-charcoal/35"
      />
      <button
        type="submit"
        disabled={!value.trim()}
        className="focus-ring flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-saffron text-white transition hover:bg-saffron-600 disabled:opacity-40"
        aria-label="Send message"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M4 20l16-8L4 4v6l10 2-10 2v6z" fill="currentColor" />
        </svg>
      </button>
    </form>
  );
}
