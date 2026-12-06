"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";


type Car = {
  id: string | number;
  source?: "cars" | "buy_cars" | string;
  name: string;
  brand: string;
  model: string;
  year: number;
  description?: string | null;
  rental_price: number | string | null;
  selling_price: number | string | null;
  listing_type?: string | null;
  availability_status?: string | null;
  image_url?: string | null;
  image?: string | null;
  photo_url?: string | null;
  imageUrl?: string | null;
};

type FilterType = "all" | "rent" | "buy";
type CustomerFormPath = "/customer/rent" | "/customer/purchase-request";

// Fallback photos are used only when a car has no working database image_url.
// No extra API route or "car-image" folder is required.
const CAR_IMAGE_FALLBACKS: Array<{ match: string[]; urls: string[] }> = [
  {
    match: ["bmw 3 series", "bmw 3-series", "3 series"],
    urls: [
      "https://www.autodetective.com/uploads/photos/bmw/3%20series/2018/1665595.jpg",
      "https://commons.wikimedia.org/wiki/Special:FilePath/2018_BMW_3-Series_Sedan_(SIAM_2018).jpg?width=1200",
    ],
  },
  {
    match: ["changan alsvin", "alsvin"],
    urls: [
      "https://www.changan.com.pk/upload/alsvin-new-ext-slider-bk080925025656-drive.png",
      "https://images.olx.com.pk/thumbnails/649638184-800x600.jpeg",
    ],
  },
  {
    match: ["changan oshan x7", "oshan x7", "oshan"],
    urls: [
      "https://www.changan.com.pk/upload/oshan-new-Ext-Section-Banner060824010211-drive.jpg",
      "https://cache1.pakwheels.com/ad_pictures/1419/changan-oshan-x7-futuresense-2023-141920890.webp",
    ],
  },
  {
    match: ["dfsk glory 580", "glory 580"],
    urls: [
      "https://www.gari.pk/images/new/cars/2022-04/1808_1_97622.jpg",
      "https://fotos.quecochemecompro.com/dfsk-glory-580/glory-580-frente-imponente.jpg?size=1200x800",
    ],
  },
  {
    match: ["haval h6", "h6"],
    urls: [
      "https://www.gari.pk/images/news/2025-04/4344_1_17214.jpg",
      "https://cache2.pakwheels.com/ad_pictures/1014/haval-h6-1-5t-2022-101472558.webp",
    ],
  },
];

function getCarImageCandidates(car: Car): string[] {
  const databaseImages = [
    car.image_url,
    car.image,
    car.photo_url,
    car.imageUrl,
  ].filter((url): url is string => Boolean(url && url.trim()));

  const carName = `${car.brand || ""} ${car.model || ""} ${car.name || ""}`
    .toLowerCase()
    .replace(/[-_]/g, " ");

  const fallback = CAR_IMAGE_FALLBACKS.find((item) =>
    item.match.some((name) => carName.includes(name))
  );

  return Array.from(new Set([...databaseImages, ...(fallback?.urls || [])]));
}

