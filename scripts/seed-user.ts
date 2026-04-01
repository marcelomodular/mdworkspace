import { createPool } from "@workspace-md/db";
import { createHash, randomBytes } from "crypto";

function hashPassword(password: string, salt: string): string {
  return createHash("sha256").update(password + salt).digest("hex");
}

const email = "admin@local";
const name = "Admin";
const password = "admin1234";

async function seed() {
  const pool = createPool();

  // Check if user exists
  const existing = await pool.query('SELECT id FROM "user" WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    console.log("User already exists:", email);
    await pool.end();
    return;
  }

  const salt = randomBytes(16).toString("hex");
  const hashedPassword = hashPassword(password, salt);
  const id = randomBytes(16).toString("hex");

  await pool.query(
    `INSERT INTO "user" (id, email, name, "emailVerified", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, false, NOW(), NOW())`,
    [id, email, name]
  );

  await pool.query(
    `INSERT INTO "account" (id, "account_id", "provider_id", "user_id", "password", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
    [randomBytes(16).toString("hex"), email, "credential", id, hashedPassword + ":" + salt]
  );

  await pool.end();
  console.log("User created:");
  console.log("  Email:", email);
  console.log("  Password:", password);
}

seed().catch(console.error);
