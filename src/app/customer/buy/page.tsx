
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Car = {
  id: number;
  name: string;
  brand: string;
  model: string;
  year: number;
  selling_price: number | string;
  listing_type: string;
  availability_status: string;
};

export default function PurchasePage() {
  const router = useRouter();

  const [cars, setCars] = useState<Car[]>([]);
  const [carId, setCarId] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadCars() {
      try {
        const response = await fetch("/api/buy");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load cars.");
        }

        setCars(data.cars || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load cars."
        );
      } finally {
        setFetching(false);
      }
    }

    loadCars();
  }, []);

  const selectedCar = cars.find(
    (car) => String(car.id) === carId
  );

  const price = Number(selectedCar?.selling_price || 0);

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

    if (!selectedCar) {
      setError("Please select a vehicle.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/buy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          car_id: selectedCar.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Purchase request failed."
        );
      }

      setSuccess(
        "Your purchase request has been submitted successfully!"
      );

      setTimeout(() => {
        router.push("/customer/purchases");
        router.refresh();
      }, 1500);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const fieldStyle: React.CSSProperties = {
    width: "100%",
    padding: "15px",
    border: "1px solid #e5ddd3",
    borderRadius: "9px",
    background: "#fff",
    color: "#333",
    fontSize: "15px",
    marginTop: "9px",
    boxSizing: "border-box",
  };

  return (
    <main style={{
      background: "#fffaf5",
      minHeight: "100vh",
      padding: "55px 20px 80px",
    }}>

      <div style={{
        maxWidth: "950px",
        margin: "auto",
      }}>

        <div style={{ marginBottom: "35px" }}>
          <p style={{
            color: "#f47719",
            fontWeight: 800,
            letterSpacing: "3px",
            fontSize: "13px",
          }}>
            CARZONE PREMIUM COLLECTION
          </p>

          <h1 style={{
            color: "#292929",
            fontSize: "38px",
            margin: "12px 0",
          }}>
            Purchase Your Dream Car
          </h1>

          <p style={{
            color: "#777",
            lineHeight: 1.8,
          }}>
            Choose your preferred vehicle and submit
            your purchase request. Our team will contact
            you to discuss the next steps.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            background: "#fff",
            padding: "35px",
            borderRadius: "18px",
            border: "1px solid #eee",
            boxShadow: "0 8px 30px rgba(0,0,0,0.05)",
          }}
        >

          <h2 style={{ color: "#292929" }}>
            Select Your Vehicle
          </h2>

          <div style={{ marginTop: "25px" }}>
            <label style={{ fontWeight: 700 }}>
              Available Cars
            </label>

            <select
              required
              value={carId}
              onChange={(e) => setCarId(e.target.value)}
              disabled={fetching}
              style={fieldStyle}
            >
              <option value="">
                {fetching
                  ? "Loading available cars..."
                  : "Select your preferred car"}
              </option>

              {cars.map((car) => (
                <option key={car.id} value={car.id}>
                  {car.brand} {car.name} {car.model} ({car.year})
                  — {currency.format(Number(car.selling_price))}
                </option>
              ))}
            </select>

            {!fetching && cars.length === 0 && (
              <p style={{
                color: "#c45b24",
                marginTop: "12px",
              }}>
                No available cars for purchase were found.
              </p>
            )}
          </div>

          {selectedCar && (
            <div style={{
              background: "#fff4e9",
              padding: "25px",
              borderRadius: "12px",
              marginTop: "25px",
              border: "1px solid #ffe0c2",
            }}>
              <p style={{
                color: "#777",
                fontSize: "13px",
                fontWeight: 700,
              }}>
                SELECTED VEHICLE
              </p>

              <h2 style={{
                color: "#292929",
                margin: "10px 0",
              }}>
                {selectedCar.brand} {selectedCar.name}
              </h2>

              <p style={{ color: "#666" }}>
                Model: {selectedCar.model}
              </p>

              <p style={{ color: "#666" }}>
                Year: {selectedCar.year}
              </p>

              <h2 style={{
                color: "#ed7418",
                marginTop: "18px",
              }}>
                {currency.format(price)}
              </h2>
            </div>
          )}

          <div style={{
            marginTop: "30px",
            padding: "20px",
            background: "#f8f8f8",
            borderRadius: "10px",
          }}>
            <h3 style={{ color: "#333" }}>
              What happens next?
            </h3>

            <p style={{
              color: "#777",
              lineHeight: 1.8,
              marginTop: "10px",
            }}>
              After submitting your request, our CarZone
              team will review your selection and contact
              you to discuss vehicle availability,
              inspection and payment arrangements.
            </p>
          </div>

          {error && (
            <p role="alert" style={{
              color: "#c0392b",
              background: "#fff0ed",
              padding: "13px",
              borderRadius: "8px",
              marginTop: "20px",
            }}>
              {error}
            </p>
          )}

          {success && (
            <p role="status" style={{
              color: "#237a42",
              background: "#edfff2",
              padding: "13px",
              borderRadius: "8px",
              marginTop: "20px",
            }}>
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || fetching || !selectedCar}
            style={{
              width: "100%",
              padding: "17px",
              marginTop: "25px",
              background: "#f47719",
              color: "#fff",
              border: "none",
              borderRadius: "9px",
              fontSize: "16px",
              fontWeight: 700,
              cursor: "pointer",
              opacity:
                loading || fetching || !selectedCar ? 0.6 : 1,
            }}
          >
            {loading
              ? "Submitting Request..."
              : "Submit Purchase Request →"}
          </button>

        </form>
      </div>
    </main>
  );
}
