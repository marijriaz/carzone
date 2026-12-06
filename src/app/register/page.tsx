
"use client";

import { useState, Suspense } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth/client";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Get selected vehicle information from URL
  const intent = searchParams.get("intent")?.toLowerCase() || "";
  const carId = searchParams.get("carId") || "";
  const carName = searchParams.get("carName") || "";

  const isRent = intent === "rent";
  const isBuy = intent === "buy";
  const hasVehicle = (isRent || isBuy) && carName && carId;

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [sellDetails, setSellDetails] = useState({
  brand: searchParams.get("brand") || "",
  model: searchParams.get("model") || "",
  year: searchParams.get("year") || "",
  mileage: searchParams.get("mileage") || "",
  condition: searchParams.get("condition") || "",
  price: searchParams.get("price") || "",
  description: searchParams.get("description") || "",
});

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }


async function handleSubmit(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setError("");

  if (form.password.length < 8) {
    setError("Password must contain at least 8 characters.");
    return;
  }

  if (form.password !== form.confirmPassword) {
    setError("Passwords do not match.");
    return;
  }

  setLoading(true);

  try {
    // Step 1: Create customer account
    const { error: authError } = await authClient.signUp.email({
      name: form.name,
      email: form.email,
      password: form.password,
    });

    if (authError) {
      setError(authError.message || "Registration failed.");
      return;
    }

    // Step 2: Verify that customer has an active session
    let { data: sessionData } = await authClient.getSession();

    // If session was not created automatically, try signing in
    if (!sessionData?.session) {
      const { error: signInError } = await authClient.signIn.email({
        email: form.email,
        password: form.password,
      });

      if (signInError) {
        setError(
          "Account created, but automatic login failed. Please sign in using your registered email and password."
        );
        return;
      }

      const sessionCheck = await authClient.getSession();
      sessionData = sessionCheck.data;
    }

    if (!sessionData?.session) {
      setError(
        "Your account was created, but no active login session was found. Please sign in."
      );
      return;
    }

    // Step 3: Submit Sell Car request with uploaded images
    if (intent === "sell") {
      let uploadedImages = [];

      try {
        const savedImages = sessionStorage.getItem("carzoneSellImages");

        uploadedImages = savedImages ? JSON.parse(savedImages) : [];

        if (!Array.isArray(uploadedImages)) {
          uploadedImages = [];
        }
      } catch {
        uploadedImages = [];
      }

      const sellResponse = await fetch("/api/customer/sell-car", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...sellDetails,
          images: uploadedImages,
        }),
      });

      const sellResult = await sellResponse.json();

      if (!sellResponse.ok) {
        setError(
          sellResult.message ||
          "Your account was created, but your car selling request could not be submitted."
        );
        return;
      }

      sessionStorage.removeItem("carzoneSellImages");
    }

    // Step 4: Open customer dashboard
    router.replace("/customer/dashboard");
    router.refresh();

  } catch (err) {
    console.error("Registration error:", err);

    setError(
      err instanceof Error
        ? err.message
        : "Registration failed. Check server logs."
    );
  } finally {
    setLoading(false);
  }
}

  return (
    <main className="register-page">

      <style jsx>{`

        .register-page {
          width: 100%;
          min-height: 650px;
          background: #F8F9FB;
          padding: 55px 20px 75px;
          color: #30343B;
        }

        .register-container {
          max-width: 1100px;
          margin: auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 55px;
        }

        .register-intro {
          padding: 20px;
        }

        .register-label {
          display: inline-block;
          color: #F47721;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 3px;
          margin-bottom: 18px;
        }

        .register-intro h1 {
          font-size: clamp(35px, 4vw, 50px);
          line-height: 1.2;
          font-weight: 800;
          margin-bottom: 20px;
          color: #252B33;
        }

        .register-intro h1 span {
          color: #F47721;
        }

        .register-intro > p {
          font-size: 16px;
          line-height: 1.9;
          color: #727985;
          max-width: 460px;
        }

        .register-benefits {
          display: grid;
          gap: 17px;
          margin-top: 35px;
        }

        .benefit {
          display: flex;
          align-items: center;
          gap: 13px;
          color: #444B55;
          font-size: 14px;
          font-weight: 600;
        }

        .benefit-icon {
          width: 35px;
          height: 35px;
          display: flex;
          justify-content: center;
          align-items: center;
          flex-shrink: 0;
          background: #FFF0E5;
          color: #F47721;
          border-radius: 50%;
          font-weight: 800;
        }

        .register-card {
          background: #FFFFFF;
          padding: 38px;
          border-radius: 16px;
          border: 1px solid #ECEEF1;
          box-shadow: 0 15px 45px rgba(30,40,55,0.07);
        }

        .card-heading {
          margin-bottom: 25px;
        }

        .card-heading h2 {
          font-size: 27px;
          font-weight: 800;
          color: #252B33;
          margin-bottom: 9px;
        }

        .card-heading p {
          font-size: 14px;
          color: #858B95;
          line-height: 1.6;
        }

        .vehicle-selection {
          background: #FFF5ED;
          border: 1px solid #F9D8C0;
          border-left: 4px solid #F47721;
          padding: 17px;
          border-radius: 9px;
          margin-bottom: 25px;
        }

        .vehicle-selection small {
          display: block;
          color: #B9682F;
          font-weight: 800;
          letter-spacing: 1px;
          font-size: 11px;
          margin-bottom: 8px;
        }

        .vehicle-selection h3 {
          font-size: 19px;
          color: #30343B;
          margin-bottom: 7px;
        }

        .vehicle-selection span {
          color: #F47721;
          font-size: 13px;
          font-weight: 800;
        }

        .register-form {
          display: grid;
          gap: 17px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-size: 13px;
          font-weight: 700;
          color: #454B55;
        }

        .form-group input {
          width: 100%;
          height: 49px;
          padding: 0 14px;
          background: #FFFFFF;
          color: #30343B;
          border: 1px solid #DDE1E7;
          border-radius: 7px;
          outline: none;
          font-size: 14px;
          transition: .25s;
        }

        .form-group input:focus {
          border-color: #F47721;
          box-shadow: 0 0 0 3px rgba(244,119,33,.10);
        }

        .form-group input::placeholder {
          color: #A0A6AF;
        }

        .password-wrap {
          position: relative;
        }

        .password-wrap input {
          padding-right: 75px;
        }

        .password-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #F47721;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .register-error {
          padding: 12px;
          background: #FFF0F0;
          color: #C43D3D;
          border-radius: 7px;
          font-size: 13px;
        }

        .register-submit {
          width: 100%;
          height: 52px;
          margin-top: 5px;
          background: #F47721;
          color: #FFFFFF;
          border: none;
          border-radius: 7px;
          font-size: 15px;
          font-weight: 800;
          cursor: pointer;
          transition: .3s;
        }

        .register-submit:hover:not(:disabled) {
          background: #D95E10;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(244,119,33,.20);
        }

        .register-submit:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .register-footer {
          text-align: center;
          color: #858B95;
          font-size: 13px;
          margin-top: 23px;
        }

        .register-footer a {
          color: #F47721;
          font-weight: 800;
          text-decoration: none;
        }

        .register-footer a:hover {
          text-decoration: underline;
        }

        .register-secure {
          margin-top: 20px;
          padding-top: 17px;
          border-top: 1px solid #ECEEF1;
          text-align: center;
          color: #9298A1;
          font-size: 11px;
        }

        .browse-link {
          display: inline-block;
          margin-top: 25px;
          color: #F47721;
          font-weight: 800;
          font-size: 14px;
          text-decoration: none;
        }

        .browse-link:hover {
          text-decoration: underline;
        }

        @media(max-width: 800px) {
          .register-container {
            grid-template-columns: 1fr;
            gap: 25px;
            max-width: 540px;
          }

          .register-intro {
            padding: 5px;
          }

          .register-intro h1 {
            font-size: 36px;
          }

          .register-benefits {
            display: none;
          }
        }

        @media(max-width: 500px) {
          .register-page {
            padding: 35px 14px 50px;
          }

          .register-card {
            padding: 24px 19px;
          }

          .card-heading h2 {
            font-size: 23px;
          }
        }

      `}</style>

      <div className="register-container">

        {/* LEFT INTRODUCTION */}

        <section className="register-intro">

          <span className="register-label">
            JOIN CARZONE
          </span>

          <h1>
            Your Next Drive
            <br />
            Starts <span>Here.</span>
          </h1>

          <p>
            Create your CarZone account and enjoy a
            convenient experience for renting cars,
            purchasing vehicles and managing your
            automotive journey.
          </p>

          <div className="register-benefits">

            <div className="benefit">
              <span className="benefit-icon">✓</span>
              Easy vehicle rental and booking
            </div>

            <div className="benefit">
              <span className="benefit-icon">✓</span>
              Explore vehicles available for purchase
            </div>

            <div className="benefit">
              <span className="benefit-icon">✓</span>
              Manage your customer account
            </div>

          </div>

          <Link href="/cars" className="browse-link">
            Explore Available Vehicles →
          </Link>

        </section>

        {/* REGISTRATION FORM */}

        <section className="register-card">

          <div className="card-heading">

            <h2>Create Your Account</h2>

            <p>
              Enter your details below to become a
              CarZone customer.
            </p>

          </div>

          {/* SELECTED VEHICLE */}

          {hasVehicle && (
            <div className="vehicle-selection">

              <small>
                {isRent ? "YOUR SELECTED RENTAL" : "YOUR SELECTED VEHICLE"}
              </small>

              <h3>{carName}</h3>

              <span>
                {isRent
                  ? "✓ RENTAL BOOKING"
                  : "✓ VEHICLE PURCHASE"}
              </span>

            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="register-form"
          >

            <div className="form-group">

              <label htmlFor="name">
                Full Name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
                required
              />

            </div>

            <div className="form-group">

              <label htmlFor="email">
                Email Address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email address"
                autoComplete="email"
                required
              />

            </div>

            <div className="form-group">

              <label htmlFor="password">
                Password
              </label>

              <div className="password-wrap">

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>

              </div>

            </div>

            <div className="form-group">

              <label htmlFor="confirmPassword">
                Confirm Password
              </label>

              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                autoComplete="new-password"
                required
              />

            </div>

            {error && (
              <p className="register-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading
                ? "Creating Your Account..."
                : "CREATE ACCOUNT →"}
            </button>

          </form>

          <p className="register-footer">
            Already have an account?{" "}
            <Link href="/login">
              Sign In
            </Link>
          </p>

          <div className="register-secure">
            Your account details are handled securely by CarZone.
          </div>

        </section>

      </div>

    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: "80px 20px", textAlign: "center" }}>
          Loading registration page...
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
