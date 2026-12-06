
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error: loginError } =
        await authClient.signIn.email({ email, password });

      if (loginError) {
        setError(loginError.message || "Login failed.");
        return;
      }

      const { data, error: sessionError } =
        await authClient.getSession();

      if (sessionError || !data?.user) {
        setError("Unable to verify account.");
        await authClient.signOut();
        return;
      }

      const roles = String(data.user.role ?? "")
  .split(",")
  .map((r) => r.trim().toLowerCase());

      if (!roles.includes("admin") && !roles.includes("manager")) {
        await authClient.signOut();
        setError("You are not authorized to access the Admin Portal.");
        return;
      }

      router.replace("/admin/dashboard");
      router.refresh();

    } catch {
      setError("Unable to login. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#FFF8F3",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "35px 20px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "460px",
          background: "#FFFFFF",
          padding: "42px",
          borderRadius: "18px",
          border: "1px solid #F5E5D9",
          boxShadow: "0 15px 45px rgba(100, 55, 20, 0.08)",
          boxSizing: "border-box",
        }}
      >
        {/* BRAND */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <Link
            href="/"
            style={{
              fontSize: "32px",
              fontWeight: 900,
              letterSpacing: "1px",
              color: "#292929",
              textDecoration: "none",
            }}
          >
            CAR<span style={{ color: "#F47721" }}>ZONE</span>
          </Link>

          <div
            style={{
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "3px",
              color: "#A18A79",
              marginTop: "8px",
            }}
          >
            MANAGEMENT PORTAL
          </div>
        </div>

        {/* HEADING */}
        <div style={{ marginBottom: "28px" }}>
          <p
            style={{
              color: "#F47721",
              fontSize: "12px",
              fontWeight: 800,
              letterSpacing: "2px",
              marginBottom: "10px",
            }}
          >
            SECURE ACCESS
          </p>

          <h1
            style={{
              fontSize: "28px",
              color: "#252525",
              margin: "0 0 10px",
              fontWeight: 800,
            }}
          >
            Welcome Back!
          </h1>

          <p style={{ color: "#858585", fontSize: "14px", margin: 0 }}>
            Sign in to access your administration dashboard.
          </p>
        </div>

        {/* LOGIN FORM */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          <div>
            <label
              htmlFor="admin-email"
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 700,
                color: "#393939",
                marginBottom: "9px",
              }}
            >
              Email Address
            </label>

            <input
              id="admin-email"
              type="email"
              placeholder="Enter your email address"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: "100%",
                height: "49px",
                padding: "0 14px",
                border: "1px solid #E7DDD5",
                borderRadius: "9px",
                fontSize: "14px",
                outlineColor: "#F47721",
                boxSizing: "border-box",
                background: "#FFFCFA",
              }}
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 700,
                color: "#393939",
                marginBottom: "9px",
              }}
            >
              Password
            </label>

            <input
              id="admin-password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: "100%",
                height: "49px",
                padding: "0 14px",
                border: "1px solid #E7DDD5",
                borderRadius: "9px",
                fontSize: "14px",
                outlineColor: "#F47721",
                boxSizing: "border-box",
                background: "#FFFCFA",
              }}
            />
          </div>

          {error && (
            <div
              role="alert"
              style={{
                padding: "12px",
                background: "#FFF0EE",
                color: "#C0392B",
                borderRadius: "8px",
                fontSize: "13px",
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              height: "51px",
              border: "none",
              borderRadius: "9px",
              background: loading ? "#F6A36D" : "#F47721",
              color: "#FFFFFF",
              fontSize: "15px",
              fontWeight: 800,
              cursor: loading ? "not-allowed" : "pointer",
              marginTop: "5px",
            }}
          >
            {loading ? "Signing In..." : "Sign In to Portal →"}
          </button>
        </form>

        {/* BACK TO WEBSITE */}
        <div
          style={{
            textAlign: "center",
            borderTop: "1px solid #F0E8E2",
            marginTop: "28px",
            paddingTop: "22px",
          }}
        >
          <Link
            href="/"
            style={{
              color: "#8B796D",
              fontSize: "13px",
              textDecoration: "none",
              fontWeight: 600,
            }}
          >
            ← Back to Website
          </Link>
        </div>
      </div>
    </main>
  );
}
