
import type { ReactNode } from "react";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AdminSidebar from "../components/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminPortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/admin/login");
  }

  const roles = String(session.user.role ?? "")
    .split(",")
    .map((r) => r.trim().toLowerCase());

  const role = roles.includes("admin")
    ? "admin"
    : roles.includes("manager")
      ? "manager"
      : null;

  if (!role) {
    redirect("/");
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "250px minmax(0, 1fr)",
        background: "#F4F6FA",
      }}
    >
      <AdminSidebar role={role} />

      <div style={{ minWidth: 0 }}>
        <header
          style={{
            height: 76,
            background: "#FFFFFF",
            borderBottom: "1px solid #E8EBF0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 30px",
            boxSizing: "border-box",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 19, color: "#172033" }}>
              CarZone Management
            </h2>

            <p style={{ margin: "4px 0 0", color: "#8490A2", fontSize: 12 }}>
              Administration Portal
            </p>
          </div>

          <span
            style={{
              background: "#FFF1E8",
              color: "#EA580C",
              padding: "8px 14px",
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {role.toUpperCase()}
          </span>
        </header>

        <main style={{ padding: 30 }}>
          {children}
        </main>
      </div>
    </div>
  );
}
