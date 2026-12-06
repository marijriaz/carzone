
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function CustomerOrdersPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/login");

  if (session.user.role !== "customer") {
    redirect("/admin/dashboard");
  }

  // Fetch car purchase orders
  const purchaseResult = await db.query(
    `SELECT
       bo.id,
       bo.selling_price,
       bo.status,
       bo.created_at,
       bc.name AS car_name,
       bc.brand,
       bc.model,
       bc.year
     FROM buy_orders bo
     LEFT JOIN buy_cars bc ON bc.id = bo.buy_car_id
     WHERE bo.user_id = $1
     ORDER BY bo.created_at DESC`,
    [session.user.id]
  );

  // Fetch rental bookings
  const rentalResult = await db.query(
    `SELECT
       rb.id,
       rb.start_date,
       rb.return_date,
       rb.rental_days,
       rb.daily_price,
       rb.total_amount,
       rb.status,
       rb.created_at,
       c.name AS car_name,
       c.brand,
       c.model,
       c.year
     FROM rental_bookings rb
     LEFT JOIN cars c ON c.id = rb.car_id
     WHERE rb.user_id = $1
     ORDER BY rb.created_at DESC`,
    [session.user.id]
  );

  const purchases = purchaseResult.rows;
  const rentals = rentalResult.rows;

  const totalOrders = purchases.length + rentals.length;

  const currency = new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  });

  const formatDate = (value: string | Date) => {
    if (!value) return "N/A";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? String(value)
      : date.toLocaleDateString("en-GB");
  };

  const getStatusStyle = (status: string) => {
    const normalized = String(status || "").toLowerCase();

    if (normalized === "approved" || normalized === "confirmed") {
      return {
        background: "#e7f8ed",
        color: "#21834a",
      };
    }

    if (normalized === "rejected" || normalized === "cancelled") {
      return {
        background: "#ffeded",
        color: "#c43c3c",
      };
    }

    if (normalized === "completed") {
      return {
        background: "#eaf1ff",
        color: "#3566b5",
      };
    }

    return {
      background: "#fff3df",
      color: "#bd781b",
    };
  };

  return (
    <main className="orders-page">
      <style>{`
        .orders-page {
          min-height: 100vh;
          background: #f5f7fa;
          padding: 45px 24px 75px;
          color: #263244;
        }

        .orders-container {
          max-width: 1150px;
          margin: 0 auto;
        }

        .orders-hero {
          background: linear-gradient(120deg, #e85d04, #f47716, #ff9f43);
          color: white;
          padding: 38px 40px;
          border-radius: 20px;
          margin-bottom: 35px;
          box-shadow: 0 12px 28px rgba(244,119,22,.17);
        }

        .orders-hero-label {
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 3px;
          margin: 0 0 12px;
          color: #fff1e4;
        }

        .orders-hero h1 {
          font-size: 35px;
          font-weight: 850;
          margin: 0 0 10px;
        }

        .orders-hero p {
          font-size: 14px;
          line-height: 1.8;
          margin: 0 0 20px;
          color: #fff5ed;
        }

        .orders-back {
          display: inline-block;
          padding: 11px 17px;
          border-radius: 8px;
          background: white;
          color: #e85d04;
          text-decoration: none;
          font-size: 13px;
          font-weight: 800;
        }

        .orders-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
          margin-bottom: 38px;
        }

        .summary-card {
          background: white;
          border: 1px solid #edf0f4;
          border-radius: 14px;
          padding: 22px;
          box-shadow: 0 5px 18px rgba(20,35,55,.035);
        }

        .summary-card span {
          display: block;
          font-size: 12px;
          color: #7d8795;
          margin-bottom: 9px;
        }

        .summary-card strong {
          font-size: 27px;
          color: #263244;
        }

        .orders-section {
          margin-bottom: 38px;
        }

        .orders-section h2 {
          font-size: 23px;
          font-weight: 850;
          margin: 0 0 18px;
          color: #263244;
        }

        .orders-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .order-card {
          background: white;
          padding: 25px;
          border-radius: 16px;
          border: 1px solid #edf0f4;
          box-shadow: 0 5px 18px rgba(20,35,55,.045);
        }

        .order-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .order-type {
          color: #f47716;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 1.5px;
        }

        .order-status {
          padding: 7px 12px;
          border-radius: 30px;
          font-size: 11px;
          font-weight: 800;
          text-transform: capitalize;
        }

        .order-card h3 {
          font-size: 21px;
          font-weight: 850;
          margin: 0 0 17px;
          color: #263244;
        }

        .order-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .detail-item span {
          display: block;
          font-size: 11px;
          color: #8993a0;
          margin-bottom: 5px;
        }

        .detail-item strong {
          font-size: 13px;
          color: #394658;
          overflow-wrap: anywhere;
        }

        .order-price {
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid #edf0f4;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .order-price span {
          color: #7d8795;
          font-size: 12px;
        }

        .order-price strong {
          color: #f47716;
          font-size: 19px;
        }

        .empty-orders {
          background: white;
          border: 1px solid #edf0f4;
          border-radius: 16px;
          padding: 35px 25px;
          text-align: center;
          color: #737f8e;
        }

        .empty-orders .empty-icon {
          font-size: 40px;
          margin-bottom: 12px;
        }

        .empty-orders h3 {
          color: #263244;
          margin: 0 0 9px;
          font-size: 19px;
        }

        .empty-orders p {
          font-size: 13px;
          line-height: 1.8;
          margin: 0 0 17px;
        }

        .empty-link {
          display: inline-block;
          background: #f47716;
          color: white;
          padding: 12px 18px;
          border-radius: 8px;
          text-decoration: none;
          font-size: 13px;
          font-weight: 800;
        }

        @media(max-width: 700px) {
          .orders-page {
            padding: 25px 15px 50px;
          }

          .orders-hero {
            padding: 28px 23px;
          }

          .orders-hero h1 {
            font-size: 29px;
          }

          .orders-summary {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .orders-grid {
            grid-template-columns: 1fr;
          }

          .order-card {
            padding: 20px;
          }
        }

        @media(max-width: 380px) {
          .order-details {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="orders-container">

        {/* HEADER */}
        <section className="orders-hero">
          <p className="orders-hero-label">CUSTOMER ACCOUNT</p>

          <h1>My Orders</h1>

          <p>
            View your car purchases and rental bookings
            and keep track of their current status.
          </p>

          <Link href="/customer/dashboard" className="orders-back">
            ← Back to Dashboard
          </Link>
        </section>

        {/* SUMMARY */}
        <section className="orders-summary">
          <div className="summary-card">
            <span>Total Orders</span>
            <strong>{totalOrders}</strong>
          </div>

          <div className="summary-card">
            <span>Car Purchases</span>
            <strong>{purchases.length}</strong>
          </div>

          <div className="summary-card">
            <span>Rental Bookings</span>
            <strong>{rentals.length}</strong>
          </div>
        </section>

        {/* PURCHASE ORDERS */}
        <section className="orders-section">
          <h2>🚗 Car Purchase Orders</h2>

          {purchases.length === 0 ? (
            <div className="empty-orders">
              <div className="empty-icon">🚘</div>
              <h3>No Purchase Orders Yet</h3>
              <p>
                Your submitted car purchase requests will
                appear here.
              </p>
              <Link href="/buy" className="empty-link">
                Explore Cars for Sale
              </Link>
            </div>
          ) : (
            <div className="orders-grid">
              {purchases.map((order) => (
                <article className="order-card" key={`buy-${order.id}`}>
                  <div className="order-top">
                    <span className="order-type">
                      PURCHASE ORDER #{order.id}
                    </span>

                    <span
                      className="order-status"
                      style={getStatusStyle(order.status)}
                    >
                      {order.status || "Pending"}
                    </span>
                  </div>

                  <h3>
                    {order.brand || ""} {order.model || order.car_name || ""}
                  </h3>

                  <div className="order-details">
                    <div className="detail-item">
                      <span>Car Name</span>
                      <strong>{order.car_name || "N/A"}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Model Year</span>
                      <strong>{order.year || "N/A"}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Order Date</span>
                      <strong>{formatDate(order.created_at)}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Order Type</span>
                      <strong>Car Purchase</strong>
                    </div>
                  </div>

                  <div className="order-price">
                    <span>Purchase Price</span>
                    <strong>
                      {currency.format(Number(order.selling_price || 0))}
                    </strong>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* RENTAL ORDERS */}
        <section className="orders-section">
          <h2>🔑 Rental Bookings</h2>

          {rentals.length === 0 ? (
            <div className="empty-orders">
              <div className="empty-icon">🚙</div>
              <h3>No Rental Bookings Yet</h3>
              <p>
                Your submitted rental bookings will
                appear here.
              </p>
              <Link href="/customer/rent" className="empty-link">
                Explore Rental Cars
              </Link>
            </div>
          ) : (
            <div className="orders-grid">
              {rentals.map((order) => (
                <article className="order-card" key={`rent-${order.id}`}>
                  <div className="order-top">
                    <span className="order-type">
                      RENTAL BOOKING #{order.id}
                    </span>

                    <span
                      className="order-status"
                      style={getStatusStyle(order.status)}
                    >
                      {order.status || "Pending"}
                    </span>
                  </div>

                  <h3>
                    {order.brand || ""} {order.model || order.car_name || ""}
                  </h3>

                  <div className="order-details">
                    <div className="detail-item">
                      <span>Car Name</span>
                      <strong>{order.car_name || "N/A"}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Model Year</span>
                      <strong>{order.year || "N/A"}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Pickup Date</span>
                      <strong>{formatDate(order.start_date)}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Return Date</span>
                      <strong>{formatDate(order.return_date)}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Rental Days</span>
                      <strong>{order.rental_days ?? "N/A"}</strong>
                    </div>

                    <div className="detail-item">
                      <span>Booking Date</span>
                      <strong>{formatDate(order.created_at)}</strong>
                    </div>
                  </div>

                  <div className="order-price">
                    <span>Total Rental Amount</span>
                    <strong>
                      {currency.format(Number(order.total_amount || 0))}
                    </strong>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
