
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

  // Hide footer on Admin, Manager and Customer Portal pages
  const hiddenRoutes = [
    "/admin",
    "/login",
    "/register",
    "/signup",
    "/customer",
    "/customer/login",
    "/customer/signup",
    "/customer/register",
    "/customer/rent",
    "/customer/purchase-request",
    "/manager",
    "/manager/login",
    "/buy",
    "/sell",
    "/customer/dashboard",
    "/contact",
    
  ];

  const hideFooter = hiddenRoutes.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(route + "/")
  );

  if (hideFooter) {
    return null;
  }

  return (
    <footer className="footer">

      {/* NEWSLETTER / CTA */}
      <div className="footer-top">
        <div className="container footer-top-content">
          <div>
            <h2>Find Your Next Drive with CarZone</h2>
            <p>
              Buy, rent or sell your vehicle with ease.
              Your journey starts here.
            </p>
          </div>

          <Link href="/cars" className="footer-cta">
            Explore Vehicles →
          </Link>
        </div>
      </div>

      {/* MAIN FOOTER */}
      <div className="container footer-main">

        <div className="footer-brand">
          <Link href="/" className="footer-logo">
            CAR<span>ZONE</span>
          </Link>

          <p>
            Your trusted destination for car rental,
            buying and selling. Discover vehicles,
            explore opportunities and enjoy a
            convenient automotive experience.
          </p>
        </div>

        <div className="footer-column">
          <h3>Quick Links</h3>
          <Link href="/">Home</Link>
          <Link href="/about">About Us</Link>
          <Link href="/cars">Browse Cars</Link>
          <Link href="/contact">Contact Us</Link>
        </div>

        <div className="footer-column">
          <h3>Our Services</h3>
          <Link href="/rent">Rent a Car</Link>
          <Link href="/buy">Buy a Car</Link>
          <Link href="/sell">Sell Your Car</Link>
          <Link href="/cars">Explore Vehicles</Link>
        </div>

        <div className="footer-column">
          <h3>Customer Account</h3>
          <Link href="/login">Customer Login</Link>
          <Link href="/register">Create Account</Link>
          <Link href="/customer">My Dashboard</Link>
        </div>

        <div className="footer-column">
          <h3>Management Portal</h3>
          <Link href="/admin">Admin Portal</Link>
          <Link href="/admin">Manager Portal</Link>
        </div>

      </div>

      {/* BOTTOM FOOTER */}
      <div className="footer-bottom">
        <div className="container footer-bottom-content">
          <p>
            © 2026 CarZone Motors. All Rights Reserved.
          </p>

          <div className="footer-bottom-links">
            <Link href="/about">About CarZone</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>
      </div>

    </footer>
  );
}
