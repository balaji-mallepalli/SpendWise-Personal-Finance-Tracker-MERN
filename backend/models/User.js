const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    // Accounts created with Google have no password
    password_hash: { type: String, required: function () { return !this.google_id; } },
    google_id: { type: String, unique: true, sparse: true },
    name: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
  },
  { collection: "users" }
);

module.exports = mongoose.model("User", userSchema);
