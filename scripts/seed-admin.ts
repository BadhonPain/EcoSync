import path from "node:path";
import { MongoClient } from "mongodb";

/**
 * Secure initial setup for the first Admin account.
 * Creates the admin only when no Admin exists yet, then assigns the role
 * directly in MongoDB (roles cannot be set through public registration).
 */
async function main() {
  try {
    process.loadEnvFile(path.resolve(process.cwd(), ".env"));
  } catch {
    // Environment variables may already be provided by the shell.
  }

  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const phone = process.env.ADMIN_PHONE?.trim();
  const password = process.env.ADMIN_PASSWORD;
  const mongoUri = process.env.MONGODB_URI;

  if (!name || !email || !phone || !password) {
    throw new Error(
      "Set ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE and ADMIN_PASSWORD in .env before seeding."
    );
  }
  if (!mongoUri) {
    throw new Error("MONGODB_URI is required in .env");
  }
  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters long.");
  }
  if (!/^\+?[0-9\s\-()]{7,20}$/.test(phone)) {
    throw new Error("ADMIN_PHONE must be a valid phone number.");
  }

  const client = new MongoClient(mongoUri);
  await client.connect();

  try {
    const db = client.db("ecosync-db");
    const users = db.collection("user");

    const existingAdmin = await users.findOne({ role: "admin" });
    if (existingAdmin) {
      console.log(
        `An Admin account already exists (${existingAdmin.email}). No changes were made.`
      );
      return;
    }

    const existingUser = await users.findOne({ email });
    if (existingUser) {
      throw new Error(
        `An account already exists for ${email}. Choose a different ADMIN_EMAIL.`
      );
    }

    const { auth } = await import("../app/lib/auth");

    try {
      await auth.api.signUpEmail({
        body: { name, email, password, phoneNumber: phone },
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown Better Auth error";
      throw new Error(`Could not create admin account: ${message}`);
    }

    const result = await users.updateOne(
      { email },
      { $set: { role: "admin", updatedAt: new Date() } }
    );

    if (result.modifiedCount !== 1) {
      throw new Error(
        "Admin account was created but the admin role could not be assigned."
      );
    }

    console.log(`Admin account created successfully: ${email}`);
  } finally {
    const globalClient = (
      globalThis as { __ecosyncMongoClient?: MongoClient }
    ).__ecosyncMongoClient;
    if (globalClient && globalClient !== client) {
      await globalClient.close().catch(() => undefined);
    }
    await client.close();
  }
}

main().catch((error: unknown) => {
  console.error(
    "Admin seed failed:",
    error instanceof Error ? error.message : error
  );
  process.exit(1);
});
