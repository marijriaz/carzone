"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";

type ListingType = "rent" | "buy" | "both";
type CarSource = "cars" | "buy_cars";
type FilterType = "all" | ListingType;

type Car = {
  id: string | number;
  source: CarSource;
  name: string;
  brand: string;
  model: string;
  year: string | number;
  description?: string | null;
  specifications?: Record<string, unknown> | null;
  rental_price?: string | number | null;
  selling_price?: string | number | null;
  listing_type?: ListingType | "unknown";
  availability_status?: string | null;
  image_url?: string | null;
};

type CarForm = {
  name: string;
  brand: string;
  model: string;
  year: string;
  description: string;
  specifications: string;
  rental_price: string;
  selling_price: string;
  listing_type: ListingType;
  availability_status: string;
  image_url: string;
};

const emptyForm: CarForm = {
  name: "",
  brand: "",
  model: "",
  year: "",
  description: "",
  specifications: "{}",
  rental_price: "",
  selling_price: "",
  listing_type: "both",
  availability_status: "available",
  image_url: "",
};

function getListingType(car: Car): ListingType {
  if (
    car.listing_type === "rent" ||
    car.listing_type === "buy" ||
    car.listing_type === "both"
  ) {
    return car.listing_type;
  }

  if (car.source === "buy_cars") return "buy";
  if (car.rental_price != null && car.selling_price != null) return "both";
  if (car.rental_price != null) return "rent";
  return "buy";
}

function money(value?: string | number | null) {
  if (value === null || value === undefined || value === "") return "—";
  const amount = Number(value);
  return Number.isFinite(amount) ? `Rs. ${amount.toLocaleString("en-PK")}` : "—";
}

function apiError(data: unknown, fallback: string) {
  if (
    data &&
    typeof data === "object" &&
    "error" in data &&
    typeof data.error === "string"
  ) {
    return data.error;
  }
  return fallback;
}

