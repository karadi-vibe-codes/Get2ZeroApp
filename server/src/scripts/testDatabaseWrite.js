// ---------------------------------------------------------------------------
// testDatabaseWrite.js — proves the whole pipeline end to end against your
// REAL Atlas cluster: connect -> hash a fake password -> encrypt a fake
// passport number -> save User + Profile + IdentityDocument -> read them
// back -> decrypt -> print -> delete the test data.
//
// Uses only made-up test data. Run with:
//   npm run test:database
// ---------------------------------------------------------------------------

import { connectToDatabase, disconnectFromDatabase } from "../db.js";
import { User } from "../models/User.js";
import { Profile } from "../models/Profile.js";
import { IdentityDocument } from "../models/IdentityDocument.js";
import { hashPassword } from "../utils/passwords.js";
import { encryptField, decryptField } from "../utils/encryption.js";

const TEST_EMAIL = "test-proof-of-concept@example.com";

async function main() {
  await connectToDatabase();

  console.log("\n1. Cleaning up any leftover test data from a previous run...");
  await cleanUp();

  console.log("\n2. Creating a fake test user (fake data only)...");
  const passwordHash = await hashPassword("Sup3rFakeTestPassword!");
  const user = await User.create({
    email: TEST_EMAIL,
    passwordHash,
  });
  console.log("   Created User:", user._id.toString());

  console.log("\n3. Creating their profile...");
  const profile = await Profile.create({
    userId: user._id,
    firstName: "Test",
    surname: "Person",
    dateOfBirth: new Date("1990-01-01"),
    nationality: "Testlandia",
    phoneCountryCode: "+1",
    phoneNumber: "555-555-5555",
    address: {
      country: "United States",
      street: "123 Fake Street",
      city: "Testville",
      region: "CA",
      postalCode: "00000",
    },
  });
  console.log("   Created Profile:", profile._id.toString());

  console.log("\n4. Encrypting a fake passport number and saving it...");
  const fakePassportNumber = "X1234567";
  const retentionExpiresAt = new Date();
  retentionExpiresAt.setFullYear(retentionExpiresAt.getFullYear() + 1); // 1 year retention, adjust to your real policy

  const identityDoc = await IdentityDocument.create({
    userId: user._id,
    passportNumberEncrypted: encryptField(fakePassportNumber),
    retentionExpiresAt,
  });
  console.log("   Created IdentityDocument:", identityDoc._id.toString());
  console.log("   Stored (encrypted) value:", identityDoc.passportNumberEncrypted);

  console.log("\n5. Reading it back and decrypting...");
  const fetched = await IdentityDocument.findOne({ userId: user._id });
  const decrypted = decryptField(fetched.passportNumberEncrypted);
  console.log("   Decrypted passport number:", decrypted);
  console.log(
    decrypted === fakePassportNumber
      ? "   ✅ Matches the original fake value."
      : "   ❌ Mismatch — something is wrong."
  );

  console.log("\n6. Cleaning up test data...");
  await cleanUp();

  console.log("\nDone. Everything above used fake data and has been deleted.");
}

async function cleanUp() {
  const existingUser = await User.findOne({ email: TEST_EMAIL });
  if (existingUser) {
    await Profile.deleteMany({ userId: existingUser._id });
    await IdentityDocument.deleteMany({ userId: existingUser._id });
    await User.deleteMany({ email: TEST_EMAIL });
  }
}

main()
  .catch((err) => {
    console.error("\nSomething went wrong:", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectFromDatabase();
  });
