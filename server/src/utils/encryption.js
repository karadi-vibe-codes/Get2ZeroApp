// ---------------------------------------------------------------------------
// encryption.js — application-level field encryption using AES-256-GCM,
// via Node's built-in crypto module (no extra package needed).
//
// How it works, in plain terms:
//   - AES-256-GCM is a symmetric cipher: the SAME secret key both encrypts
//     and decrypts. That key is ENCRYPTION_KEY in your .env file — it never
//     goes in the database, only in your server's environment.
//   - Every time you encrypt something, a random "iv" (initialization
//     vector) is generated. It's not secret, but it must be different every
//     time, so the same plaintext never produces the same ciphertext twice.
//   - GCM also produces an "authTag" — this lets decrypt() detect if the
//     ciphertext was tampered with (corrupted or deliberately altered)
//     instead of silently returning garbage.
//   - You store iv + authTag + ciphertext together (see the
//     encryptedFieldSchema in IdentityDocument.js) — all three are needed
//     to decrypt later.
//
// This protects the data if: someone gets read access to the database or a
// backup, but not ENCRYPTION_KEY. It does NOT protect against someone who
// has both the database AND the key (e.g. a fully compromised server) —
// that's what access controls, network rules, and least-privilege database
// roles are for. Encryption is one layer, not the whole defense.
// ---------------------------------------------------------------------------

import crypto from "node:crypto";
import "dotenv/config";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH_BYTES = 12; // recommended IV length for GCM

function getKey() {
  const hexKey = process.env.ENCRYPTION_KEY;

  if (!hexKey || hexKey.startsWith("YOUR_")) {
    throw new Error(
      "ENCRYPTION_KEY isn't set yet. Generate one with:\n" +
        '  node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"\n' +
        "and put it in server/.env — see README.md."
    );
  }

  const key = Buffer.from(hexKey, "hex");
  if (key.length !== 32) {
    throw new Error(
      `ENCRYPTION_KEY must decode to exactly 32 bytes (64 hex characters); got ${key.length} bytes.`
    );
  }
  return key;
}

/**
 * Encrypts a plaintext string. Returns an object with hex-encoded
 * iv/authTag/ciphertext — store all three fields, you need all three to
 * decrypt.
 */
export function encryptField(plaintext) {
  if (typeof plaintext !== "string" || plaintext.length === 0) {
    throw new Error("encryptField expects a non-empty string.");
  }

  const key = getKey();
  const iv = crypto.randomBytes(IV_LENGTH_BYTES);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return {
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
    ciphertext: ciphertext.toString("hex"),
  };
}

/**
 * Decrypts an object previously returned by encryptField(). Throws if the
 * key is wrong or the data was tampered with (the authTag won't match).
 */
export function decryptField({ iv, authTag, ciphertext }) {
  const key = getKey();
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    key,
    Buffer.from(iv, "hex")
  );
  decipher.setAuthTag(Buffer.from(authTag, "hex"));

  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(ciphertext, "hex")),
    decipher.final(),
  ]);

  return plaintext.toString("utf8");
}
