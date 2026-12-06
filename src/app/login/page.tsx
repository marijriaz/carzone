
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error: authError } = await authClient.signIn.email({
        email,
        password,
      });

      if (authError) {
        setError(authError.message || "Invalid email or password.");
        return;
      }

      router.push("/customer/dashboard");
      router.refresh();

    } catch {
      setError("Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        <div style={styles.logo}>
          CAR<span style={{ color: "#F47721" }}>ZONE</span>
        </div>

        <div style={styles.badge}>WELCOME BACK</div>

        <h1 style={styles.heading}>Customer Login</h1>

        <p style={styles.subtitle}>
          Welcome back! Sign in to manage your bookings,
          purchases and selling requests.
        </p>

        <form onSubmit={handleSubmit} style={styles.form}>

          <div>
            <label htmlFor="email" style={styles.label}>
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              autoComplete="email"
              required
              style={styles.input}
            />
          </div>

          <div>
            <label htmlFor="password" style={styles.label}>
              Password
            </label>

            <div style={{ position: "relative" }}>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                style={{
                  ...styles.input,
                  paddingRight: 75,
                }}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.showPassword}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <div role="alert" style={styles.error}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Signing In..." : "Sign In to Your Account"}
          </button>

        </form>

        <div style={styles.divider}>
          <span>New to CarZone?</span>
        </div>

        <Link href="/register" style={styles.registerButton}>
          Create a New Account
        </Link>

        <p style={styles.bottomText}>
          By signing in, you can access all your CarZone services.
        </p>

        <Link href="/" style={styles.backLink}>
          ← Back to Website
        </Link>

      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "calc(100vh - 100px)",
    background: "#FFF7F1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "45px 20px",
    boxSizing: "border-box",
  },

  card: {
    width: "100%",
    maxWidth: 460,
    background: "#FFFFFF",
    padding: "42px 38px",
    borderRadius: 18,
    boxShadow: "0 12px 45px rgba(80, 45, 20, 0.09)",
    border: "1px solid #F4E6DC",
    boxSizing: "border-box",
  },

  logo: {
    fontSize: 27,
    fontWeight: 900,
    letterSpacing: 1,
    color: "#172033",
    marginBottom: 28,
    textAlign: "center",
  },

  badge: {
    textAlign: "center",
    color: "#F47721",
    fontSize: 12,
    fontWeight: 800,
    letterSpacing: 3,
    marginBottom: 12,
  },

  heading: {
    fontSize: 31,
    fontWeight: 800,
    color: "#202B3C",
    textAlign: "center",
    margin: "0 0 12px",
  },

  subtitle: {
    fontSize: 14,
    lineHeight: 1.7,
    color: "#788294",
    textAlign: "center",
    marginBottom: 30,
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: 21,
  },

  label: {
    display: "block",
    fontSize: 14,
    fontWeight: 700,
    color: "#344054",
    marginBottom: 9,
  },

  input: {
    width: "100%",
    height: 51,
    padding: "0 15px",
    border: "1px solid #DCE1E8",
    borderRadius: 9,
    background: "#FFFFFF",
    fontSize: 14,
    color: "#202B3C",
    outlineColor: "#F47721",
    boxSizing: "border-box",
  },

  showPassword: {
    position: "absolute",
    right: 12,
    top: "50%",
    transform: "translateY(-50%)",
    border: "none",
    background: "transparent",
    color: "#F47721",
    fontWeight: 700,
    cursor: "pointer",
  },

  error: {
    background: "#FFF0EF",
    color: "#C62828",
    padding: 12,
    borderRadius: 8,
    fontSize: 13,
  },

  button: {
    width: "100%",
    height: 52,
    border: "none",
    borderRadius: 9,
    background: "linear-gradient(90deg, #F47721, #F15A18)",
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: 800,
    marginTop: 5,
  },

  divider: {
    textAlign: "center",
    borderTop: "1px solid #EEEEEE",
    marginTop: 28,
    paddingTop: 22,
    color: "#788294",
    fontSize: 13,
  },

  registerButton: {
    display: "block",
    textAlign: "center",
    padding: 14,
    marginTop: 15,
    border: "1px solid #F47721",
    borderRadius: 9,
    color: "#F47721",
    textDecoration: "none",
    fontSize: 14,
    fontWeight: 800,
  },

  bottomText: {
    textAlign: "center",
    fontSize: 12,
    color: "#929BA8",
    lineHeight: 1.6,
    marginTop: 22,
  },

  backLink: {
    display: "block",
    textAlign: "center",
    color: "#596579",
    textDecoration: "none",
    fontSize: 13,
    fontWeight: 600,
    marginTop: 18,
  },
};
