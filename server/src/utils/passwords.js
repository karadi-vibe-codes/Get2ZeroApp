// ---------------------------------------------------------------------------
// passwords.js — bcrypt hashing for the User.passwordHash field.
//
// This is deliberately NOT the same thing as encryption.js. Encryption is
// reversible (if you have the key, you get the original data back) —
// that's correct for a passport number, which your app sometimes needs to
// read. Password hashing is one-way on purpose: there is no function that
// turns a password hash back into the password. Login works by hashing
// the password the user just typed and comparing hashes, never by
// "decrypting" anything.
// ---------------------------------------------------------------------------

import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

export async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}
