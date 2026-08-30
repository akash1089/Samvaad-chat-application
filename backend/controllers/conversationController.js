const Conversation = require("../models/Conversation");
const User = require("../models/User");

// @desc Access or create a 1-to-1 conversation with another user
// @route POST /api/conversations
const accessConversation = async (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ message: "userId is required" });

  let conversation = await Conversation.findOne({
    isGroup: false,
    participants: { $all: [req.user._id, userId], $size: 2 },
  })
    .populate("participants", "-password")
    .populate({ path: "latestMessage", populate: { path: "sender", select: "name" } });

  if (conversation) {
    return res.json(conversation);
  }

  const otherUser = await User.findById(userId);
  if (!otherUser) return res.status(404).json({ message: "User not found" });

  const created = await Conversation.create({
    participants: [req.user._id, userId],
    isGroup: false,
  });

  const fullConversation = await Conversation.findById(created._id).populate(
    "participants",
    "-password"
  );

  res.status(201).json(fullConversation);
};

// @desc Get all conversations for the logged-in user, sorted by latest activity
// @route GET /api/conversations
const getConversations = async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id })
    .populate("participants", "-password")
    .populate({ path: "latestMessage", populate: { path: "sender", select: "name" } })
    .sort({ updatedAt: -1 });

  res.json(conversations);
};

module.exports = { accessConversation, getConversations };
