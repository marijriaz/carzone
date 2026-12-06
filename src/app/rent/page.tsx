
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Car = {
  id: number;
  name: string;
  brand: string;
  model: string;
  year: number;
  rental_price: number | string;
};

export default function RentalBookingPage() {
  const router = useRouter();

  const [cars, setCars] = useState<Car[]>([]);
  const [carId, setCarId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [returnTime, setReturnTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadCars() {
      try {
        const response = await fetch("/api/rentals");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load cars.");
        }

        setCars(data.cars || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load cars."
        );
      }
    }

    loadCars();
  }, []);

  const selectedCar = cars.find(
    (car) => String(car.id) === carId
  );

  const dailyPrice = Number(selectedCar?.rental_price || 0);

  const rentalDays =
    startDate && returnDate && returnDate >= startDate
      ? Math.max(
          1,
          Math.round(
            (Date.parse(returnDate + "T00:00:00Z") -
              Date.parse(startDate + "T00:00:00Z")) / 86400000
          )
        )
      : 0;

  const totalAmount = rentalDays * dailyPrice;

  const today = new Date().toLocaleDateString("en-CA");

  const currency = (amount: number) =>
    "PKR " + amount.toLocaleString("en-PK");

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedCar) {
      setError("Please select a rental car.");
      return;
    }

    if (
      returnDate < startDate ||
      (returnDate === startDate && returnTime <= pickupTime)
    ) {
      setError("Please select a valid return date and time.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/rentals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          car_id: selectedCar.id,
          start_date: startDate,
          return_date: returnDate,
          pickup_time: pickupTime,
          return_time: returnTime,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Booking failed.");
      }

      setSuccess("Your rental booking has been submitted!");

      setTimeout(() => {
        router.push("/customer/bookings");
        router.refresh();
      }, 1500);

    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Booking failed."
      );
    } finally {
      setLoading(false);
    }
  }

  const field: React.CSSProperties = {
    width: "100%",
    padding: "14px",
    border: "1px solid #e5ddd3",
    borderRadius: "9px",
    background: "#fff",
    color: "#333",
    marginTop: "8px",
    boxSizing: "border-box",
  };

  return (
    <main style={{
      background: "#fffaf5",
      minHeight: "100vh",
      padding: "55px 20px 80px",
    }}>
      <div style={{ maxWidth: "900px", margin: "auto" }}>

        <p style={{
          color: "#f47716",
          fontWeight: 800,
          letterSpacing: "3px",
        }}>
          CARZONE RENTAL SERVICES
        </p>

        <h1 style={{ color: "#292929", fontSize: "36px" }}>
          Book Your Perfect Car
        </h1>

        <p style={{ color: "#777", marginBottom: "30px" }}>
          Select an available vehicle and complete your rental details.
        </p>

        <form onSubmit={handleSubmit} style={{
          background: "#fff",
          padding: "30px",
          borderRadius: "16px",
          border: "1px solid #eee",
          boxShadow: "0 8px 30px rgba(0,0,0,0.05)",
        }}>

          <h2>Choose Your Rental Car</h2>

          <label htmlFor="car" style={{ display: "block", marginTop: "20px" }}>
            Available Vehicles
          </label>

          <select
            id="car"
            required
            value={carId}
            onChange={(e) => setCarId(e.target.value)}
            style={field}
          >
            <option value="">Select a car</option>

            {cars.map((car) => (
              <option key={car.id} value={car.id}>
                {car.brand} {car.name} {car.model} ({car.year})
                — {currency(Number(car.rental_price))}/day
              </option>
            ))}
          </select>

          {cars.length === 0 && (
            <p style={{ color: "#b65b20", marginTop: "10px" }}>
              No rental vehicles available. Please check your car listings.
            </p>
          )}

          {selectedCar && (
            <div style={{
              background: "#fff3e7",
              padding: "20px",
              borderRadius: "10px",
              marginTop: "20px",
            }}>
              <h3>
                {selectedCar.brand} {selectedCar.name} {selectedCar.model}
              </h3>
              <p>Year: {selectedCar.year}</p>
              <h3 style={{ color: "#ed7418" }}>
                {currency(dailyPrice)} / Day
              </h3>
            </div>
          )}

          <h2 style={{ marginTop: "30px" }}>
            Pickup & Return Schedule
          </h2>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
            gap: "20px",
            marginTop: "20px",
          }}>

            <div>
              <label htmlFor="start">Pickup Date</label>
              <input
                id="start"
                type="date"
                required
                min={today}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={field}
              />
            </div>

            <div>
              <label htmlFor="return">Return Date</label>
              <input
                id="return"
                type="date"
                required
                min={startDate || today}
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                style={field}
              />
            </div>

            <div>
              <label htmlFor="pickupTime">Pickup Time</label>
              <input
                id="pickupTime"
                type="time"
                required
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                style={field}
              />
            </div>

            <div>
              <label htmlFor="returnTime">Return Time</label>
              <input
                id="returnTime"
                type="time"
                required
                value={returnTime}
                onChange={(e) => setReturnTime(e.target.value)}
                style={field}
              />
            </div>

          </div>

          <div style={{
            background: "#fff3e7",
            padding: "22px",
            borderRadius: "12px",
            marginTop: "30px",
          }}>
            <h3>Booking Summary</h3>
            <p>Rental Duration: {rentalDays} day(s)</p>
            <p>Daily Price: {currency(dailyPrice)}</p>

            <h2 style={{ color: "#ed7418", marginTop: "15px" }}>
              Total: {currency(totalAmount)}
            </h2>
          </div>

          {error && (
            <p role="alert" style={{ color: "#c0392b", marginTop: "20px" }}>
              {error}
            </p>
          )}

          {success && (
            <p role="status" style={{ color: "green", marginTop: "20px" }}>
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !selectedCar}
            style={{
              width: "100%",
              padding: "16px",
              marginTop: "25px",
              background: "#f47716",
              color: "#fff",
              border: "none",
              borderRadius: "9px",
              fontWeight: 700,
              fontSize: "16px",
              cursor: "pointer",
              opacity: loading || !selectedCar ? 0.6 : 1,
            }}
          >
            {loading ? "Submitting..." : "Confirm Rental Booking →"}
          </button>

        </form>
      </div>
    </main>
  );
}
