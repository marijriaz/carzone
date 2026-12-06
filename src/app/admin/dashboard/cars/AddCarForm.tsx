
"use client";

import { useState } from "react";

export default function AddCarForm() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    brand: "",
    model: "",
    year: "",
    description: "",
    rental_price: "",
    selling_price: "",
    listing_type: "rent",
  });

  function update(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/cars", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to add car.");
      }

      setMessage("Car added successfully!");

      setForm({
        name: "",
        brand: "",
        model: "",
        year: "",
        description: "",
        rental_price: "",
        selling_price: "",
        listing_type: "rent",
      });

    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "13px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    marginTop: "7px",
    boxSizing: "border-box" as const,
  };

  return (
    <form onSubmit={submit} style={{
      background: "white",
      padding: "30px",
      borderRadius: "14px",
      border: "1px solid #eee",
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))",
      gap: "20px",
    }}>

      {[
        ["name", "Car Name"],
        ["brand", "Brand"],
        ["model", "Model"],
        ["year", "Manufacturing Year"],
      ].map(([key, label]) => (
        <label key={key}>
          <strong>{label}</strong>
          <input
            required
            name={key}
            value={form[key as keyof typeof form]}
            onChange={update}
            style={inputStyle}
            type={key === "year" ? "number" : "text"}
          />
        </label>
      ))}

      <label>
        <strong>Listing Type</strong>
        <select
          name="listing_type"
          value={form.listing_type}
          onChange={update}
          style={inputStyle}
        >
          <option value="rent">For Rent</option>
          <option value="buy">For Sale</option>
          <option value="both">Rent & Sale</option>
        </select>
      </label>

      {(form.listing_type === "rent" ||
        form.listing_type === "both") && (
        <label>
          <strong>Daily Rental Price</strong>
          <input
            type="number"
            min="0"
            step="0.01"
            required
            name="rental_price"
            value={form.rental_price}
            onChange={update}
            style={inputStyle}
          />
        </label>
      )}

      {(form.listing_type === "buy" ||
        form.listing_type === "both") && (
        <label>
          <strong>Selling Price</strong>
          <input
            type="number"
            min="0"
            step="0.01"
            required
            name="selling_price"
            value={form.selling_price}
            onChange={update}
            style={inputStyle}
          />
        </label>
      )}

      <label style={{ gridColumn: "1 / -1" }}>
        <strong>Description</strong>
        <textarea
          name="description"
          value={form.description}
          onChange={update}
          rows={4}
          style={inputStyle}
        />
      </label>

      <div style={{ gridColumn: "1 / -1" }}>
        {message && (
          <p style={{ color: message.includes("successfully") ? "green" : "red" }}>
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            background: "#f47716",
            color: "white",
            border: "none",
            padding: "15px 30px",
            borderRadius: "8px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {loading ? "Adding Car..." : "Add Car"}
        </button>
      </div>
    </form>
  );
}
