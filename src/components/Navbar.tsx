
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  // Hide Navbar on Customer Dashboard
  if (pathname === "/customer/dashboard") {
    return null;
  }

  return (
    <header className="navbar">
      <div className="nav-container">
        <Link href="/" className="logo">
          CARZONE
        </Link>

        <nav className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/about">About Us</Link>
          <Link href="/cars">Browse Cars</Link>
          <Link href="/contact">Contact Us</Link>
        </nav>

        <div className="nav-actions">
          <Link href="/login" className="nav-login">
            Customer Login
          </Link>

          <Link href="/register" className="nav-register">
            Signup
          </Link>

          <Link href="/admin" className="admin-btn">
            ⚙ Admin Portal
          </Link>
        </div>
      </div>
    </header>
  );
}
