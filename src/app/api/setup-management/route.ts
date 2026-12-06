
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    // Development only
    if (process.env.NODE_ENV !== "development") {
      return NextResponse.json(
        { error: "Not available." },
        { status: 404 }
      );
    }

    // Protect setup endpoint
    const secret = process.env.BOOTSTRAP_SECRET;

    if (
      !secret ||
      request.headers.get("x-bootstrap-secret") !== secret
    ) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    const accounts = [
      {
        name: "CarZone Admin",
        email: process.env.ADMIN_EMAIL!,
        password: process.env.ADMIN_PASSWORD!,
        role: "admin",
      },
      {
        name: "CarZone Manager",
        email: process.env.MANAGER_EMAIL!,
        password: process.env.MANAGER_PASSWORD!,
        role: "manager",
      },
    ];

    for (const account of accounts) {
      if (!account.email || !account.password) {
        throw new Error("Account credentials missing in .env.local");
      }

      if (account.password.length < 8) {
        throw new Error("Password must be at least 8 characters.");
      }

      const existing = await db.query(
        `SELECT id FROM public."user"
         WHERE LOWER(email) = LOWER($1)
         LIMIT 1`,
        [account.email]
      );

      // Create account through Better Auth.
      // Better Auth handles password hashing.
      if (existing.rows.length === 0) {
        await auth.api.signUpEmail({
          body: {
            name: account.name,
            email: account.email,
            password: account.password,
          },
        });
      }

      // Assign correct management role
      await db.query(
        `UPDATE public."user"
         SET role = $1
         WHERE LOWER(email) = LOWER($2)`,
        [account.role, account.email]
      );
    }

    return NextResponse.json({
      success: true,
      message: "Management accounts setup completed.",
      accounts: [
        { email: accounts[0].email, role: "admin" },
        { email: accounts[1].email, role: "manager" },
      ],
    });

  } catch (error) {
    console.error("Management setup error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error
          ? error.message
          : "Account setup failed.",
      },
      { status: 500 }
    );
  }
}
