
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type PurchaseCar = {
  id: number;
  name: string;
  brand: string;
  model: string;
  year: number;
  selling_price: number | string;
  availability_status: string;
};

export default function PurchaseRequestPage() {
  const router = useRouter();

  const [cars, setCars] = useState<PurchaseCar[]>([]);
  const [carId, setCarId] = useState("");
  const [loadingCars, setLoadingCars] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCars() {
      try {
       const response = await fetch("/api/buy-cars", {
      cache: "no-store",
    });

        const data = await response.json();

        if (response.status === 401) {
          router.push("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(data.error || "Unable to load cars.");
        }

        if (!cancelled) {
          setCars(data.cars || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load purchase vehicles."
          );
        }
      } finally {
        if (!cancelled) setLoadingCars(false);
      }
    }

    loadCars();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const selectedCar = cars.find(
    (car) => String(car.id) === carId
  );

  const currency = new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  });

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!carId) {
      setError("Please select a car.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/buy", {
       method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          car_id: carId,
        }),
      });

      const data = await response.json();



      
      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Purchase request failed."
        );
      }

      setSuccess(
        `Purchase request submitted successfully! Your Order ID is ${data.order.id}.`
      );

      setCarId("");

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit purchase request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "14px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "15px",
    marginTop: "9px",
    background: "#fff",
    color: "#333",
    boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontWeight: 700,
    color: "#333",
    fontSize: "14px",
    marginBottom: "20px",
  };

  return (
    <main style={{
      background: "#f8f9fb",
      minHeight: "100vh",
      padding: "55px 20px 80px",
    }}>

      <div style={{
        maxWidth: "850px",
        margin: "0 auto",
      }}>

        <div style={{ marginBottom: "30px" }}>

          <p style={{
            color: "#f47716",
            fontWeight: 800,
            letterSpacing: "3px",
            fontSize: "13px",
          }}>
            CARZONE VEHICLE SALES
          </p>

          <h1 style={{
            fontSize: "36px",
            color: "#292929",
            margin: "12px 0",
          }}>
            Purchase Your Dream Car
          </h1>

          <p style={{
            color: "#777",
            lineHeight: 1.7,
          }}>
            Select your preferred vehicle from our
            available collection and submit your
            purchase request.
          </p>

          <Link
            href="/customer/dashboard"
            style={{
              color: "#f47716",
              textDecoration: "none",
              fontWeight: 700,
            }}
          >
            ← Back to Customer Dashboard
          </Link>

        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            background: "#fff",
            borderRadius: "16px",
            padding: "32px",
            boxShadow: "0 5px 25px rgba(0,0,0,0.05)",
          }}
        >

          <h2 style={{
            fontSize: "23px",
            marginBottom: "25px",
            color: "#292929",
          }}>
            Vehicle Purchase Details
          </h2>

          <label style={labelStyle}>
            Select Your Car

            <select
              value={carId}
              onChange={(e) => setCarId(e.target.value)}
              required
              style={inputStyle}
              disabled={loadingCars || cars.length === 0}
            >
              <option value="">
                {loadingCars
                  ? "Loading available cars..."
                  : cars.length === 0
                  ? "No cars currently available for sale"
                  : "Choose a vehicle"}
              </option>

              {cars.map((car) => (
                <option key={car.id} value={car.id}>
                  {car.brand} {car.model} ({car.year}) -{" "}
                  {currency.format(Number(car.selling_price))}
                </option>
              ))}
            </select>
          </label>

          {selectedCar && (
            <div style={{
              padding: "22px",
              background: "#fff8f1",
              borderRadius: "10px",
              marginBottom: "25px",
              border: "1px solid #ffe1c8",
            }}>

              <h3 style={{
                margin: "0 0 12px",
                color: "#333",
                fontSize: "21px",
              }}>
                {selectedCar.brand} {selectedCar.model}
              </h3>

              <p style={{ color: "#666" }}>
                Vehicle: {selectedCar.name}
              </p>

              <p style={{ color: "#666" }}>
                Manufacturing Year: {selectedCar.year}
              </p>

              <p style={{
                color: "#f47716",
                fontWeight: 800,
                fontSize: "21px",
              }}>
                Selling Price:{" "}
                {currency.format(Number(selectedCar.selling_price))}
              </p>

            </div>
          )}

          {error && (
            <div role="alert" style={{
              padding: "13px",
              borderRadius: "8px",
              background: "#fff0f0",
              color: "#c62828",
              marginBottom: "18px",
            }}>
              {error}
            </div>
          )}

          {success && (
            <div role="status" style={{
              padding: "15px",
              borderRadius: "8px",
              background: "#eaf8ee",
              color: "#176b32",
              marginBottom: "18px",
              lineHeight: 1.7,
            }}>
              {success}
              <p style={{ marginBottom: 0 }}>
                Your purchase request is pending admin confirmation.
              </p>
              <Link
                href="/customer/purchases"
                style={{
                  color: "#176b32",
                  fontWeight: 700,
                }}
              >
                View My Purchases →
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={
              submitting ||
              loadingCars ||
              cars.length === 0 ||
              !selectedCar
            }
            style={{
              width: "100%",
              padding: "16px",
              background: submitting ? "#aaa" : "#f47716",
              color: "#fff",
              border: "none",
              borderRadius: "9px",
              fontSize: "16px",
              fontWeight: 800,
              cursor: submitting ? "not-allowed" : "pointer",
            }}
          >
            {submitting
              ? "Submitting Request..."
              : "Submit Purchase Request →"}
          </button>

          <p style={{
            textAlign: "center",
            color: "#888",
            fontSize: "13px",
            marginTop: "15px",
          }}>
            Your purchase request will be sent to
            CarZone management for confirmation.
          </p>

        </form>
      </div>
    </main>
  );
}
