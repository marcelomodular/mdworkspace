import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/features/auth/server/get-session";
import { createPool } from "@workspace-md/db";
import { createHash, randomBytes } from "crypto";

function hashPassword(password: string, salt: string): string {
  return createHash("sha256").update(password + salt).digest("hex");
}

// GET /api/admin/users - List all users
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const pool = createPool();
    const result = await pool.query(
      `SELECT id, email, name, "createdAt", "updatedAt" FROM "user" ORDER BY "createdAt" DESC`
    );
    await pool.end();

    return NextResponse.json({ users: result.rows });
  } catch (error: any) {
    console.error("Error listing users:", error);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}

// POST /api/admin/users - Create new user
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const body = await request.json();
    const { email, name, password } = body;

    if (!email || !name || !password) {
      return NextResponse.json({ error: "Email, nome e senha são obrigatórios" }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Senha deve ter pelo menos 8 caracteres" }, { status: 400 });
    }

    const pool = createPool();

    // Check if user exists
    const existing = await pool.query(
      'SELECT id FROM "user" WHERE email = $1',
      [email]
    );
    if (existing.rows.length > 0) {
      await pool.end();
      return NextResponse.json({ error: "Usuário já existe" }, { status: 409 });
    }

    // Hash password with SHA-256 + random salt
    const salt = randomBytes(16).toString("hex");
    const hashedPassword = hashPassword(password, salt);

    // Generate UUID
    const id = randomBytes(16).toString("hex");

    // Create user
    await pool.query(
      `INSERT INTO "user" (id, email, name, "emailVerified", "createdAt", "updatedAt") 
       VALUES ($1, $2, $3, false, NOW(), NOW())`,
      [id, email, name]
    );

    // Create account with hashed password
    await pool.query(
      `INSERT INTO "account" (id, "account_id", "provider_id", "user_id", "password", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
      [randomBytes(16).toString("hex"), email, "credential", id, hashedPassword + ":" + salt]
    );

    await pool.end();

    return NextResponse.json({
      success: true,
      user: { id, email, name }
    });
  } catch (error: any) {
    console.error("Error creating user:", error);
    return NextResponse.json({ error: "Erro interno: " + (error?.message || "desconhecido") }, { status: 500 });
  }
}
