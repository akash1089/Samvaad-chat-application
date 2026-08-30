import { useCallback, useEffect, useRef, useState } from "react";

const ICE_SERVERS = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

// Encapsulates the whole 1-to-1 WebRTC video call lifecycle, signaling
// over the shared Socket.io connection using the call:* events.
export default function useWebRTC(socket, currentUser) {
  const [callState, setCallState] = useState("idle"); // idle | outgoing | incoming | active
  const [incomingCall, setIncomingCall] = useState(null); // { fromUser, conversationId, signalData }
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [callError, setCallError] = useState("");

  const pcRef = useRef(null);
  const otherUserIdRef = useRef(null);

  const cleanup = useCallback(() => {
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    setLocalStream((prev) => {
      prev?.getTracks().forEach((t) => t.stop());
      return null;
    });
    setRemoteStream(null);
    otherUserIdRef.current = null;
    setIncomingCall(null);
    setCallState("idle");
  }, []);

  const createPeerConnection = useCallback(
    (toUserId) => {
      const pc = new RTCPeerConnection(ICE_SERVERS);

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit("call:ice-candidate", { toUserId, candidate: event.candidate });
        }
      };

      pc.ontrack = (event) => {
        setRemoteStream(event.streams[0]);
      };

      pc.onconnectionstatechange = () => {
        if (["disconnected", "failed", "closed"].includes(pc.connectionState)) {
          // remote side likely dropped without a clean call:end
        }
      };

      pcRef.current = pc;
      return pc;
    },
    [socket]
  );

  const startCall = useCallback(
    async (toUser, conversationId) => {
      try {
        setCallError("");
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setLocalStream(stream);

        otherUserIdRef.current = toUser._id;
        const pc = createPeerConnection(toUser._id);
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        socket.emit("call:initiate", {
          toUserId: toUser._id,
          fromUser: { _id: currentUser._id, name: currentUser.name, avatarColor: currentUser.avatarColor },
          conversationId,
          signalData: offer,
        });

        setCallState("outgoing");
      } catch (err) {
        setCallError("Camera/microphone access is required to start a call.");
      }
    },
    [createPeerConnection, socket, currentUser]
  );

  const acceptCall = useCallback(async () => {
    if (!incomingCall) return;
    try {
      setCallError("");
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);

      otherUserIdRef.current = incomingCall.fromUser._id;
      const pc = createPeerConnection(incomingCall.fromUser._id);
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      await pc.setRemoteDescription(new RTCSessionDescription(incomingCall.signalData));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socket.emit("call:accept", { toUserId: incomingCall.fromUser._id, signalData: answer });
      setCallState("active");
    } catch (err) {
      setCallError("Camera/microphone access is required to join the call.");
    }
  }, [createPeerConnection, incomingCall, socket]);

  const rejectCall = useCallback(() => {
    if (incomingCall) {
      socket.emit("call:reject", { toUserId: incomingCall.fromUser._id });
    }
    cleanup();
  }, [cleanup, incomingCall, socket]);

  const endCall = useCallback(() => {
    if (otherUserIdRef.current) {
      socket.emit("call:end", { toUserId: otherUserIdRef.current });
    }
    cleanup();
  }, [cleanup, socket]);

  useEffect(() => {
    if (!socket) return;

    const onIncoming = ({ fromUser, conversationId, signalData }) => {
      setIncomingCall({ fromUser, conversationId, signalData });
      setCallState("incoming");
    };

    const onAccepted = async ({ signalData }) => {
      if (pcRef.current) {
        await pcRef.current.setRemoteDescription(new RTCSessionDescription(signalData));
        setCallState("active");
      }
    };

    const onIceCandidate = async ({ candidate }) => {
      if (pcRef.current && candidate) {
        try {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          // ignore late/duplicate candidates
        }
      }
    };

    const onRejected = () => {
      setCallError("The other person declined the call.");
      cleanup();
    };

    const onEnded = () => {
      cleanup();
    };

    const onUnavailable = () => {
      setCallError("That person isn't online right now.");
      cleanup();
    };

    socket.on("call:incoming", onIncoming);
    socket.on("call:accepted", onAccepted);
    socket.on("call:ice-candidate", onIceCandidate);
    socket.on("call:rejected", onRejected);
    socket.on("call:ended", onEnded);
    socket.on("call:unavailable", onUnavailable);

    return () => {
      socket.off("call:incoming", onIncoming);
      socket.off("call:accepted", onAccepted);
      socket.off("call:ice-candidate", onIceCandidate);
      socket.off("call:rejected", onRejected);
      socket.off("call:ended", onEnded);
      socket.off("call:unavailable", onUnavailable);
    };
  }, [socket, cleanup]);

  return {
    callState,
    incomingCall,
    localStream,
    remoteStream,
    callError,
    startCall,
    acceptCall,
    rejectCall,
    endCall,
  };
}
