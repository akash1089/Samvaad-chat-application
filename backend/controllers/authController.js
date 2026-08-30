const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

// Normalize an identifier: is it an email or a mobile number?
const isEmail = (value) => /\S+@\S+\.\S+/.test(value);

// @desc Register a new user with name, (email or mobile), password
// @route POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    const { name, identifier, password } = req.body;

    if (!name || !identifier || !password) {
      return res.status(400).json({ message: "Name, email/mobile and password are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const field = isEmail(identifier) ? "email" : "mobile";
    const query = field === "email" ? { email: identifier.toLowerCase() } : { mobile: identifier };

    const existing = await User.findOne(query);
    if (existing) {
      return res.status(400).json({ message: "An account with this email/mobile already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userData = { name, password: hashedPassword };
    userData[field] = field === "email" ? identifier.toLowerCase() : identifier;

    const user = await User.create(userData);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      avatarColor: user.avatarColor,
      about: user.about,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc Login using email OR mobile + password
// @route POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ message: "Email/mobile and password are required" });
    }

    const query = isEmail(identifier)
      ? { email: identifier.toLowerCase() }
      : { mobile: identifier };

    const user = await User.findOne(query).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      avatarColor: user.avatarColor,
      about: user.about,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc Get logged-in user's profile
// @route GET /api/auth/me
const getMe = async (req, res) => {
  res.json(req.user);
};

module.exports = { registerUser, loginUser, getMe };
