const User = require("../models/User");

// @desc Search users by name / email / mobile (excluding self)
// @route GET /api/users?search=xyz
const searchUsers = async (req, res) => {
  const search = req.query.search
    ? {
        $and: [
          { _id: { $ne: req.user._id } },
          {
            $or: [
              { name: { $regex: req.query.search, $options: "i" } },
              { email: { $regex: req.query.search, $options: "i" } },
              { mobile: { $regex: req.query.search, $options: "i" } },
            ],
          },
        ],
      }
    : { _id: { $ne: req.user._id } };

  const users = await User.find(search).select("-password").limit(20);
  res.json(users);
};

module.exports = { searchUsers };
