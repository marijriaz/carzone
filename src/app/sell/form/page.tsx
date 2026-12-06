
"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";

type UploadedImage = {
  id: string;
  url: string;
  name: string;
};

export default function SellFormPage() {
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function handleImageChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files || []);
    const valid = selected.filter(
      (file) =>
        file.type.startsWith("image/") &&
        file.size <= 10 * 1024 * 1024
    );

    if (valid.length !== selected.length) {
      setError("Only images up to 10 MB each are allowed.");
    } else {
      setError("");
    }

    if (images.length + valid.length > 10) {
      setError("Maximum 10 images are allowed.");
      e.target.value = "";
      return;
    }

    setImages((current) => [...current, ...valid]);
    setPreviews((current) => [
      ...current,
      ...valid.map((file) => URL.createObjectURL(file)),
    ]);

    e.target.value = "";
  }

  function removeImage(index: number) {
    URL.revokeObjectURL(previews[index]);

    setImages((current) => current.filter((_, i) => i !== index));
    setPreviews((current) => current.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (images.length === 0) {
      setError("Please upload at least one car image.");
      return;
    }

    const form = e.currentTarget;
    setUploading(true);

    try {
      const uploadedImages: UploadedImage[] = [];

      // Upload each selected image separately to the server API.
      for (const file of images) {
        const imageFormData = new FormData();
        imageFormData.append("file", file);

        
const response = await fetch("/api/cloudinary/upload", {
  method: "POST",
  body: imageFormData,
});

const responseText = await response.text();

let data: any;

try {
  data = JSON.parse(responseText);
} catch {
  throw new Error(
    `Upload API returned an invalid response. HTTP ${response.status}: ${responseText.slice(0, 300)}`
  );
}

if (!response.ok || !data?.success || !data?.image?.url) {
  console.error("Cloudinary upload response:", {
    status: response.status,
    data,
  });

  throw new Error(
    data?.message || `Upload failed for ${file.name}. HTTP ${response.status}`
  );
}

const imageUrl = data.image.url;

uploadedImages.push({
  id: data.image.id,
  url: imageUrl,
  name: data.image.name || file.name,
});
        console.log("Uploaded image URL:", imageUrl);
      }

      // Save image information for registration page
      sessionStorage.setItem(
        "carzoneSellImages",
        JSON.stringify(uploadedImages)
      );

      // Move car details to registration page
      const formData = new FormData(form);
      const params = new URLSearchParams();

      formData.forEach((value, key) => {
        if (typeof value === "string") {
          params.append(key, value);
        }
      });

      window.location.href = `/register?${params.toString()}`;
    } catch (err) {
      console.error("Sell form error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong during upload."
      );

    } finally {
      setUploading(false);
    }
  }

  return (
    <main className="sell-premium sell-form-page">
      <section className="sell-form-area" id="sell-form">

        <div className="sell-form-intro">
          <span>LET'S GET STARTED</span>

          <h2>
            Give Your Car
            <br />
            A New Opportunity.
          </h2>

          <p>
            Tell us a little about your vehicle. Complete
            the information carefully so we can review
            your selling request.
          </p>

          <div className="sell-intro-note">
            <span>✦</span>
            <div>
              <strong>Simple Information</strong>
              <small>Enter your car details in a few easy fields.</small>
            </div>
          </div>

          <div className="sell-intro-note">
            <span>✦</span>
            <div>
              <strong>Customer Account</strong>
              <small>Continue through your CarZone account.</small>
            </div>
          </div>

          <Link href="/sell" className="sell-secondary-link">
            ← Back to Sell Your Car
          </Link>
        </div>

        <div className="sell-form-panel">

          <div className="sell-form-top">
            <div>
              <span>VEHICLE DETAILS / 01</span>
              <h3>Tell Us About Your Vehicle</h3>
            </div>
            <span className="sell-form-mark">CZ.</span>
          </div>

          <form onSubmit={handleSubmit}>
            <input type="hidden" name="intent" value="sell" />

            <div className="sell-input-grid">

              <div className="sell-input-group">
                <label htmlFor="sell-brand">Car Brand *</label>
                <select id="sell-brand" name="brand" defaultValue="" required>
                  <option value="" disabled>Select Brand</option>
                  <option>Toyota</option>
                  <option>Honda</option>
                  <option>Suzuki</option>
                  <option>Kia</option>
                  <option>Hyundai</option>
                  <option>MG</option>
                  <option>Changan</option>
                  <option>BMW</option>
                  <option>Mercedes-Benz</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="sell-input-group">
                <label htmlFor="sell-model">Car Model *</label>
                <input
                  id="sell-model"
                  name="model"
                  placeholder="e.g. Toyota Corolla"
                  required
                />
              </div>

              <div className="sell-input-group">
                <label htmlFor="sell-year">Manufacturing Year *</label>
                <input
                  id="sell-year"
                  name="year"
                  type="number"
                  min="1980"
                  max="2026"
                  placeholder="e.g. 2022"
                  required
                />
              </div>

              <div className="sell-input-group">
                <label htmlFor="sell-mileage">Mileage (KM) *</label>
                <input
                  id="sell-mileage"
                  name="mileage"
                  type="number"
                  min="0"
                  placeholder="e.g. 45000"
                  required
                />
              </div>

              <div className="sell-input-group">
                <label htmlFor="sell-condition">Vehicle Condition *</label>
                <select
                  id="sell-condition"
                  name="condition"
                  defaultValue=""
                  required
                >
                  <option value="" disabled>Select Condition</option>
                  <option>Excellent</option>
                  <option>Good</option>
                  <option>Fair</option>
                  <option>Needs Repair</option>
                </select>
              </div>

              <div className="sell-input-group">
                <label htmlFor="sell-price">Expected Price (PKR) *</label>
                <input
                  id="sell-price"
                  name="price"
                  type="number"
                  min="1"
                  placeholder="e.g. 4500000"
                  required
                />
              </div>

              <div className="sell-input-group sell-input-wide">
                <label htmlFor="sell-description">
                  Additional Information
                </label>
                <textarea
                  id="sell-description"
                  name="description"
                  rows={4}
                  placeholder="Mention registration city, features, transmission, accident history or other details..."
                />
              </div>

              <div className="sell-input-group sell-input-wide">
                <label htmlFor="car-images">Upload Car Images *</label>

                <div
                  style={{
                    border: "2px dashed #d6d6d6",
                    borderRadius: "12px",
                    padding: "24px",
                    textAlign: "center",
                    background: "#fafafa",
                  }}
                >
                  <div style={{ fontSize: "34px" }}>📷</div>

                  <strong>Upload Your Car Photos</strong>

                  <p style={{ color: "#777", margin: "8px 0 14px" }}>
                    Select up to 10 images of your vehicle
                  </p>

                  <input
                    id="car-images"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleImageChange}
                    disabled={uploading}
                  />

                  <p style={{ fontSize: "12px", color: "#888", marginTop: "8px" }}>
                    JPG, PNG or WebP | Maximum 10 MB per image
                  </p>
                </div>

                {previews.length > 0 && (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fill, minmax(110px, 1fr))",
                      gap: "12px",
                      marginTop: "16px",
                    }}
                  >
                    {previews.map((preview, index) => (
                      <div key={preview} style={{ position: "relative" }}>
                        <img
                          src={preview}
                          alt={`Car preview ${index + 1}`}
                          style={{
                            width: "100%",
                            height: "100px",
                            objectFit: "cover",
                            borderRadius: "8px",
                          }}
                        />

                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          disabled={uploading}
                          style={{
                            position: "absolute",
                            top: "5px",
                            right: "5px",
                            background: "#dc2626",
                            color: "white",
                            border: "none",
                            borderRadius: "50%",
                            width: "25px",
                            height: "25px",
                            cursor: "pointer",
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <p style={{ marginTop: "10px", fontSize: "13px" }}>
                  {images.length} image(s) selected
                </p>
              </div>
            </div>

            {error && (
              <p style={{ color: "#dc2626", marginTop: "15px" }}>
                {error}
              </p>
            )}

            <div className="sell-form-bottom">
              <p>
                * Required fields. You will continue to customer
                registration before submitting your selling request.
              </p>

              <button type="submit" disabled={uploading}>
                {uploading
                  ? "Uploading Images..."
                  : "Submit Selling Request"}
                <span> →</span>
              </button>
            </div>
          </form>

          <div className="sell-existing-account">
            Already registered?
            <Link href="/login"> Sign in to your account</Link>
          </div>

        </div>
      </section>
    </main>
  );
}
