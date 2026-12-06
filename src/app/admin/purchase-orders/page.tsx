
import { db } from "@/lib/db";
import { requireAdminPortal } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

async function updatePurchaseStatus(formData: FormData) {
  "use server";

  await requireAdminPortal();

  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");

  if (!/^\d+$/.test(id) ||
      !["approved", "rejected"].includes(status)) {
    throw new Error("Invalid order update.");
  }

  await db.query(
    `UPDATE public.buy_orders
     SET status = $1, updated_at = NOW()
     WHERE id = $2 AND status = 'pending'`,
    [status, id]
  );

  revalidatePath("/admin/purchase-orders");
  revalidatePath("/admin/dashboard");
}

export default async function PurchaseOrdersPage() {
  await requireAdminPortal();

  const result = await db.query(`
    SELECT
      po.id,
      po.selling_price,
      po.status,
      po.created_at,
      po.user_id,
      u.name AS customer_name,
      u.email AS customer_email,
      c.name AS car_name,
      c.brand,
      c.model,
      c.year
    FROM public.buy_orders po
    LEFT JOIN public.buy_cars c
      ON c.id = po.buy_car_id
    LEFT JOIN public."user" u
      ON u.id = po.user_id
    ORDER BY po.created_at DESC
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
        <h1>Purchase Orders</h1>
        <p>Manage all customer vehicle purchase requests.</p>
      </section>

      <section className="page-content">
        {result.rows.length === 0 ? (
          <p>No purchase orders received yet.</p>
        ) : (
          <div className="service-grid">
            {result.rows.map((order) => (
              <article className="service-card" key={order.id}>
                <h2>Order #{order.id}</h2>

                <p>
                  Customer: {order.customer_name || "Unknown"}
                </p>
                <p>Email: {order.customer_email || "Not available"}</p>
                <p>
                  Car: {order.brand} {order.model}
                </p>
                <p>Year: {order.year}</p>
                <p>
                  Price: {currency.format(Number(order.selling_price))}
                </p>
                <p>
                  Date: {new Date(order.created_at).toLocaleDateString("en-GB")}
                </p>
                <p>
                  Status: <strong>{order.status}</strong>
                </p>

                {order.status === "pending" && (
                  <form action={updatePurchaseStatus}
                    style={{ display: "flex", gap: "10px" }}>
                    <input type="hidden" name="id" value={order.id} />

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
