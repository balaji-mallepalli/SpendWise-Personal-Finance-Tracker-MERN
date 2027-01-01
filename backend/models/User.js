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

userSchema.statics.normalizeEmail = (email) => String(email).trim().toLowerCase();

// Some older accounts were saved with capitals or stray spaces in the email, so fall back
// to a looser match when there is no exact one.
userSchema.statics.findByEmail = async function (email) {
  const normalized = this.normalizeEmail(email);
  const exact = await this.findOne({ email: normalized });
  if (exact) return exact;

  const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return this.findOne({ email: new RegExp(`^\\s*${escaped}\\s*$`, "i") });
};

module.exports = mongoose.model("User", userSchema);
