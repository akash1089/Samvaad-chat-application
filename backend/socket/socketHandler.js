const Message = require("../models/Message");
const Conversation = require("../models/Conversation");
const User = require("../models/User");

// userId -> socketId  (in-memory presence map)
const onlineUsers = new Map();

const socketHandler = (io) => {
  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    // ---- Presence: register the logged-in user on this socket ----
    socket.on("setup", async (userId) => {
      if (!userId) return;
      socket.userId = userId;
      onlineUsers.set(userId, socket.id);
      socket.join(userId); // personal room, handy for direct events (e.g. calls)

      await User.findByIdAndUpdate(userId, { isOnline: true });
      io.emit("presence:update", { userId, isOnline: true });
      socket.emit("connected");
    });

    // ---- Join / leave a conversation room ----
    socket.on("joinConversation", (conversationId) => {
      socket.join(conversationId);
    });

    socket.on("leaveConversation", (conversationId) => {
      socket.leave(conversationId);
    });

    // ---- Typing indicator ----
    socket.on("typing", ({ conversationId, userId }) => {
      socket.to(conversationId).emit("typing", { conversationId, userId });
    });

    socket.on("stopTyping", ({ conversationId, userId }) => {
      socket.to(conversationId).emit("stopTyping", { conversationId, userId });
    });

    // ---- Send message: persist, broadcast, then mark delivered to online recipients ----
    socket.on("sendMessage", async ({ conversationId, content, senderId }) => {
      try {
        const conversation = await Conversation.findById(conversationId).populate(
          "participants",
          "-password"
        );
        if (!conversation) return;

        let message = await Message.create({
          conversation: conversationId,
          sender: senderId,
          content,
          status: "sent",
        });
        message = await message.populate("sender", "name avatarColor");

        await Conversation.findByIdAndUpdate(conversationId, { latestMessage: message._id });

        // Emit to everyone in the conversation room (including sender for multi-device sync)
        io.to(conversationId).emit("messageReceived", message);

        // Auto mark as delivered for participants who are currently online
        const recipients = conversation.participants.filter(
          (p) => p._id.toString() !== senderId
        );
        const onlineRecipientIds = recipients
          .map((r) => r._id.toString())
          .filter((id) => onlineUsers.has(id));

        if (onlineRecipientIds.length > 0) {
          message.deliveredTo = onlineRecipientIds;
          message.status = "delivered";
          await message.save();
          io.to(conversationId).emit("messageStatusUpdate", {
            messageId: message._id,
            status: "delivered",
            conversationId,
          });
        }
      } catch (err) {
        console.error("sendMessage error:", err.message);
      }
    });

    // ---- Read receipts: coloured double tick ----
    socket.on("markAsRead", async ({ conversationId, userId }) => {
      try {
        await Message.updateMany(
          { conversation: conversationId, sender: { $ne: userId }, status: { $ne: "read" } },
          { $set: { status: "read" }, $addToSet: { readBy: userId } }
        );
        io.to(conversationId).emit("messagesRead", { conversationId, readerId: userId });
      } catch (err) {
        console.error("markAsRead error:", err.message);
      }
    });

    // ================= WebRTC signaling (1-to-1 video calls) =================

    // Caller initiates a call
    socket.on("call:initiate", ({ toUserId, fromUser, conversationId, signalData }) => {
      const targetSocketId = onlineUsers.get(toUserId);
      if (targetSocketId) {
        io.to(targetSocketId).emit("call:incoming", {
          fromUser,
          conversationId,
          signalData,
        });
      } else {
        socket.emit("call:unavailable", { toUserId });
      }
    });

    // Callee accepts and sends back their SDP answer
    socket.on("call:accept", ({ toUserId, signalData }) => {
      const targetSocketId = onlineUsers.get(toUserId);
      if (targetSocketId) {
        io.to(targetSocketId).emit("call:accepted", { signalData });
      }
    });

    // Either side sends ICE candidates
    socket.on("call:ice-candidate", ({ toUserId, candidate }) => {
      const targetSocketId = onlineUsers.get(toUserId);
      if (targetSocketId) {
        io.to(targetSocketId).emit("call:ice-candidate", { candidate });
      }
    });

    // Callee rejects
    socket.on("call:reject", ({ toUserId }) => {
      const targetSocketId = onlineUsers.get(toUserId);
      if (targetSocketId) {
        io.to(targetSocketId).emit("call:rejected");
      }
    });

    // Either side ends the call
    socket.on("call:end", ({ toUserId }) => {
      const targetSocketId = onlineUsers.get(toUserId);
      if (targetSocketId) {
        io.to(targetSocketId).emit("call:ended");
      }
    });

    // ---- Disconnect ----
    socket.on("disconnect", async () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        await User.findByIdAndUpdate(socket.userId, {
          isOnline: false,
          lastSeen: new Date(),
        });
        io.emit("presence:update", { userId: socket.userId, isOnline: false });
      }
      console.log("Socket disconnected:", socket.id);
    });
  });
};

module.exports = socketHandler;
