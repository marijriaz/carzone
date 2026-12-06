import Link from "next/link";

const dashboardSections = [
  {
    title: "Purchase Orders",
    description: "Review and update customer vehicle purchase requests.",
    href: "/admin/purchase-orders",
    icon: "▤",
  },
  {
    title: "Rental Bookings",
    description: "Manage vehicle rental bookings and their status.",
    href: "/admin/rental-bookings",
    icon: "▣",
  },
  {
    title: "Manage Cars",
    description: "View, add, edit and manage vehicle information.",
    href: "/admin/cars",
    icon: "🚘",
  },
  {
    title: "Manager Accounts",
    description: "Manage manager accounts and their access roles.",
    href: "/admin/managers",
    icon: "♙",
  },
];

export default function AdminDashboardPage() {
  return (
    <div
      style={{
        width: "100%",
        maxWidth: 1400,
        margin: "0 auto",
        padding: "30px 34px 42px",
        boxSizing: "border-box",
        color: "#3f342b",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 20,
          marginBottom: 25,
          paddingBottom: 20,
          borderBottom: "1px solid #f0e2d5",
        }}
      >
        <div>
          <p
            style={{
              margin: "0 0 8px",
              color: "#c8793b",
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 2,
            }}
          >
            CARZONE ADMINISTRATION
          </p>
          <h1
            style={{
              margin: 0,
              color: "#3f342b",
              fontSize: 32,
              lineHeight: 1.2,
            }}
          >
            Dashboard
          </h1>
          <p style={{ margin: "9px 0 0", color: "#88796c", fontSize: 14 }}>
            Manage your CarZone website from one place.
          </p>
        </div>

        <div
          style={{
            padding: "12px 16px",
            border: "1px solid #f0dfce",
            borderRadius: 10,
            background: "#fff",
            color: "#6f5947",
            fontSize: 12,
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              display: "inline-block",
              width: 8,
              height: 8,
              marginRight: 8,
              borderRadius: "50%",
              background: "#36a66a",
            }}
          />
          Admin Portal
        </div>
      </div>

      <section
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
          padding: "25px 28px",
          marginBottom: 30,
          border: "1px solid #f0d9c2",
          borderRadius: 13,
          background: "linear-gradient(110deg, #fff0e1 0%, #fff8f1 100%)",
        }}
      >
        <div>
          <p
            style={{
              margin: "0 0 8px",
              color: "#bd7843",
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: 1.7,
            }}
          >
            WELCOME BACK
          </p>
          <h2 style={{ margin: 0, color: "#513b2b", fontSize: 23 }}>
            Welcome to CarZone
          </h2>
          <p
            style={{
              margin: "8px 0 0",
              color: "#8b7664",
              fontSize: 13,
              lineHeight: 1.6,
            }}
          >
            Select a management section below to continue.
          </p>
        </div>
        <div
          aria-hidden="true"
          style={{
            color: "#e8c7a8",
            fontSize: 36,
            fontWeight: 900,
            letterSpacing: 2,
            whiteSpace: "nowrap",
          }}
        >
          CARZONE
        </div>
      </section>

      <div style={{ marginBottom: 17 }}>
        <h2 style={{ margin: 0, color: "#49382b", fontSize: 19 }}>
          Management Sections
        </h2>
        <p style={{ margin: "6px 0 0", color: "#938171", fontSize: 12 }}>
          Choose a section to manage your website.
        </p>
      </div>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: 16,
        }}
      >
        {dashboardSections.map((item) => (
          <Link
            href={item.href}
            key={item.href}
            style={{
              display: "flex",
              minHeight: 165,
              flexDirection: "column",
              alignItems: "flex-start",
              padding: 21,
              border: "1px solid #eee2d7",
              borderRadius: 12,
              background: "#fff",
              color: "inherit",
              textDecoration: "none",
              boxSizing: "border-box",
            }}
          >
            <span
              aria-hidden="true"
              style={{
                display: "grid",
                width: 42,
                height: 42,
                placeItems: "center",
                marginBottom: 14,
                borderRadius: 10,
                background: "#fff0e1",
                color: "#b66a30",
                fontSize: 21,
              }}
            >
              {item.icon}
            </span>
            <strong style={{ color: "#513b2b", fontSize: 16 }}>
              {item.title}
            </strong>
            <span
              style={{
                marginTop: 7,
                color: "#938171",
                fontSize: 12,
                lineHeight: 1.55,
              }}
            >
              {item.description}
            </span>
            <span
              style={{
                display: "flex",
                width: "100%",
                justifyContent: "space-between",
                marginTop: "auto",
                paddingTop: 17,
                color: "#c8793b",
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              Open section <span aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
