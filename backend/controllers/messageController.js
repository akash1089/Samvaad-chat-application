const Message = require("../models/Message");
const Conversation = require("../models/Conversation");

// @desc Send a message (REST fallback; primary path is via socket "sendMessage")
// @route POST /api/messages
const sendMessage = async (req, res) => {
  const { conversationId, content } = req.body;
  if (!conversationId || !content) {
    return res.status(400).json({ message: "conversationId and content are required" });
  }

  let message = await Message.create({
    conversation: conversationId,
    sender: req.user._id,
    content,
    status: "sent",
  });

  message = await message.populate("sender", "name avatarColor");

  await Conversation.findByIdAndUpdate(conversationId, { latestMessage: message._id });

  res.status(201).json(message);
};

// @desc Get all messages of a conversation
// @route GET /api/messages/:conversationId
const getMessages = async (req, res) => {
  const messages = await Message.find({ conversation: req.params.conversationId })
    .populate("sender", "name avatarColor")
    .sort({ createdAt: 1 });

  res.json(messages);
};

module.exports = { sendMessage, getMessages };
