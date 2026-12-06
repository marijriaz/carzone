
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function MyBookingsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "customer") {
    redirect("/admin/dashboard");
  }

  


const result = await db.query(
  `SELECT
     rb.id,
     rb.user_id,
     rb.car_id,
     rb.start_date,
     rb.return_date,
     rb.rental_days,
     rb.daily_price,
     rb.total_amount,
     rb.status,
     rb.created_at,
     COALESCE(c.name, 'Vehicle no longer listed') AS car_name,
     c.brand,
     c.model
   FROM public.rental_bookings rb
   LEFT JOIN public.cars c
     ON c.id = rb.car_id
   WHERE rb.user_id = $1
   ORDER BY rb.created_at DESC`,
  [session.user.id]
);

const bookings = result.rows;


  const currency = new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  });

  return (
    <main className="container">

      <section className="page-hero">
        <p className="section-label">CUSTOMER ACCOUNT</p>

        <h1>My Rental Bookings</h1>

        <p>
          Welcome {session.user.name}.
          View and track your car rental bookings here.
        </p>

        <Link href="/customer/dashboard" className="btn btn-outline">
          Back to Dashboard
        </Link>
      </section>

      <section className="page-content">

        <h2>Booking History</h2>

        {bookings.length === 0 ? (
          <div className="service-card">
            <h3>No Rental Bookings Yet</h3>

            <p>
              You have not submitted any rental bookings.
              Explore our available vehicles to get started.
            </p>

            <Link href="/rent" className="btn btn-primary">
              Rent a Car
            </Link>
          </div>
        ) : (
          <div className="service-grid">

            {bookings.map((booking) => (
              <article className="service-card" key={booking.id}>

                <h3>
                  {booking.brand} {booking.model}
                </h3>

                <p>
                  Car: {booking.car_name}
                </p>

                <p>
                  Pickup:{" "}
                  {new Date(booking.start_date).toLocaleDateString("en-GB")}
                </p>

                <p>
                  Return:{" "}
                  {new Date(booking.return_date).toLocaleDateString("en-GB")}
                </p>

                <p>
                  Rental Days: {booking.rental_days}
                </p>

                <p>
                  Daily Price: {currency.format(Number(booking.daily_price))}
                </p>

                <p>
                  Total: {currency.format(Number(booking.total_amount))}
                </p>

                <p>
                  Status: <strong>{booking.status}</strong>
                </p>

              </article>
            ))}

          </div>
        )}

      </section>

    </main>
  );
}
