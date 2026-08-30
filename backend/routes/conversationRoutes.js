const express = require("express");
const {
  accessConversation,
  getConversations,
} = require("../controllers/conversationController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.route("/").post(protect, accessConversation).get(protect, getConversations);

module.exports = router;