export default function AdminCarsPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [form, setForm] = useState<CarForm>({ ...emptyForm });

  const loadCars = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/cars", {
        method: "GET",
        cache: "no-store",
      });

      const data: unknown = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          apiError(
            data,
            response.status === 403
              ? "Admin access required. Please sign in with an admin account."
              : "Unable to load cars."
          )
        );
      }

      if (
        !data ||
        typeof data !== "object" ||
        !("cars" in data) ||
        !Array.isArray(data.cars)
      ) {
        throw new Error("The cars API returned an unexpected response.");
      }

      setCars(data.cars as Car[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load cars.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCars();
  }, [loadCars]);

  const filteredCars = useMemo(() => {
    const term = search.trim().toLowerCase();

    return cars.filter((car) => {
      const matchesSearch = [
        car.name,
        car.brand,
        car.model,
        car.year,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term);

      const type = getListingType(car);
      const matchesFilter =
        filter === "all" ||
        type === filter ||
        (filter === "rent" && type === "both") ||
        (filter === "buy" && type === "both");

      return matchesSearch && matchesFilter;
    });
  }, [cars, search, filter]);

  const rentalCount = cars.filter((car) => {
    const type = getListingType(car);
    return type === "rent" || type === "both";
  }).length;

  const saleCount = cars.filter((car) => {
    const type = getListingType(car);
    return type === "buy" || type === "both";
  }).length;

  function setField<K extends keyof CarForm>(key: K, value: CarForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function openAddForm() {
    setEditingCar(null);
    setForm({ ...emptyForm });
    setError("");
    setSuccess("");
    setFormOpen(true);
  }

  function openEditForm(car: Car) {
    setEditingCar(car);

    let specs = "{}";
    try {
      specs = JSON.stringify(car.specifications ?? {}, null, 2);
    } catch {
      specs = "{}";
    }

    setForm({
      name: car.name ?? "",
      brand: car.brand ?? "",
      model: car.model ?? "",
      year: String(car.year ?? ""),
      description: car.description ?? "",
      specifications: specs,
      rental_price:
        car.rental_price == null ? "" : String(car.rental_price),
      selling_price:
        car.selling_price == null ? "" : String(car.selling_price),
      listing_type: getListingType(car),
      availability_status: car.availability_status || "available",
      image_url: car.image_url ?? "",
    });

    setError("");
    setSuccess("");
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;
    setFormOpen(false);
    setEditingCar(null);
    setForm({ ...emptyForm });
  }

  async function saveCar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const year = Number(form.year);
    if (
      !form.name.trim() ||
      !form.brand.trim() ||
      !form.model.trim() ||
      !Number.isInteger(year) ||
      year < 1900 ||
      year > 2100
    ) {
      setError("Please enter a valid car name, brand, model and year.");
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

    if (
      editingCar?.source === "buy_cars" &&
      form.listing_type !== "buy"
    ) {
      setError("This record belongs to the Sale Cars table and must remain Sale Only.");
      return;
    }

    let specifications: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(form.specifications || "{}");
      if (
        parsed === null ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
      ) {
        throw new Error("Specifications must be a JSON object.");
      }
      specifications = parsed as Record<string, unknown>;
    } catch {
      setError('Specifications must be valid JSON, for example: {"color":"White"}.');
      return;
    }

    const payload = {
      ...(editingCar
        ? { id: editingCar.id, source: editingCar.source }
        : {}),
      name: form.name.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      year,
      description: form.description.trim() || null,
      specifications,
      rental_price: rentalPrice,
      selling_price: sellingPrice,
      listing_type: form.listing_type,
      availability_status: form.availability_status,
      image_url: form.image_url.trim() || null,
    };

    setSaving(true);

    try {
      const response = await fetch("/api/admin/cars", {
        method: editingCar ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: unknown = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(apiError(data, "Unable to save car details."));
      }

      setFormOpen(false);
      setEditingCar(null);
      setForm({ ...emptyForm });
      setSuccess(editingCar ? "Car details updated successfully." : "Car added successfully.");
      await loadCars();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save car.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteCar(car: Car) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${car.name}"? This cannot be undone.`
    );
    if (!confirmed) return;

    const key = `${car.source}-${car.id}`;
    setDeleting(key);
    setError("");
    setSuccess("");

    try {
      const params = new URLSearchParams({
        id: String(car.id),
        source: car.source,
      });

      const response = await fetch(`/api/admin/cars?${params.toString()}`, {
        method: "DELETE",
      });

      const data: unknown = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(apiError(data, "Unable to delete car."));
      }

      setSuccess("Car deleted successfully.");
      await loadCars();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete car.");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <main className="cars-page">
      <Link href="/admin/dashboard" className="back-link">
        ← Back to Dashboard
      </Link>

      <header className="page-header">
        <div>
          <p className="eyebrow">CARZONE ADMINISTRATION</p>
          <h1>Manage Cars</h1>
          <p className="subtitle">
            Add new vehicles and edit existing car information.
          </p>
        </div>
        <button type="button" className="primary-btn" onClick={openAddForm}>
          + Add New Car
        </button>
      </header>

      <section className="stats">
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
      </section>

      {success && <div className="notice success">{success}</div>}
      {error && !formOpen && <div className="notice error">{error}</div>}

      <section className="list-panel">
        <div className="toolbar">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search car name, brand, model or year..."
            aria-label="Search cars"
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as FilterType)}
            aria-label="Filter cars"
          >
            <option value="all">All Cars</option>
            <option value="rent">Rental Cars</option>
            <option value="buy">Sale Cars</option>
            <option value="both">Rental & Sale</option>
          </select>

          <button
            type="button"
            className="secondary-btn"
            onClick={() => void loadCars()}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <div className="empty">Loading cars from database...</div>
        ) : filteredCars.length === 0 ? (
          <div className="empty">
            <h2>No Cars Found</h2>
            <p>There are no matching cars. Try another filter or add a car.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Car</th>
                  <th>Listing</th>
                  <th>Rental Price</th>
                  <th>Selling Price</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCars.map((car) => {
                  const key = `${car.source}-${car.id}`;
                  return (
                    <tr key={key}>
                      <td>
                        <div className="car-cell">
                          {car.image_url ? (
                            <img src={car.image_url} alt={car.name} />
                          ) : (
                            <div className="no-image">Car</div>
                          )}
                          <div>
                            <strong>{car.name}</strong>
                            <small>
                              {car.brand} {car.model} · {car.year}
                            </small>
                            <small className="source">{car.source}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="pill">
                          {getListingType(car) === "both"
                            ? "RENT & SALE"
                            : getListingType(car).toUpperCase()}
                        </span>
                      </td>
                      <td>{money(car.rental_price)}</td>
                      <td>{money(car.selling_price)}</td>
                      <td>{car.availability_status || "—"}</td>
                      <td>
                        <div className="actions">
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
                            disabled={deleting === key}
                            onClick={() => void deleteCar(car)}
                          >
                            {deleting === key ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {formOpen && (
        <div className="modal-backdrop">
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
            <div className="modal-heading">
              <div>
                <h2 id="form-title">{editingCar ? "Edit Car Information" : "Add New Car"}</h2>
                {editingCar && (
                  <p>Record: {editingCar.source} · ID: {editingCar.id}</p>
                )}
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={saveCar}>
              <div className="form-grid">
                <label>
                  Car Name *
                  <input
                    value={form.name}
                    onChange={(event) => setField("name", event.target.value)}
                    required
                  />
                </label>

                <label>
                  Brand *
                  <input
                    value={form.brand}
                    onChange={(event) => setField("brand", event.target.value)}
                    required
                  />
                </label>

                <label>
                  Model *
                  <input
                    value={form.model}
                    onChange={(event) => setField("model", event.target.value)}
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
                    onChange={(event) => setField("year", event.target.value)}
                    required
                  />
                </label>

                <label>
                  Listing Type *
                  <select
                    value={form.listing_type}
                    onChange={(event) =>
                      setField("listing_type", event.target.value as ListingType)
                    }
                    disabled={editingCar?.source === "buy_cars"}
                  >
                    {editingCar?.source === "buy_cars" ? (
                      <option value="buy">Sale Only</option>
                    ) : (
                      <>
                        <option value="rent">Rental Only</option>
                        <option value="buy">Sale Only</option>
                        <option value="both">Rental & Sale</option>
                      </>
                    )}
                  </select>
                  {editingCar?.source === "buy_cars" && (
                    <small>This record is stored in the Sale Cars table.</small>
                  )}
                </label>

                <label>
                  Availability Status
                  <input
                    value={form.availability_status}
                    onChange={(event) =>
                      setField("availability_status", event.target.value)
                    }
                    placeholder="available"
                  />
                </label>

                {form.listing_type !== "buy" && (
                  <label>
                    Rental Price (PKR) *
                    <input
                      type="number"
                      min="0.01"
                      step="any"
                      value={form.rental_price}
                      onChange={(event) =>
                        setField("rental_price", event.target.value)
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
                      min="0.01"
                      step="any"
                      value={form.selling_price}
                      onChange={(event) =>
                        setField("selling_price", event.target.value)
                      }
                      required
                    />
                  </label>
                )}

                <label className="full">
                  Image URL
                  <input
                    value={form.image_url}
                    onChange={(event) => setField("image_url", event.target.value)}
                    placeholder="https://... or /images/car.jpg"
                  />
                </label>

                {form.image_url.trim() && (
                  <div className="preview full">
                    <span>Image Preview</span>
                    <img
                      src={form.image_url}
                      alt="Car preview"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                )}

                <label className="full">
                  Description
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(event) => setField("description", event.target.value)}
                  />
                </label>

                <label className="full">
                  Specifications (JSON)
                  <textarea
                    rows={5}
                    value={form.specifications}
                    onChange={(event) =>
                      setField("specifications", event.target.value)
                    }
                    placeholder='{"color":"White","transmission":"Automatic"}'
                  />
                </label>
              </div>

              {error && <div className="notice error form-error">{error}</div>}

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-btn" disabled={saving}>
                  {saving ? "Saving..." : editingCar ? "Update Car" : "Save Car"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <style jsx>{`
        .cars-page {
          max-width: 1250px;
          margin: 0 auto;
          padding: 32px 24px 48px;
          color: #263244;
        }
        .back-link {
          display: inline-block;
          margin-bottom: 22px;
          color: #f47716;
          text-decoration: none;
          font-weight: 700;
        }
        .page-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
        }
        .eyebrow {
          margin: 0 0 7px;
          color: #f47716;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.6px;
        }
        h1 {
          margin: 0;
          font-size: 32px;
        }
        .subtitle {
          margin: 8px 0 0;
          color: #7b8492;
        }
        button {
          cursor: pointer;
          font: inherit;
          font-weight: 700;
          border-radius: 8px;
        }
        button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .primary-btn {
          border: 0;
          padding: 12px 18px;
          color: #fff;
          background: #f47716;
        }
        .primary-btn:hover {
          background: #df650b;
        }
        .stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 20px;
        }
        .stat-card {
          padding: 18px 20px;
          border: 1px solid #e8eaf0;
          border-radius: 11px;
          background: #fff;
        }
        .stat-card span {
          display: block;
          margin-bottom: 8px;
          color: #7b8492;
          font-size: 13px;
        }
        .stat-card strong {
          color: #f47716;
          font-size: 27px;
        }
        .notice {
          padding: 12px 15px;
          margin-bottom: 15px;
          border-radius: 8px;
          font-size: 13px;
        }
        .success {
          color: #20733c;
          background: #e8f7ed;
        }
        .error {
          color: #b42318;
          background: #fff0f0;
        }
        .list-panel {
          overflow: hidden;
          border: 1px solid #e8eaf0;
          border-radius: 12px;
          background: #fff;
        }
        .toolbar {
          display: flex;
          gap: 10px;
          padding: 15px;
          border-bottom: 1px solid #edf0f4;
        }
        .toolbar input {
          flex: 1;
          min-width: 180px;
        }
        input, select, textarea {
          box-sizing: border-box;
          width: 100%;
          padding: 11px 12px;
          border: 1px solid #dfe3eb;
          border-radius: 8px;
          color: #263244;
          background: #fff;
          font: inherit;
        }
        input:focus, select:focus, textarea:focus {
          outline: 2px solid rgba(244, 119, 22, .18);
          border-color: #f47716;
        }
        .secondary-btn {
          padding: 10px 15px;
          border: 1px solid #dfe3eb;
          color: #344054;
          background: #fff;
        }
        .table-scroll {
          overflow-x: auto;
        }
        table {
          width: 100%;
          min-width: 850px;
          border-collapse: collapse;
        }
        th, td {
          padding: 14px 13px;
          border-bottom: 1px solid #edf0f4;
          text-align: left;
          vertical-align: middle;
          font-size: 13px;
        }
        th {
          color: #697386;
          background: #faf7f4;
          font-size: 11px;
          text-transform: uppercase;
          white-space: nowrap;
        }
        .car-cell {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 200px;
        }
        .car-cell img, .no-image {
          width: 58px;
          height: 45px;
          flex: 0 0 58px;
          border: 1px solid #e8eaf0;
          border-radius: 7px;
          object-fit: cover;
          background: #f7f8fa;
        }
        .no-image {
          display: grid;
          place-items: center;
          color: #8992a0;
          font-size: 11px;
        }
        .car-cell strong, .car-cell small {
          display: block;
        }
        .car-cell small {
          margin-top: 4px;
          color: #8992a0;
        }
        .car-cell .source {
          font-size: 10px;
        }
        .pill {
          display: inline-block;
          padding: 6px 9px;
          border-radius: 20px;
          color: #e66c10;
          background: #fff1e6;
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
        }
        .actions {
          display: flex;
          gap: 6px;
        }
        .edit-btn, .delete-btn {
          padding: 8px 10px;
          border: 0;
          font-size: 11px;
        }
        .edit-btn {
          color: #e66c10;
          background: #fff0e3;
        }
        .delete-btn {
          color: #c62828;
          background: #fee9e9;
        }
        .empty {
          padding: 48px 15px;
          color: #7b8492;
          text-align: center;
        }
        .empty h2 {
          margin: 0 0 8px;
          color: #344054;
        }
        .modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow-y: auto;
          padding: 18px;
          background: rgba(20, 27, 40, .58);
        }
        .modal {
          width: 100%;
          max-width: 760px;
          max-height: calc(100vh - 36px);
          overflow-y: auto;
          padding: 23px;
          border-radius: 14px;
          background: #fff;
          box-shadow: 0 20px 60px rgba(0, 0, 0, .22);
        }
        .modal-heading {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 20px;
        }
        .modal-heading h2 {
          margin: 0;
          font-size: 22px;
        }
        .modal-heading p {
          margin: 6px 0 0;
          color: #7b8492;
          font-size: 12px;
        }
        .close-btn {
          width: 34px;
          height: 34px;
          border: 0;
          color: #344054;
          background: #f2f4f7;
          font-size: 23px;
        }
        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }
        .form-grid label {
          display: flex;
          flex-direction: column;
          gap: 7px;
          color: #344054;
          font-size: 12px;
          font-weight: 700;
        }
        .form-grid small {
          color: #7b8492;
          font-size: 11px;
          font-weight: 400;
        }
        textarea {
          resize: vertical;
        }
        .full {
          grid-column: 1 / -1;
        }
        .preview {
          display: flex;
          flex-direction: column;
          gap: 8px;
          color: #697386;
          font-size: 11px;
        }
        .preview img {
          width: 220px;
          max-width: 100%;
          max-height: 130px;
          object-fit: contain;
          border: 1px solid #e8eaf0;
          border-radius: 8px;
        }
        .form-error {
          margin-top: 15px;
        }
        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
          margin-top: 22px;
        }
        @media (max-width: 700px) {
          .cars-page {
            padding: 22px 14px 35px;
          }
          .page-header {
            align-items: flex-start;
            flex-direction: column;
          }
          .stats {
            gap: 8px;
          }
          .stat-card {
            padding: 13px 10px;
          }
          .stat-card span {
            font-size: 11px;
          }
          .stat-card strong {
            font-size: 22px;
          }
          .toolbar {
            flex-direction: column;
          }
          .form-grid {
            grid-template-columns: 1fr;
          }
          .full {
            grid-column: auto;
          }
          .modal {
            padding: 17px;
          }
        }
      `}</style>
    </main>
  );
}
