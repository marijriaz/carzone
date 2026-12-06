
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import AdminSidebar from "./components/AdminSidebar";
import "./admin.css";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Allow the login page without authentication
  // (avoid redirecting the login page to itself).
  // This layout cannot reliably identify the current child route.
  const roles = String(session?.user.role ?? "")
    .split(",")
    .map((role) => role.trim().toLowerCase());

  const role = roles.includes("admin")
    ? "admin"
    : roles.includes("manager")
      ? "manager"
      : null;

  if (!session || !role) {
    return <>{children}</>;
  }

  return (
    <div className="admin-shell">
      <AdminSidebar role={role} />
      <main className="admin-main">
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}
