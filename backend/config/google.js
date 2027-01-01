const { OAuth2Client } = require("google-auth-library");

const client = new OAuth2Client();

// Checks a Google ID token (signature, expiry and that it was issued for this app).
// Returns the Google profile, or null if the token can't be trusted.
async function verifyGoogleCredential(credential) {
  if (typeof credential !== "string" || !credential) return null;
  try {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const { sub, email, email_verified, name } = ticket.getPayload();
    if (!sub || !email || !email_verified) return null;
    return { googleId: sub, email: email.toLowerCase(), name: name || email.split("@")[0] };
  } catch (error) {
    // The library puts the token's contents after the first colon; keep those out of the logs
    console.error("Google token rejected:", error.message.split(":")[0]);
    return null;
  }
}

module.exports = { verifyGoogleCredential };
