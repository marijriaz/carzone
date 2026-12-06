
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import LogoutButton from "./LogoutButton";

export const dynamic = "force-dynamic";

export default async function CustomerDashboard() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "column",
      gap: "15px",
      background: "#f5f7fa",
      padding: "20px",
      textAlign: "center"
    }}>
      <h2 style={{ color: "#252d3a" }}>
        Please Login to Continue
      </h2>

      <p style={{ color: "#697586" }}>
        Your customer session is not active.
      </p>

      <Link
        href="/login"
        style={{
          background: "#f47716",
          color: "#fff",
          padding: "13px 25px",
          borderRadius: "8px",
          textDecoration: "none",
          fontWeight: "bold"
        }}
      >
        Customer Login
      </Link>
    </main>
  );
}

if (session.user.role !== "customer") {
  redirect("/admin/dashboard");
}
  const cards = [
    {
      number: "01",
      icon: "🚘",
      label: "RENTAL SERVICES",
      title: "Rent a Car",
      description:
        "Explore our rental collection, choose your preferred vehicle and manage your booking dates with ease.",
      href: "/customer/rent",
      button: "Explore Rental Cars",
      bg: "#fff5eb",
      accent: "#f47716",
    },
    {
      number: "02",
      icon: "🚗",
      label: "CAR PURCHASE",
      title: "Buy a Car",
      description:
        "Discover available vehicles, compare specifications and prices, and submit your purchase request.",
      href: "/customer/purchase-request",
      button: "Find Your Car",
      bg: "#eef4ff",
      accent: "#3975c6",
    },
    {
      number: "03",
      icon: "💰",
      label: "SELL YOUR VEHICLE",
      title: "Sell a Car",
      description:
        "Give your vehicle a new opportunity. Submit its details, condition and expected price.",
      href: "/sell/form",
      button: "Submit Your Car",
      bg: "#eff9f2",
      accent: "#26965b",
    },
    {
      number: "04",
      icon: "📋",
      label: "ORDER MANAGEMENT",
      title: "My Orders",
      description:
        "Keep track of your purchases and rental bookings, including order details and current status.",
      href: "/customer/orders",
      button: "View My Orders",
      bg: "#fff1f1",
      accent: "#d45b5b",
    },
    {
      number: "05",
      icon: "🚙",
      label: "SELLING ACTIVITY",
      title: "My Selling Requests",
      description:
        "Review your submitted vehicles and follow the progress and approval status of your requests.",
      href: "/customer/selling-requests",
      button: "Track My Requests",
      bg: "#f4f0ff",
      accent: "#8060c7",
    },
  ];

  return (
    <main className="customer-dashboard">
      <style>{`
        .customer-dashboard {
          min-height: 100vh;
          background: #f5f7fa;
          padding: 45px 24px 75px;
          color: #252d3a;
        }

        .dashboard-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .welcome-banner {
          position: relative;
          overflow: hidden;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 43px 45px;
          min-height: 225px;
          border-radius: 22px;
          background: linear-gradient(120deg, #e85d04 0%, #f47716 55%, #ff9f43 100%);
          box-shadow: 0 15px 35px rgba(22, 38, 56, .13);
          margin-bottom: 42px;
        }

        .welcome-banner::before {
          content: "";
          position: absolute;
          width: 280px;
          height: 280px;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 50%;
          right: 12%;
          top: -165px;
          box-shadow: 0 0 0 35px rgba(255,255,255,.025),
                      0 0 0 70px rgba(255,255,255,.02);
        }

        .welcome-content {
          position: relative;
          z-index: 1;
        }

        .welcome-label {
          color: #ff9a4b;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 3px;
          margin: 0 0 15px;
        }

        .welcome-title {
          color: #fff;
          font-size: clamp(29px, 4vw, 42px);
          font-weight: 850;
          line-height: 1.2;
          margin: 0 0 13px;
        }

        .welcome-title span {
          color: #ff9a4b;
        }

        .welcome-description {
          color: #c4ced9;
          font-size: 14px;
          line-height: 1.8;
          margin: 0;
          max-width: 570px;
        }

        .welcome-icon {
          position: relative;
          z-index: 1;
          width: 110px;
          height: 110px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 25px;
          background: rgba(255,255,255,.09);
          border: 1px solid rgba(255,255,255,.14);
          font-size: 55px;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 15px;
          margin-bottom: 23px;
        }

        .section-heading p {
          color: #f47716;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 3px;
          margin: 0 0 7px;
        }

        .section-heading h2 {
          font-size: 27px;
          font-weight: 850;
          color: #202b3a;
          margin: 0;
        }

        .section-heading span {
          color: #929ba7;
          font-size: 13px;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 23px;
        }

        .dashboard-link {
          text-decoration: none;
          color: inherit;
          display: block;
          min-width: 0;
        }

        .dashboard-card {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          min-height: 330px;
          padding: 27px;
          border: 1px solid rgba(30, 45, 65, .06);
          border-radius: 19px;
          box-shadow: 0 6px 20px rgba(25, 40, 60, .045);
          transition: transform .25s ease, box-shadow .25s ease;
        }

        .dashboard-card::after {
          content: "";
          position: absolute;
          width: 125px;
          height: 125px;
          border-radius: 50%;
          background: rgba(255,255,255,.35);
          right: -65px;
          top: 105px;
          pointer-events: none;
        }

        .dashboard-link:hover .dashboard-card {
          transform: translateY(-7px);
          box-shadow: 0 17px 35px rgba(25, 40, 60, .12);
        }

        .card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 25px;
        }

        .card-icon {
          width: 65px;
          height: 65px;
          display: flex;
          justify-content: center;
          align-items: center;
          background: rgba(255,255,255,.82);
          border-radius: 17px;
          font-size: 35px;
          box-shadow: 0 4px 12px rgba(20,30,45,.04);
        }

        .card-number {
          font-size: 12px;
          font-weight: 850;
          color: #929ba7;
          letter-spacing: 1px;
        }

        .card-label {
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 1.8px;
          margin: 0 0 9px;
        }

        .card-title {
          font-size: 24px;
          font-weight: 850;
          color: #202b3a;
          margin: 0 0 11px;
        }

        .card-description {
          color: #697586;
          font-size: 13px;
          line-height: 1.85;
          margin: 0 0 25px;
        }

        .card-button {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-top: auto;
          padding: 14px 15px;
          border-radius: 9px;
          background: #fff;
          color: #273344;
          font-size: 12px;
          font-weight: 850;
          transition: background .2s ease, color .2s ease;
        }

        .card-arrow {
          color: #f47716;
          font-size: 18px;
          transition: transform .2s ease;
        }

        .dashboard-link:hover .card-button {
          background: #172638;
          color: #fff;
        }

        .dashboard-link:hover .card-arrow {
          color: #ff9a4b;
          transform: translateX(4px);
        }

        .dashboard-footer {
          margin-top: 42px;
          padding: 20px 3px;
          border-top: 1px solid #e5e9ef;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          color: #929ba7;
          font-size: 11px;
          letter-spacing: 1px;
        }

        @media (max-width: 950px) {
          .dashboard-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .customer-dashboard {
            padding: 25px 15px 50px;
          }

          .welcome-banner {
            padding: 30px 23px;
            min-height: auto;
            border-radius: 17px;
          }

          .welcome-icon {
            display: none;
          }

          .welcome-title {
            font-size: 29px;
          }

          .section-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .section-heading h2 {
            font-size: 24px;
          }

          .dashboard-grid {
            grid-template-columns: 1fr;
            gap: 17px;
          }

          .dashboard-card {
            min-height: 300px;
            padding: 24px;
          }

          .dashboard-footer {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>

      <div className="dashboard-container">
        {/* WELCOME BANNER */}
        <section className="welcome-banner">
          <div className="welcome-content">
            <p className="welcome-label">CARZONE / CUSTOMER PORTAL</p>

            <h1 className="welcome-title">
              Welcome, {session.user.name}
              <br />
              <span>Your Journey Starts Here.</span>
            </h1>

            <p className="welcome-description">
              Manage your car rentals, purchases and selling requests
              from one convenient dashboard.
            </p>
          </div>

          <div className="welcome-icon">🚘</div>
        </section>

        {/* SECTION HEADING */}
        <div className="section-heading">
          <div>
            <p>YOUR ACCOUNT</p>
            <h2>What Would You Like To Do?</h2>
          </div>

          <LogoutButton />
        </div>

        {/* DASHBOARD CARDS */}
        <section className="dashboard-grid">
          {cards.map((card) => (
            <Link
              href={card.href}
              key={card.number}
              className="dashboard-link"
            >
              <div
                className="dashboard-card"
                style={{ background: card.bg }}
              >
                <div className="card-top">
                  <div className="card-icon">{card.icon}</div>
                  <span className="card-number">
                    {card.number} / 05
                  </span>
                </div>

                <p
                  className="card-label"
                  style={{ color: card.accent }}
                >
                  {card.label}
                </p>

                <h2 className="card-title">{card.title}</h2>

                <p className="card-description">
                  {card.description}
                </p>

                <div className="card-button">
                  {card.button}
                  <span className="card-arrow">→</span>
                </div>
              </div>
            </Link>
          ))}
        </section>

        {/* FOOTER */}
        <footer className="dashboard-footer">
          <span>CARZONE — YOUR AUTOMOTIVE PARTNER</span>
          <span>Customer Dashboard</span>
        </footer>
      </div>
    </main>
  );
}