export default function BrowseCarsPage() {
  const router = useRouter();

  const [cars, setCars] = useState<Car[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openingCar, setOpeningCar] = useState<string | null>(null);

  // Load rental and sale cars from the combined API.
  useEffect(() => {
    let cancelled = false;

    async function loadCars() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/cars", {
          method: "GET",
          cache: "no-store",
        });

        // Read as text first so an HTML error page does not cause
        // the confusing "Unexpected token '<'" JSON error.
        const raw = await response.text();

        let data: { cars?: Car[]; error?: string };

        try {
          data = JSON.parse(raw);
        } catch {
          throw new Error(
            `The cars API did not return JSON (HTTP ${response.status}). Check app/api/cars/route.ts.`
          );
        }

        if (!response.ok) {
          throw new Error(
            data.error || `Unable to load cars (HTTP ${response.status}).`
          );
        }

        const rows = Array.isArray(data.cars) ? data.cars : [];

        if (!cancelled) {
          // Support common image column names returned by the API.
          const normalizedCars = rows.map((car) => ({
            ...car,
            id: String(car.id),
            image_url:
              car.image_url ||
              car.image ||
              car.photo_url ||
              car.imageUrl ||
              null,
            listing_type: String(car.listing_type || "").trim().toLowerCase(),
            availability_status: String(
              car.availability_status || "available"
            ).trim().toLowerCase(),
          }));

          setCars(normalizedCars);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load cars. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCars();

    return () => {
      cancelled = true;
    };
  }, []);

  function hasValidPrice(value: number | string | null | undefined) {
    if (value === null || value === undefined || value === "") {
      return false;
    }

    const amount = Number(value);
    return Number.isFinite(amount) && amount > 0;
  }

  function hasRentalPrice(car: Car) {
    const type = String(car.listing_type || "").toLowerCase();

    const correctType =
      type === "rent" ||
      type === "rental" ||
      type === "both" ||
      (!type && hasValidPrice(car.rental_price));

    return correctType && hasValidPrice(car.rental_price);
  }

  function hasSalePrice(car: Car) {
    const type = String(car.listing_type || "").toLowerCase();

    const correctType =
      type === "buy" ||
      type === "sale" ||
      type === "both" ||
      type === "for sale" ||
      (!type && hasValidPrice(car.selling_price));

    return correctType && hasValidPrice(car.selling_price);
  }

  const rentalCars = cars.filter(hasRentalPrice);
  const saleCars = cars.filter(hasSalePrice);

  const searchText = search.trim().toLowerCase();

  const filteredCars = cars.filter((car) => {
    const matchesSearch =
      `${car.name || ""} ${car.brand || ""} ${car.model || ""} ${car.year || ""}`
        .toLowerCase()
        .includes(searchText);

    const matchesFilter =
      filter === "all" ||
      (filter === "rent" && hasRentalPrice(car)) ||
      (filter === "buy" && hasSalePrice(car));

    return matchesSearch && matchesFilter;
  });

  function formatPrice(value: number | string | null) {
    return `Rs ${new Intl.NumberFormat("en-PK", {
      maximumFractionDigits: 0,
    }).format(Number(value || 0))}`;
  }

  // Open the existing Customer Login page for rental and purchase actions.
  // Preserve the selected car and intended form in the next parameter.
  function openCustomerForm(
    car: Car,
    formPath: CustomerFormPath
  ) {
    const query = new URLSearchParams({
      carId: String(car.id),
      source: String(car.source || "cars"),
    }).toString();

    const destination = `${formPath}?${query}`;
    const loginQuery = new URLSearchParams({
      next: destination,
    }).toString();

    setOpeningCar(`${car.source || "cars"}-${car.id}`);
    router.push(`/login?${loginQuery}`);
  }

  const statCardStyle: React.CSSProperties = {
    background: "#fff",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 3px 15px rgba(0,0,0,0.04)",
  };

  const filterButtonStyle = (active: boolean): React.CSSProperties => ({
    padding: "12px 24px",
    borderRadius: "8px",
    border: "1px solid #f47716",
    background: active ? "#f47716" : "#fff",
    color: active ? "#fff" : "#f47716",
    fontWeight: 700,
    cursor: "pointer",
  });

  const actionButtonStyle = (
    background: string,
    disabled: boolean
  ): React.CSSProperties => ({
    display: "block",
    width: "100%",
    textAlign: "center",
    background: disabled ? "#aaa" : background,
    color: "#fff",
    padding: "13px",
    borderRadius: "8px",
    border: "none",
    fontWeight: 700,
    marginTop: "12px",
    cursor: disabled ? "not-allowed" : "pointer",
    fontSize: "14px",
  });

  return (
    <main
      style={{
        background: "#f7f8fa",
        minHeight: "100vh",
        padding: "50px 25px 80px",
      }}
    >
      <div
        style={{
          maxWidth: "1250px",
          margin: "auto",
        }}
      >
        {/* PAGE HEADING */}
        <div style={{ marginBottom: "35px" }}>
          <p
            style={{
              color: "#f47716",
              fontWeight: 800,
              letterSpacing: "3px",
              fontSize: "13px",
            }}
          >
            CARZONE COLLECTION
          </p>

          <h1
            style={{
              fontSize: "38px",
              color: "#242424",
              margin: "10px 0",
            }}
          >
            Browse Our Cars
          </h1>

          <p style={{ color: "#777", lineHeight: 1.7 }}>
            Explore our collection of rental and sale vehicles.
            Find your perfect car at the best available price.
          </p>
        </div>

        {/* CAR STATISTICS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "18px",
            marginBottom: "30px",
          }}
        >
          {[
            { title: "Total Cars", count: cars.length },
            { title: "Rental Cars", count: rentalCars.length },
            { title: "Sale Cars", count: saleCars.length },
          ].map((item) => (
            <div key={item.title} style={statCardStyle}>
              <p style={{ color: "#777", margin: 0 }}>{item.title}</p>
              <h2
                style={{
                  color: "#f47716",
                  fontSize: "30px",
                  margin: "10px 0 0",
                }}
              >
                {item.count}
              </h2>
            </div>
          ))}
        </div>

        {/* SEARCH */}
        <input
          type="search"
          placeholder="Search by car, brand or model..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: "100%",
            padding: "16px",
            border: "1px solid #ddd",
            borderRadius: "9px",
            marginBottom: "20px",
            fontSize: "15px",
            boxSizing: "border-box",
            background: "#fff",
          }}
        />

        {/* FILTER BUTTONS */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "28px",
          }}
        >
          <button
            type="button"
            onClick={() => setFilter("all")}
            style={filterButtonStyle(filter === "all")}
          >
            All Cars ({cars.length})
          </button>

          <button
            type="button"
            onClick={() => setFilter("rent")}
            style={filterButtonStyle(filter === "rent")}
          >
            Rental Cars ({rentalCars.length})
          </button>

          <button
            type="button"
            onClick={() => setFilter("buy")}
            style={filterButtonStyle(filter === "buy")}
          >
            Sale Cars ({saleCars.length})
          </button>
        </div>

        {/* LOADING */}
        {loading && (
          <div style={{ textAlign: "center", padding: "50px", color: "#777" }}>
            Loading available cars...
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            style={{
              padding: "18px",
              background: "#fff0f0",
              color: "#c62828",
              borderRadius: "9px",
              marginBottom: "20px",
            }}
          >
            {error}
          </div>
        )}

        {/* CAR LIST */}
        {!loading && !error && (
          <>
            <p style={{ color: "#777", marginBottom: "22px" }}>
              Showing {filteredCars.length} Cars
            </p>

            {filteredCars.length === 0 ? (
              <div
                style={{
                  background: "#fff",
                  padding: "60px 20px",
                  textAlign: "center",
                  borderRadius: "12px",
                }}
              >
                <h2>No Cars Found</h2>
                <p style={{ color: "#777" }}>
                  Try another search or category.
                </p>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                  gap: "25px",
                }}
              >
                {filteredCars.map((car) => {
                  const carKey = `${car.source || "cars"}-${car.id}`;
                  const isOpening = openingCar === carKey;
                  const canRent = hasRentalPrice(car);
                  const canBuy = hasSalePrice(car);
                  const imageCandidates = getCarImageCandidates(car);

                  return (
                    <div
                      key={carKey}
                      style={{
                        background: "#fff",
                        borderRadius: "14px",
                        overflow: "hidden",
                        boxShadow: "0 4px 18px rgba(0,0,0,0.06)",
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      {/* CAR IMAGE */}
                      <div
                        style={{
                          height: "210px",
                          background: "#eee",
                          overflow: "hidden",
                          position: "relative",
                        }}
                      >
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            display: "grid",
                            placeItems: "center",
                            color: "#888",
                            fontSize: "14px",
                          }}
                        >
                          Car image not available
                        </div>

                        {imageCandidates.length > 0 && (
                          <img
                            src={imageCandidates[0]}
                            alt={`${car.brand} ${car.model}`}
                            loading="lazy"
                            data-image-index="0"
                            onError={(e) => {
                              const image = e.currentTarget;
                              const currentIndex = Number(
                                image.dataset.imageIndex || "0"
                              );
                              const nextIndex = currentIndex + 1;

                              if (nextIndex < imageCandidates.length) {
                                image.dataset.imageIndex = String(nextIndex);
                                image.src = imageCandidates[nextIndex];
                              } else {
                                image.style.display = "none";
                              }
                            }}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              position: "relative",
                              zIndex: 1,
                            }}
                          />
                        )}
                      </div>

                      {/* CAR DETAILS */}
                      <div
                        style={{
                          padding: "22px",
                          display: "flex",
                          flexDirection: "column",
                          flex: 1,
                        }}
                      >
                        <h2
                          style={{
                            fontSize: "21px",
                            margin: "0 0 10px",
                            color: "#292929",
                          }}
                        >
                          {car.brand} {car.model}
                        </h2>

                        <p style={{ color: "#777", margin: "5px 0" }}>
                          {car.name}
                        </p>

                        <p style={{ color: "#777", margin: "5px 0 15px" }}>
                          Manufacturing Year: {car.year}
                        </p>

                        {/* RENTAL PRICE AND BUTTON */}
                        {canRent && (
                          <div
                            style={{
                              padding: "13px",
                              background: "#fff6ed",
                              borderRadius: "8px",
                              marginBottom: "12px",
                            }}
                          >
                            <p
                              style={{
                                color: "#777",
                                margin: "0 0 5px",
                                fontSize: "13px",
                              }}
                            >
                              Rental Price
                            </p>

                            <h3
                              style={{
                                color: "#f47716",
                                fontSize: "21px",
                                margin: 0,
                              }}
                            >
                              {formatPrice(car.rental_price)} / day
                            </h3>

                            <p
                              style={{
                                color: "#16803d",
                                fontSize: "12px",
                                marginBottom: 0,
                                fontWeight: 700,
                              }}
                            >
                              Available for Rent
                            </p>
                          </div>
                        )}

                        {canRent && (
                          <button
                            type="button"
                            disabled={isOpening}
                            onClick={() =>
                              openCustomerForm(car, "/customer/rent")
                            }
                            style={actionButtonStyle("#f47716", isOpening)}
                          >
                            {isOpening ? "Please wait..." : "Book Rental Car →"}
                          </button>
                        )}

                        {/* SALE PRICE AND BUTTON */}
                        {canBuy && (
                          <div
                            style={{
                              padding: "13px",
                              background: "#fff6ed",
                              borderRadius: "8px",
                              marginTop: canRent ? "14px" : 0,
                              marginBottom: "12px",
                            }}
                          >
                            <p
                              style={{
                                color: "#777",
                                margin: "0 0 5px",
                                fontSize: "13px",
                              }}
                            >
                              Selling Price
                            </p>

                            <h3
                              style={{
                                color: "#f47716",
                                fontSize: "21px",
                                margin: 0,
                              }}
                            >
                              {formatPrice(car.selling_price)}
                            </h3>

                            <p
                              style={{
                                color: "#16803d",
                                fontSize: "12px",
                                marginBottom: 0,
                                fontWeight: 700,
                              }}
                            >
                              Available for Sale
                            </p>
                          </div>
                        )}

                        {canBuy && (
                          <button
                            type="button"
                            disabled={isOpening}
                            onClick={() =>
                              openCustomerForm(
                                car,
                                "/customer/purchase-request"
                              )
                            }
                            style={actionButtonStyle("#292929", isOpening)}
                          >
                            {isOpening ? "Please wait..." : "Purchase Request →"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
