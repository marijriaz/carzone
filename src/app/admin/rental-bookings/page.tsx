
import { db } from "@/lib/db";
import { requireAdminPortal } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

async function updateRentalStatus(formData: FormData) {
  "use server";

  await requireAdminPortal();

  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");

  if (!/^\d+$/.test(id) ||
      !["approved", "rejected"].includes(status)) {
    throw new Error("Invalid booking update.");
  }

  await db.query(
    `UPDATE public.rental_bookings
     SET status = $1, updated_at = NOW()
     WHERE id = $2 AND status = 'pending'`,
    [status, id]
  );

  revalidatePath("/admin/rental-bookings");
  revalidatePath("/admin/dashboard");
}

export default async function RentalBookingsPage() {
  await requireAdminPortal();

  const result = await db.query(`
    SELECT
      rb.id,
      rb.start_date,
      rb.return_date,
      rb.pickup_time,
      rb.return_time,
      rb.rental_days,
      rb.daily_price,
      rb.total_amount,
      rb.status,
      rb.created_at,
      u.name AS customer_name,
      u.email AS customer_email,
      c.name AS car_name,
      c.brand,
      c.model
    FROM public.rental_bookings rb
    LEFT JOIN public.cars c
      ON c.id = rb.car_id
    LEFT JOIN public."user" u
      ON u.id = rb.user_id
    ORDER BY rb.created_at DESC
  `);

  const currency = new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  });

  return (
    <main className="container">
      <section className="page-hero">
        <p className="section-label">CARZONE ADMINISTRATION</p>
        <h1>Rental Bookings</h1>
        <p>Manage all customer rental requests.</p>
      </section>

      <section className="page-content">
        {result.rows.length === 0 ? (
          <p>No rental bookings received yet.</p>
        ) : (
          <div className="service-grid">
            {result.rows.map((booking) => (
              <article className="service-card" key={booking.id}>
                <h2>Booking #{booking.id}</h2>

                <p>
                  Customer: {booking.customer_name || "Unknown"}
                </p>
                <p>Email: {booking.customer_email || "Not available"}</p>
                <p>
                  Car: {booking.brand} {booking.model}
                </p>
                <p>
                  Pickup: {new Date(booking.start_date).toLocaleDateString("en-GB")}
                  {" "}at {booking.pickup_time}
                </p>
                <p>
                  Return: {new Date(booking.return_date).toLocaleDateString("en-GB")}
                  {" "}at {booking.return_time}
                </p>
                <p>Rental Days: {booking.rental_days}</p>
                <p>
                  Daily Price: {currency.format(Number(booking.daily_price))}
                </p>
                <p>
                  Total: {currency.format(Number(booking.total_amount))}
                </p>
                <p>
                  Status: <strong>{booking.status}</strong>
                </p>

                {booking.status === "pending" && (
                  <form action={updateRentalStatus}
                    style={{ display: "flex", gap: "10px" }}>
                    <input type="hidden" name="id" value={booking.id} />

                    <button
                      className="btn btn-primary"
                      name="status"
                      value="approved"
                    >
                      Approve
                    </button>

                    <button
                      className="btn btn-outline"
                      name="status"
                      value="rejected"
                    >
                      Reject
                    </button>
                  </form>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
