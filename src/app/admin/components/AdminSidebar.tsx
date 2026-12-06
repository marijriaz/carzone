
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth/client";

type Props = {
  role: "admin" | "manager";
};

export default function AdminSidebar({ role }: Props) {
  const pathname = usePathname();

  
const links = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: "▦",
  },
  {
    label: "Purchase Orders",
    href: "/admin/purchase-orders",
    icon: "▤",
  },
  {
    label: "Rental Bookings",
    href: "/admin/rental-bookings",
    icon: "▣",
  },

  ...(role === "admin"
    ? [
        {
          label: "Manage Cars",
          href: "/admin/cars",
          icon: "🚙",
        },
        {
          label: "Manager Accounts",
          href: "/admin/managers",
          icon: "♟",
        },
      ]
    : []),
];


  async function handleLogout() {
    await authClient.signOut();
    window.location.assign("/admin/login");
  }

  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <h2>
          CAR<span>ZONE</span>
        </h2>
        <p>MANAGEMENT PORTAL</p>
      </div>

      <p className="admin-menu-title">MAIN MENU</p>

      <nav className="admin-nav">
        {links.map((link) => {
          const active =
            pathname === link.href ||
            (link.href !== "/admin/dashboard" &&
              pathname.startsWith(link.href + "/"));

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`admin-nav-link ${active ? "active" : ""}`}
            >
              <span>{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="admin-logout">
        <p>Signed in as {role.toUpperCase()}</p>

        <button onClick={handleLogout}>
          ↪ Logout
        </button>
      </div>
    </aside>
  );
}
