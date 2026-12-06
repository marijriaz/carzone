
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getAdminActor } from "@/lib/admin-auth";

export async function GET() {
  const actor = await getAdminActor();

  if (!actor || actor.role !== "admin") {
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 }
    );
  }

  const result = await auth.api.listUsers({
    query: { limit: 100 },
    headers: await headers(),
  });

  const managers = result.users.filter((user) =>
    String(user.role ?? "").split(",").includes("manager")
  );

  return NextResponse.json({ managers });
}

export async function POST(request: Request) {
  const actor = await getAdminActor();

  if (!actor || actor.role !== "admin") {
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 }
    );
  }

  try {
    const { name, email, password } = await request.json();

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      password.length < 8
    ) {
      return NextResponse.json(
        { error: "Enter a valid name, email and password of at least 8 characters." },
        { status: 400 }
      );
    }

    const user = await auth.api.createUser({
      body: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: "manager",
      },
      headers: await headers(),
    });

    return NextResponse.json(
      { message: "Manager created successfully", user },
      { status: 201 }
    );
  } catch (error) {
    console.error("Manager creation error:", error);

    return NextResponse.json(
      { error: "Unable to create manager. Check the email and try again." },
      { status: 400 }
    );
  }
}
