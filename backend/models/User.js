const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true, // allows null but keeps uniqueness for set values
      lowercase: true,
      trim: true,
    },
    mobile: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    avatarColor: {
      type: String,
      default: "#E8873A",
    },
    about: {
      type: String,
      default: "Available on Samvaad",
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Ensure at least one identifier exists (email or mobile)
userSchema.pre("validate", function (next) {
  if (!this.email && !this.mobile) {
    next(new Error("Either email or mobile number is required"));
  } else {
    next();
  }
});

module.exports = mongoose.model("User", userSchema);
