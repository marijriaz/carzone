
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function MySellingRequestsPage() {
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
       id,
       brand,
       model,
       year,
       car_condition,
       mileage,
       expected_price,
       description,
       status,
       created_at
     FROM car_selling_requests
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [session.user.id]
  );

  const requests = result.rows;

  const currency = new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  });

  return (
    <main className="container">

      <section className="page-hero">
        <p className="section-label">
          CUSTOMER ACCOUNT
        </p>

        <h1>My Selling Requests</h1>

        <p>
          Track the vehicles you have submitted
          to CarZone for selling.
        </p>

        <Link
          href="/customer/dashboard"
          className="btn btn-outline"
        >
          Back to Dashboard
        </Link>
      </section>

      <section className="page-content">

        <h2>Your Submitted Vehicles</h2>

        {requests.length === 0 ? (
          <div className="service-card">

            <h3>No Selling Requests Yet</h3>

            <p>
              You have not submitted any vehicles
              for selling.
            </p>

            <Link href="/sell" className="btn btn-primary">
              Submit Your Car
            </Link>

          </div>
        ) : (
          <div className="service-grid">

            {requests.map((request) => (
              <article
                className="service-card"
                key={request.id}
              >

                <h3>
                  {request.brand} {request.model}
                </h3>

                <p>Manufacturing Year: {request.year}</p>

                <p>
                  Condition: {request.car_condition}
                </p>

                <p>
                  Mileage: {request.mileage ?? "Not provided"} KM
                </p>

                <p>
                  Expected Price:{" "}
                  {currency.format(Number(request.expected_price))}
                </p>

                <p>
                  Description: {request.description || "Not provided"}
                </p>

                <p>
                  Submitted:{" "}
                  {new Date(request.created_at).toLocaleDateString("en-GB")}
                </p>

                <p>
                  Approval Status:{" "}
                  <strong>{request.status.replaceAll("_", " ")}</strong>
                </p>

              </article>
            ))}

          </div>
        )}

      </section>

    </main>
  );
}
