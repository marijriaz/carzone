
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function getAdminActor() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return null;

  const roles = String(session.user.role ?? "")
    .split(",")
    .map((role) => role.trim());

  if (!roles.includes("admin") && !roles.includes("manager")) {
    return null;
  }

  return {
    session,
    role: roles.includes("admin") ? "admin" as const : "manager" as const,
  };
}

export async function requireAdminPortal() {
  const actor = await getAdminActor();

  if (!actor) {
    redirect("/admin/login");
  }

  return actor;
}

export async function requireAdminOnly() {
  const actor = await requireAdminPortal();

  if (actor.role !== "admin") {
    redirect("/admin/dashboard");
  }

  return actor;
}
