import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import api from "../api/axios";
import useWebRTC from "../hooks/useWebRTC.js";
import Sidebar from "../components/Sidebar.jsx";
import ChatWindow from "../components/ChatWindow.jsx";
import VideoCallModal from "../components/VideoCallModal.jsx";
import IncomingCallToast from "../components/IncomingCallToast.jsx";

function otherParticipant(conversation, myId) {
  return conversation?.participants?.find((p) => p._id !== myId);
}

export default function Chat() {
  const { user } = useAuth();
  const { socket, onlineUserIds } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUserId, setTypingUserId] = useState(null);
  const [callError, setCallError] = useState("");

  const activeConversationRef = useRef(null);
  activeConversationRef.current = activeConversation;

  const webrtc = useWebRTC(socket, user);

  // ---- Load conversation list ----
  useEffect(() => {
    api.get("/conversations").then(({ data }) => setConversations(data));
  }, []);

  // ---- Select a conversation: load messages, join room, mark as read ----
  const selectConversation = useCallback(
    async (conversation) => {
      setActiveConversation(conversation);
      setTypingUserId(null);
      const { data } = await api.get(`/messages/${conversation._id}`);
      setMessages(data);
      socket?.emit("joinConversation", conversation._id);
      socket?.emit("markAsRead", { conversationId: conversation._id, userId: user._id });
    },
    [socket, user._id]
  );

  // ---- Start a new conversation from a search result ----
  const startConversation = useCallback(
    async (person) => {
      const { data } = await api.post("/conversations", { userId: person._id });
      setConversations((prev) => {
        const exists = prev.some((c) => c._id === data._id);
        return exists ? prev : [data, ...prev];
      });
      selectConversation(data);
    },
    [selectConversation]
  );

  // ---- Send a message over the socket ----
  const sendMessage = useCallback(
    (content) => {
      if (!activeConversation) return;
      socket?.emit("sendMessage", {
        conversationId: activeConversation._id,
        content,
        senderId: user._id,
      });
    },
    [activeConversation, socket, user._id]
  );

  const handleTyping = useCallback(() => {
    if (!activeConversation) return;
    socket?.emit("typing", { conversationId: activeConversation._id, userId: user._id });
  }, [activeConversation, socket, user._id]);

  const handleStopTyping = useCallback(() => {
    if (!activeConversation) return;
    socket?.emit("stopTyping", { conversationId: activeConversation._id, userId: user._id });
  }, [activeConversation, socket, user._id]);

  // ---- Socket listeners for chat events ----
  useEffect(() => {
    if (!socket) return;

    const bumpConversation = (conversationId, latestMessage) => {
      setConversations((prev) => {
        const idx = prev.findIndex((c) => c._id === conversationId);
        if (idx === -1) return prev;
        const updated = { ...prev[idx], latestMessage };
        const rest = prev.filter((c) => c._id !== conversationId);
        return [updated, ...rest];
      });
    };

    const onMessageReceived = (message) => {
      const convId = message.conversation;
      if (activeConversationRef.current?._id === convId) {
        setMessages((prev) => [...prev, message]);
        // If we're actively viewing this conversation, mark it read immediately
        if ((message.sender?._id || message.sender) !== user._id) {
          socket.emit("markAsRead", { conversationId: convId, userId: user._id });
        }
      }
      bumpConversation(convId, message);
    };

    const onStatusUpdate = ({ messageId, status, conversationId }) => {
      if (activeConversationRef.current?._id === conversationId) {
        setMessages((prev) => prev.map((m) => (m._id === messageId ? { ...m, status } : m)));
      }
    };

    const onMessagesRead = ({ conversationId }) => {
      if (activeConversationRef.current?._id === conversationId) {
        setMessages((prev) =>
          prev.map((m) => ((m.sender?._id || m.sender) === user._id ? { ...m, status: "read" } : m))
        );
      }
    };

    const onTyping = ({ conversationId, userId }) => {
      if (activeConversationRef.current?._id === conversationId && userId !== user._id) {
        setTypingUserId(userId);
      }
    };

    const onStopTyping = ({ conversationId, userId }) => {
      if (activeConversationRef.current?._id === conversationId && userId === typingUserId) {
        setTypingUserId(null);
      }
    };

    socket.on("messageReceived", onMessageReceived);
    socket.on("messageStatusUpdate", onStatusUpdate);
    socket.on("messagesRead", onMessagesRead);
    socket.on("typing", onTyping);
    socket.on("stopTyping", onStopTyping);

    return () => {
      socket.off("messageReceived", onMessageReceived);
      socket.off("messageStatusUpdate", onStatusUpdate);
      socket.off("messagesRead", onMessagesRead);
      socket.off("typing", onTyping);
      socket.off("stopTyping", onStopTyping);
    };
  }, [socket, user._id, typingUserId]);

  // ---- Surface WebRTC errors briefly ----
  useEffect(() => {
    if (webrtc.callError) {
      setCallError(webrtc.callError);
      const t = setTimeout(() => setCallError(""), 4000);
      return () => clearTimeout(t);
    }
  }, [webrtc.callError]);

  const peer = otherParticipant(activeConversation, user._id);
  const callPeer =
    webrtc.callState === "incoming"
      ? webrtc.incomingCall?.fromUser
      : peer
      ? { name: peer.name, avatarColor: peer.avatarColor, _id: peer._id }
      : null;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-paper">
      <Sidebar
        conversations={conversations}
        activeId={activeConversation?._id}
        onSelectConversation={selectConversation}
        onStartConversation={startConversation}
      />

      <ChatWindow
        conversation={activeConversation}
        peer={peer}
        isPeerOnline={peer ? onlineUserIds.has(peer._id) : false}
        messages={messages}
        currentUserId={user._id}
        peerTyping={typingUserId && typingUserId === peer?._id}
        onSend={sendMessage}
        onTyping={handleTyping}
        onStopTyping={handleStopTyping}
        onStartCall={() => peer && webrtc.startCall(peer, activeConversation._id)}
      />

      <IncomingCallToast
        callState={webrtc.callState}
        incomingCall={webrtc.incomingCall}
        onAccept={webrtc.acceptCall}
        onReject={webrtc.rejectCall}
      />

      <VideoCallModal
        callState={webrtc.callState}
        peer={callPeer}
        localStream={webrtc.localStream}
        remoteStream={webrtc.remoteStream}
        onEnd={webrtc.endCall}
      />

      {callError && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-ink px-4 py-2.5 text-sm text-paper shadow-panel">
          {callError}
        </div>
      )}
    </div>
  );
}
