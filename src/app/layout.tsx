import "./globals.css";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { headers } from "next/headers";

export const metadata: Metadata = {
  title: "CarZone | Rent, Buy & Sell Cars",
  description:
    "Your trusted destination for car rental, buying and selling cars.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";

  const isCustomerDashboard =
    pathname === "/customer/dashboard";

  return (
    <html lang="en">
      <body>
        {!isCustomerDashboard && <Navbar />}

        <main>{children}</main>

        {!isCustomerDashboard && <Footer />}
      </body>
    </html>
  );
}
