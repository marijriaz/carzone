
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type RentalCar = {
  id: number;
  name: string;
  brand: string;
  model: string;
  year: number;
  rental_price: number | string;
  availability_status: string;
};

function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function RentalBookingPage() {
  const router = useRouter();

  const [cars, setCars] = useState<RentalCar[]>([]);
  const [carId, setCarId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [pickupTime, setPickupTime] = useState("09:00");
  const [returnTime, setReturnTime] = useState("09:00");

  const [loadingCars, setLoadingCars] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const today = getToday();

  // Load available rental cars from Neon through API
  useEffect(() => {
    async function loadCars() {
      try {
        const response = await fetch("/api/rentals", {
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

        setCars(data.cars || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load rental vehicles."
        );
      } finally {
        setLoadingCars(false);
      }
    }

    loadCars();
  }, [router]);

  const selectedCar = cars.find(
    (car) => String(car.id) === carId
  );

  const rentalDays = useMemo(() => {
    if (!startDate || !returnDate) return 0;

    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${returnDate}T00:00:00Z`);

    const difference =
      (end.getTime() - start.getTime()) /
      (1000 * 60 * 60 * 24);

    return difference >= 0 ? Math.max(1, Math.round(difference)) : 0;
  }, [startDate, returnDate]);

  const dailyPrice = selectedCar
    ? Number(selectedCar.rental_price)
    : 0;

  const totalAmount = dailyPrice * rentalDays;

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

    if (!carId || !startDate || !returnDate || !pickupTime || !returnTime) {
      setError("Please complete all booking fields.");
      return;
    }

    if (startDate < today) {
      setError("Pickup date cannot be in the past.");
      return;
    }

    if (returnDate < startDate) {
      setError("Return date must be after pickup date.");
      return;
    }

    if (
      startDate === returnDate &&
      returnTime <= pickupTime
    ) {
      setError("Return time must be after pickup time.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/rentals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          car_id: carId,
          start_date: startDate,
          return_date: returnDate,
          pickup_time: pickupTime,
          return_time: returnTime,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Booking submission failed."
        );
      }

      setSuccess(
        `Booking submitted successfully! Your booking ID is ${data.booking.id}.`
      );

      setCarId("");
      setStartDate("");
      setReturnDate("");
      setPickupTime("09:00");
      setReturnTime("09:00");

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit booking."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "13px 14px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "15px",
    marginTop: "8px",
    background: "#fff",
    color: "#333",
    boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontWeight: 700,
    color: "#333",
    fontSize: "14px",
    marginBottom: "18px",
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
            CARZONE RENTAL SERVICES
          </p>

          <h1 style={{
            fontSize: "36px",
            color: "#292929",
            margin: "12px 0",
          }}>
            Book Your Rental Car
          </h1>

          <p style={{ color: "#777", lineHeight: 1.7 }}>
            Select your vehicle, choose your pickup and
            return dates, and submit your booking request.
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
            Rental Booking Details
          </h2>

          {/* CAR SELECTION */}
          <label style={labelStyle}>
            Select Your Rental Car

            <select
              value={carId}
              onChange={(e) => setCarId(e.target.value)}
              required
              style={inputStyle}
              disabled={loadingCars || cars.length === 0}
            >
              <option value="">
                {loadingCars
                  ? "Loading available vehicles..."
                  : cars.length === 0
                  ? "No rental cars currently available"
                  : "Choose a vehicle"}
              </option>

              {cars.map((car) => (
                <option key={car.id} value={car.id}>
                  {car.brand} {car.model} ({car.year}) -{" "}
                  {currency.format(Number(car.rental_price))}/day
                </option>
              ))}
            </select>
          </label>

          {selectedCar && (
            <div style={{
              padding: "18px",
              background: "#fff8f1",
              borderRadius: "10px",
              marginBottom: "25px",
              border: "1px solid #ffe1c8",
            }}>
              <h3 style={{ margin: "0 0 8px", color: "#333" }}>
                {selectedCar.brand} {selectedCar.model}
              </h3>

              <p style={{ margin: "5px 0", color: "#666" }}>
                Year: {selectedCar.year}
              </p>

              <p style={{
                margin: "5px 0",
                color: "#f47716",
                fontWeight: 800,
              }}>
                Daily Rental Price: {currency.format(dailyPrice)}
              </p>
            </div>
          )}

          {/* PICKUP DETAILS */}
          <h3 style={{
            fontSize: "18px",
            margin: "28px 0 18px",
            color: "#333",
          }}>
            Pickup Information
          </h3>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "18px",
          }}>

            <label style={labelStyle}>
              Pickup Date
              <input
                type="date"
                min={today}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                style={inputStyle}
              />
            </label>

            <label style={labelStyle}>
              Pickup Time
              <input
                type="time"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                required
                style={inputStyle}
              />
            </label>

          </div>

          {/* RETURN DETAILS */}
          <h3 style={{
            fontSize: "18px",
            margin: "15px 0 18px",
            color: "#333",
          }}>
            Return Information
          </h3>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "18px",
          }}>

            <label style={labelStyle}>
              Return Date
              <input
                type="date"
                min={startDate || today}
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                required
                style={inputStyle}
              />
            </label>

            <label style={labelStyle}>
              Return Time
              <input
                type="time"
                value={returnTime}
                onChange={(e) => setReturnTime(e.target.value)}
                required
                style={inputStyle}
              />
            </label>

          </div>

          {/* PRICE SUMMARY */}
          <div style={{
            background: "#f5f8ff",
            border: "1px solid #e1e8f5",
            borderRadius: "12px",
            padding: "22px",
            margin: "15px 0 25px",
          }}>

            <h3 style={{
              margin: "0 0 18px",
              color: "#292929",
            }}>
              Rental Price Summary
            </h3>

            <div style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "12px",
              color: "#666",
            }}>
              <span>Daily Price</span>
              <strong>
                {currency.format(dailyPrice)}
              </strong>
            </div>

            <div style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "12px",
              color: "#666",
            }}>
              <span>Rental Days</span>
              <strong>{rentalDays}</strong>
            </div>

            <div style={{
              borderTop: "1px solid #ddd",
              paddingTop: "15px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "10px",
            }}>
              <strong style={{ fontSize: "17px" }}>
                Total Amount
              </strong>

              <strong style={{
                fontSize: "23px",
                color: "#f47716",
              }}>
                {currency.format(totalAmount)}
              </strong>
            </div>
          </div>

          {/* ERROR */}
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

          {/* SUCCESS */}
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
                Your request is pending admin confirmation.
              </p>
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
              ? "Submitting Booking..."
              : "Submit Rental Booking →"}
          </button>

          <p style={{
            textAlign: "center",
            color: "#888",
            fontSize: "13px",
            marginTop: "15px",
          }}>
            Your booking will be sent to CarZone management
            for availability confirmation.
          </p>

        </form>
      </div>
    </main>
  );
}
