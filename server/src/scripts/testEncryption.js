// ---------------------------------------------------------------------------
// testEncryption.js — a tiny, no-database demo so you can SEE encryption
// working before trusting it near real data. Run with:
//   npm run test:encryption
// ---------------------------------------------------------------------------

import { encryptField, decryptField } from "../utils/encryption.js";

const fakePassportNumber = "X1234567"; // made-up test value, not a real passport

console.log("Plaintext going in: ", fakePassportNumber);

const encrypted = encryptField(fakePassportNumber);
console.log("\nWhat actually gets stored in MongoDB:");
console.log(encrypted);
console.log(
  "\n(Notice: no version of the real passport number appears anywhere above.)"
);

const decrypted = decryptField(encrypted);
console.log("\nDecrypted back out:", decrypted);

console.log(
  decrypted === fakePassportNumber
    ? "\n✅ Round-trip succeeded — encryption/decryption match."
    : "\n❌ Something's wrong — decrypted value doesn't match the original."
);
