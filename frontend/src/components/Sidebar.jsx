import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import api from "../api/axios";
import Avatar from "./Avatar.jsx";
import TickIcon from "./TickIcon.jsx";

function otherParticipant(conversation, myId) {
  return conversation.participants.find((p) => p._id !== myId);
}

export default function Sidebar({ conversations, activeId, onSelectConversation, onStartConversation }) {
  const { user, logout } = useAuth();
  const { onlineUserIds } = useSocket();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const term = query.trim();
    if (!term) {
      setResults([]);
      return;
    }
    setSearching(true);
    const timeout = setTimeout(async () => {
      try {
        const { data } = await api.get(`/users?search=${encodeURIComponent(term)}`);
        setResults(data);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  const showingSearch = query.trim().length > 0;

  return (
    <aside className="flex h-full w-full max-w-[380px] flex-col border-r border-ink/10 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-ink/10">
        <div className="flex items-center gap-2">
          <span className="font-display italic text-lg text-saffron">सं</span>
          <span className="font-display text-lg font-semibold text-ink">Samvaad</span>
        </div>
        <button
          onClick={logout}
          className="focus-ring text-xs font-medium text-charcoal/50 hover:text-charcoal transition"
          title="Sign out"
        >
          Sign out
        </button>
      </div>

      {/* Search */}
      <div className="px-4 pt-4 pb-2">
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/30"
            width="16" height="16" viewBox="0 0 24 24" fill="none"
          >
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="M21 21l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search people by name, email or mobile"
            className="focus-ring w-full rounded-xl border border-ink/10 bg-paper py-2.5 pl-9 pr-3 text-sm placeholder:text-charcoal/35"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {showingSearch ? (
          <>
            <p className="px-3 pt-2 pb-1 text-xs font-medium uppercase tracking-wide text-charcoal/40">
              {searching ? "Searching…" : `People (${results.length})`}
            </p>
            {results.map((person) => (
              <button
                key={person._id}
                onClick={() => {
                  onStartConversation(person);
                  setQuery("");
                }}
                className="focus-ring flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-paper transition"
              >
                <Avatar name={person.name} color={person.avatarColor} isOnline={onlineUserIds.has(person._id)} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{person.name}</p>
                  <p className="truncate text-xs text-charcoal/50">{person.email || person.mobile}</p>
                </div>
              </button>
            ))}
            {!searching && results.length === 0 && (
              <p className="px-3 py-6 text-center text-sm text-charcoal/40">No one matches “{query}”.</p>
            )}
          </>
        ) : conversations.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-sm text-charcoal/50">
              No conversations yet. Search for someone above to start your first samvaad.
            </p>
          </div>
        ) : (
          conversations.map((conv) => {
            const other = otherParticipant(conv, user._id);
            const isActive = conv._id === activeId;
            const latest = conv.latestMessage;
            const mine = latest?.sender?._id === user._id || latest?.sender === user._id;

            return (
              <button
                key={conv._id}
                onClick={() => onSelectConversation(conv)}
                className={`focus-ring flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                  isActive ? "bg-saffron/10" : "hover:bg-paper"
                }`}
              >
                <Avatar
                  name={other?.name}
                  color={other?.avatarColor}
                  isOnline={onlineUserIds.has(other?._id)}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-ink">{other?.name}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-charcoal/50">
                    {mine && latest && <TickIcon status={latest.status} size={12} />}
                    <p className="truncate">
                      {latest ? latest.content : "Say hello 👋"}
                    </p>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Current user footer */}
      <div className="flex items-center gap-3 border-t border-ink/10 px-4 py-3">
        <Avatar name={user.name} color={user.avatarColor} size={36} />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">{user.name}</p>
          <p className="truncate text-xs text-charcoal/45">{user.email || user.mobile}</p>
        </div>
      </div>
    </aside>
  );
}
