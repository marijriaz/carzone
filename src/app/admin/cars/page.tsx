"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type ListingType = "rent" | "buy" | "both";
type CarSource = "cars" | "buy_cars";

type Car = {
  id: number | string;
  source: CarSource;
  name: string;
  brand: string;
  model: string;
  year: number;
  description?: string | null;
  rental_price?: number | string | null;
  selling_price?: number | string | null;
  listing_type: ListingType;
  availability_status: string;
  image_url?: string | null;
  specifications?: Record<string, unknown> | null;
};

type CarForm = {
  name: string;
  brand: string;
  model: string;
  year: string;
  description: string;
  image_url: string;
  rental_price: string;
  selling_price: string;
  listing_type: ListingType;
  availability_status: string;
};

const emptyForm: CarForm = {
  name: "",
  brand: "",
  model: "",
  year: "",
  description: "",
  image_url: "",
  rental_price: "",
  selling_price: "",
  listing_type: "both",
  availability_status: "available",
};

function price(value?: number | string | null) {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return "—";

  return `Rs. ${numericValue.toLocaleString("en-PK")}`;
}

export default function ManageCarsPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | ListingType>("all");

  const [showForm, setShowForm] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [form, setForm] = useState<CarForm>(emptyForm);

  const loadCars = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/cars", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load cars.");
      }

      setCars(Array.isArray(data.cars) ? data.cars : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load cars."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCars();
  }, [loadCars]);

  const filteredCars = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return cars.filter((car) => {
      const searchable = `${car.name} ${car.brand} ${car.model} ${car.year} ${car.source}`
        .toLowerCase();

      const matchesSearch = searchable.includes(searchText);

      let matchesFilter = true;

      if (filter === "rent") {
        matchesFilter =
          car.listing_type === "rent" || car.listing_type === "both";
      } else if (filter === "buy") {
        matchesFilter =
          car.listing_type === "buy" || car.listing_type === "both";
      } else if (filter === "both") {
        matchesFilter = car.listing_type === "both";
      }

      return matchesSearch && matchesFilter;
    });
  }, [cars, search, filter]);

  function openAddForm() {
    setEditingCar(null);
    setForm({ ...emptyForm });
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(car: Car) {
    setEditingCar(car);

    setForm({
      name: car.name || "",
      brand: car.brand || "",
      model: car.model || "",
      year: String(car.year || ""),
      description: car.description || "",
      image_url: car.image_url || "",
      rental_price:
        car.rental_price == null ? "" : String(car.rental_price),
      selling_price:
        car.selling_price == null ? "" : String(car.selling_price),
      // buy_cars records must remain sale-only because the API updates
      // that existing table and does not migrate records between tables.
      listing_type: car.source === "buy_cars" ? "buy" : car.listing_type,
      availability_status: car.availability_status || "available",
    });

    setError("");
    setMessage("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving) return;
    setShowForm(false);
    setEditingCar(null);
    setForm({ ...emptyForm });
  }

  function updateField<K extends keyof CarForm>(
    key: K,
    value: CarForm[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!form.name.trim() || !form.brand.trim() || !form.model.trim()) {
      setError("Please enter car name, brand and model.");
      return;
    }

    const year = Number(form.year);
    if (!Number.isInteger(year) || year < 1900 || year > 2100) {
      setError("Please enter a valid manufacturing year.");
      return;
    }

    const rentalPrice =
      form.listing_type === "buy" || form.rental_price.trim() === ""
        ? null
        : Number(form.rental_price);

    const sellingPrice =
      form.listing_type === "rent" || form.selling_price.trim() === ""
        ? null
        : Number(form.selling_price);

    if (
      (rentalPrice !== null &&
        (!Number.isFinite(rentalPrice) || rentalPrice <= 0)) ||
      (sellingPrice !== null &&
        (!Number.isFinite(sellingPrice) || sellingPrice <= 0))
    ) {
      setError("Please enter valid prices greater than zero.");
      return;
    }

    if (form.listing_type === "rent" && rentalPrice === null) {
      setError("Rental price is required.");
      return;
    }

    if (form.listing_type === "buy" && sellingPrice === null) {
      setError("Selling price is required.");
      return;
    }

    if (
      form.listing_type === "both" &&
      (rentalPrice === null || sellingPrice === null)
    ) {
      setError("Both rental and selling prices are required.");
      return;
    }

    if (editingCar?.source === "buy_cars" && form.listing_type !== "buy") {
      setError(
        "This vehicle is stored in the Sale Cars table. Its listing type must remain Sale Only."
      );
      return;
    }

    setSaving(true);

    try {
      // This is the single payload used for both POST and PUT.
      // For PUT, id + source identify the exact row and table.
      const payload = {
        id: editingCar?.id,
        source:
          editingCar?.source ??
          (form.listing_type === "buy" ? "buy_cars" : "cars"),
        name: form.name.trim(),
        brand: form.brand.trim(),
        model: form.model.trim(),
        year,
        description: form.description.trim() || null,
        image_url: form.image_url.trim() || null,
        listing_type: form.listing_type,
        rental_price: rentalPrice,
        selling_price: sellingPrice,
        availability_status: form.availability_status,
        specifications: editingCar?.specifications ?? {},
      };

      const response = await fetch("/api/admin/cars", {
        method: editingCar ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save car.");
      }

      setShowForm(false);
      setEditingCar(null);
      setForm({ ...emptyForm });

      setMessage(
        editingCar
          ? "Car updated successfully."
          : "New car added successfully."
      );

      await loadCars();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteCar(car: Car) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${car.name} (${car.source})? This cannot be undone.`
    );

    if (!confirmed) return;

    const rowKey = `${car.source}-${car.id}`;
    setDeletingKey(rowKey);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/cars?id=${encodeURIComponent(String(car.id))}&source=${encodeURIComponent(car.source)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete car.");
      }

      setMessage("Car deleted successfully.");
      await loadCars();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Delete failed."
      );
    } finally {
      setDeletingKey(null);
    }
  }

  const rentalCount = cars.filter(
    (car) => car.listing_type === "rent" || car.listing_type === "both"
  ).length;

  const saleCount = cars.filter(
    (car) => car.listing_type === "buy" || car.listing_type === "both"
  ).length;

  return (
    <div className="cars-management">
      <div className="cars-header">
        <div>
          <p className="cars-label">CARZONE ADMINISTRATION</p>
          <h1>Manage Cars</h1>
          <p className="cars-subtitle">
            Add, edit, delete and manage rental and sale vehicles.
          </p>
        </div>

        <button
          type="button"
          className="add-car-btn"
          onClick={openAddForm}
        >
          + Add New Car
        </button>
      </div>

      <div className="cars-stats">
        <div className="stat-card">
          <span>Total Cars</span>
          <strong>{cars.length}</strong>
        </div>

        <div className="stat-card">
          <span>Rental Cars</span>
          <strong>{rentalCount}</strong>
        </div>

        <div className="stat-card">
          <span>Sale Cars</span>
          <strong>{saleCount}</strong>
        </div>
      </div>

      {message && <div className="success-message">{message}</div>}
      {error && <div className="error-message" role="alert">{error}</div>}

      <div className="cars-toolbar">
        <input
          type="search"
          placeholder="Search car, brand or model..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={filter}
          onChange={(event) =>
            setFilter(event.target.value as "all" | ListingType)
          }
        >
          <option value="all">All Cars</option>
          <option value="rent">Rental Cars</option>
          <option value="buy">Sale Cars</option>
          <option value="both">Rental & Sale</option>
        </select>

        <button
          type="button"
          onClick={() => void loadCars()}
          className="refresh-btn"
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="cars-table-wrapper">
        {loading ? (
          <div className="empty-state">Loading cars...</div>
        ) : filteredCars.length === 0 ? (
          <div className="empty-state">
            <h2>No Cars Found</h2>
            <p>Change your search/filter or add a new car.</p>
          </div>
        ) : (
          <table className="cars-table">
            <thead>
              <tr>
                <th>Car Details</th>
                <th>Source</th>
                <th>Listing</th>
                <th>Rental Price / Day</th>
                <th>Selling Price</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCars.map((car) => {
                const rowKey = `${car.source}-${car.id}`;

                return (
                  <tr key={rowKey}>
                    <td>
                      <strong>{car.name}</strong>
                      <small>
                        {car.brand} {car.model} · {car.year}
                      </small>
                    </td>

                    <td>
                      <span className="source-badge">
                        {car.source === "buy_cars" ? "Sale table" : "Cars table"}
                      </span>
                    </td>

                    <td>
                      <span className="listing-badge">
                        {car.listing_type.toUpperCase()}
                      </span>
                    </td>

                    <td>{price(car.rental_price)}</td>
                    <td>{price(car.selling_price)}</td>

                    <td>
                      <span className="status-badge">
                        {car.availability_status || "unknown"}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="edit-btn"
                          onClick={() => openEditForm(car)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => void deleteCar(car)}
                          disabled={deletingKey === rowKey}
                        >
                          {deletingKey === rowKey ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {showForm && (
        <div
          className="cars-modal-overlay"
          onClick={closeForm}
        >
          <div
            className="cars-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>{editingCar ? "Edit Car" : "Add New Car"}</h2>
                {editingCar && (
                  <p className="modal-subtitle">
                    Editing record from {editingCar.source}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <label>
                  Car Name *
                  <input
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    required
                  />
                </label>

                <label>
                  Brand *
                  <input
                    value={form.brand}
                    onChange={(event) => updateField("brand", event.target.value)}
                    required
                  />
                </label>

                <label>
                  Model *
                  <input
                    value={form.model}
                    onChange={(event) => updateField("model", event.target.value)}
                    required
                  />
                </label>

                <label>
                  Year *
                  <input
                    type="number"
                    min="1900"
                    max="2100"
                    value={form.year}
                    onChange={(event) => updateField("year", event.target.value)}
                    required
                  />
                </label>

                <label>
                  Listing Type *
                  <select
                    value={form.listing_type}
                    onChange={(event) =>
                      updateField(
                        "listing_type",
                        event.target.value as ListingType
                      )
                    }
                    disabled={editingCar?.source === "buy_cars"}
                  >
                    {editingCar?.source === "buy_cars" ? (
                      <option value="buy">Sale Only</option>
                    ) : (
                      <>
                        <option value="both">Rental & Sale</option>
                        <option value="rent">Rental Only</option>
                        <option value="buy">Sale Only</option>
                      </>
                    )}
                  </select>
                  {editingCar?.source === "buy_cars" && (
                    <small className="field-help">
                      This record is stored in the Sale Cars table, so its listing type is fixed as Sale Only.
                    </small>
                  )}
                </label>

                <label>
                  Availability
                  <select
                    value={form.availability_status}
                    onChange={(event) =>
                      updateField("availability_status", event.target.value)
                    }
                  >
                    <option value="available">Available</option>
                    <option value="unavailable">Unavailable</option>
                    <option value="sold">Sold</option>
                    <option value="rented">Rented</option>
                  </select>
                </label>

                {form.listing_type !== "buy" && (
                  <label>
                    Rental Price Per Day (PKR) *
                    <input
                      type="number"
                      min="1"
                      value={form.rental_price}
                      onChange={(event) =>
                        updateField("rental_price", event.target.value)
                      }
                      required
                    />
                  </label>
                )}

                {form.listing_type !== "rent" && (
                  <label>
                    Selling Price (PKR) *
                    <input
                      type="number"
                      min="1"
                      value={form.selling_price}
                      onChange={(event) =>
                        updateField("selling_price", event.target.value)
                      }
                      required
                    />
                  </label>
                )}

                <label className="full-width">
                  Car Image URL
                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(event) =>
                      updateField("image_url", event.target.value)
                    }
                    placeholder="https://example.com/car-image.jpg or /cars/car.jpg"
                  />
                </label>

                {form.image_url.trim() && (
                  <div className="image-preview full-width">
                    <span>Image preview</span>
                    <img
                      src={form.image_url}
                      alt="Car preview"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                      onLoad={(event) => {
                        event.currentTarget.style.display = "block";
                      }}
                    />
                  </div>
                )}

                <label className="full-width">
                  Description
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(event) =>
                      updateField("description", event.target.value)
                    }
                  />
                </label>
              </div>

              {error && <div className="error-message form-error" role="alert">{error}</div>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="add-car-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCar
                      ? "Update Car"
                      : "Save Car"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .cars-management {
          color: #253044;
          width: 100%;
        }

        .cars-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 28px;
        }

        .cars-label {
          color: #f47716;
          font-weight: 800;
          letter-spacing: 3px;
          font-size: 12px;
        }

        .cars-header h1 {
          font-size: 34px;
          margin: 10px 0;
        }

        .cars-subtitle {
          color: #7b8492;
          margin: 0;
        }

        .add-car-btn {
          background: #f47716;
          color: white;
          border: 0;
          padding: 13px 22px;
          border-radius: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .cars-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-bottom: 25px;
        }

        .stat-card {
          background: white;
          border: 1px solid #e8eaf0;
          padding: 23px;
          border-radius: 13px;
        }

        .stat-card span {
          display: block;
          color: #7c8491;
          margin-bottom: 12px;
        }

        .stat-card strong {
          font-size: 30px;
          color: #f47716;
        }

        .cars-toolbar {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .cars-toolbar input {
          flex: 1;
          min-width: 220px;
        }

        .cars-toolbar input,
        .cars-toolbar select,
        .form-grid input,
        .form-grid select,
        .form-grid textarea {
          width: 100%;
          padding: 12px;
          border: 1px solid #dfe3eb;
          border-radius: 8px;
          background: white;
          box-sizing: border-box;
          color: #253044;
        }

        .refresh-btn,
        .cancel-btn {
          border: 1px solid #dfe3eb;
          background: white;
          padding: 11px 18px;
          border-radius: 8px;
          cursor: pointer;
        }

        .cars-table-wrapper {
          background: white;
          border: 1px solid #e8eaf0;
          border-radius: 13px;
          overflow-x: auto;
        }

        .cars-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 850px;
        }

        .cars-table th,
        .cars-table td {
          text-align: left;
          padding: 17px 15px;
          border-bottom: 1px solid #edf0f4;
        }

        .cars-table th {
          background: #faf7f4;
          color: #697386;
          font-size: 12px;
          text-transform: uppercase;
        }

        .cars-table td {
          font-size: 14px;
        }

        .cars-table td small {
          display: block;
          margin-top: 6px;
          color: #8992a0;
        }

        .listing-badge,
        .status-badge,
        .source-badge {
          display: inline-block;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          background: #fff1e6;
          color: #e66c10;
        }

        .source-badge {
          background: #f1f3f6;
          color: #596273;
        }

        .modal-subtitle {
          margin: 5px 0 0;
          color: #7b8492;
          font-size: 12px;
        }

        .field-help {
          color: #7b8492;
          font-size: 11px;
          line-height: 1.4;
          font-weight: 400;
        }

        .image-preview {
          display: flex;
          flex-direction: column;
          gap: 8px;
          color: #697386;
          font-size: 12px;
        }

        .image-preview img {
          display: block;
          width: 220px;
          max-width: 100%;
          max-height: 140px;
          object-fit: contain;
          border: 1px solid #e8eaf0;
          border-radius: 8px;
          background: #f7f8fa;
        }

        .form-error {
          margin-top: 18px;
        }

        .action-buttons {
          display: flex;
          gap: 7px;
        }

        .edit-btn,
        .delete-btn {
          padding: 8px 12px;
          border: 0;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
        }

        .edit-btn {
          background: #fff0e3;
          color: #e66c10;
        }

        .delete-btn {
          background: #fee9e9;
          color: #c62828;
        }

        .empty-state {
          text-align: center;
          padding: 65px 20px;
          color: #7c8491;
        }

        .success-message,
        .error-message {
          padding: 13px 16px;
          border-radius: 8px;
          margin-bottom: 17px;
        }

        .success-message {
          background: #e8f7ed;
          color: #20733c;
        }

        .error-message {
          background: #fff0f0;
          color: #c62828;
        }

        .cars-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(20, 27, 40, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          z-index: 1000;
          overflow-y: auto;
        }

        .cars-modal {
          background: white;
          width: 100%;
          max-width: 720px;
          border-radius: 15px;
          padding: 25px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-header,
        .modal-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 22px;
        }

        .modal-header button {
          font-size: 25px;
          border: 0;
          background: transparent;
          cursor: pointer;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 17px;
        }

        .form-grid label {
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 13px;
          font-weight: 600;
        }

        .full-width {
          grid-column: 1 / -1;
        }

        .modal-actions {
          justify-content: flex-end;
          margin-top: 25px;
          margin-bottom: 0;
        }

        @media (max-width: 700px) {
          .cars-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .cars-stats {
            grid-template-columns: 1fr;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

    </div>
  );
}
