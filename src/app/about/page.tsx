
import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="about-page">

      <style>{`
        .about-page {
          width: 100%;
          background: #ffffff;
          color: #333333;
          overflow: hidden;
        }

        .about-container {
          width: 92%;
          max-width: 1200px;
          margin: auto;
        }

        .about-label {
          color: #F47721;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 3px;
          margin-bottom: 18px;
          display: block;
        }

        .about-hero {
          background: #FFF7F0;
          padding: 75px 0;
        }

        .about-hero-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 55px;
        }

        .about-hero h1 {
          font-size: clamp(38px, 5vw, 58px);
          line-height: 1.15;
          font-weight: 800;
          margin-bottom: 22px;
          color: #303030;
        }

        .about-hero h1 span {
          color: #F47721;
        }

        .about-hero p {
          color: #666666;
          font-size: 16px;
          line-height: 1.9;
          margin-bottom: 28px;
        }

        .about-btn {
          display: inline-block;
          background: #F47721;
          color: white;
          padding: 15px 27px;
          border-radius: 6px;
          font-weight: 700;
          text-decoration: none;
          transition: .3s;
        }

        .about-btn:hover {
          background: #D95E10;
          transform: translateY(-3px);
        }

        .about-hero-image {
          width: 100%;
          height: 390px;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 15px 35px rgba(0,0,0,.12);
        }

        .about-hero-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .about-intro {
          padding: 85px 0;
          max-width: 1000px;
        }

        .about-intro h2,
        .about-heading h2 {
          font-size: 36px;
          font-weight: 800;
          margin-bottom: 18px;
          color: #333333;
        }

        .about-intro p {
          color: #666666;
          font-size: 16px;
          line-height: 1.9;
        }

        .about-values {
          background: #F8F8F8;
          padding: 80px 0;
        }

        .about-heading {
          text-align: center;
          margin-bottom: 40px;
        }

        .about-card-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 25px;
        }

        .about-card {
          background: #ffffff;
          border: 1px solid #eeeeee;
          padding: 32px;
          border-radius: 12px;
          transition: .3s;
        }

        .about-card:hover {
          transform: translateY(-7px);
          border-color: #F47721;
          box-shadow: 0 12px 30px rgba(244,119,33,.12);
        }

        .about-card-number {
          font-size: 35px;
          font-weight: 900;
          color: #F47721;
        }

        .about-card h3 {
          font-size: 22px;
          margin: 15px 0 12px;
        }

        .about-card p {
          color: #777777;
          font-size: 14px;
          line-height: 1.9;
        }

        .about-why {
          padding: 85px 0;
        }

        .about-why-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 55px;
        }

        .about-why h2 {
          font-size: 38px;
          line-height: 1.3;
          margin-bottom: 20px;
        }

        .about-why p {
          color: #666666;
          line-height: 1.9;
        }

        .about-checklist {
          background: #FFF7F0;
          padding: 30px;
          border-radius: 12px;
        }

        .about-checklist div {
          padding: 14px 0;
          border-bottom: 1px solid #F0DDCE;
          font-weight: 700;
          color: #444444;
        }

        .about-checklist div:last-child {
          border-bottom: none;
        }

        .about-check {
          color: #F47721;
          font-weight: 900;
          margin-right: 12px;
        }

        .about-cta {
          background: #F47721;
          padding: 70px 0;
          text-align: center;
          color: #ffffff;
        }

        .about-cta h2 {
          font-size: 36px;
          margin-bottom: 15px;
          color: #ffffff;
        }

        .about-cta p {
          color: #ffffff;
          margin-bottom: 25px;
        }

        .about-cta .about-btn {
          background: #ffffff;
          color: #E76516;
        }

        .about-cta .about-btn:hover {
          background: #FFF0E5;
        }

        @media(max-width: 850px) {
          .about-hero-grid,
          .about-why-grid {
            grid-template-columns: 1fr;
          }

          .about-card-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .about-hero-image {
            height: 320px;
          }
        }

        @media(max-width: 600px) {
          .about-hero {
            padding: 45px 0;
          }

          .about-hero h1 {
            font-size: 36px;
          }

          .about-hero-image {
            height: 240px;
          }

          .about-card-grid {
            grid-template-columns: 1fr;
          }

          .about-intro,
          .about-values,
          .about-why {
            padding: 50px 0;
          }

          .about-intro h2,
          .about-heading h2,
          .about-cta h2 {
            font-size: 28px;
          }

          .about-why h2 {
            font-size: 30px;
          }
        }
      `}</style>

      {/* HERO SECTION */}

      <section className="about-hero">
        <div className="about-container about-hero-grid">

          <div>
            <span className="about-label">
              ABOUT CARZONE MOTORS
            </span>

            <h1>
              Your Journey,
              <br />
              <span>Our Commitment.</span>
            </h1>

            <p>
              CarZone is your trusted destination for car rental,
              buying and selling. We aim to make every vehicle
              transaction simple, convenient and reliable.
            </p>

            <Link href="/cars" className="about-btn">
              Explore Our Cars →
            </Link>
          </div>

          <div className="about-hero-image">
            <img
              src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200"
              alt="Premium CarZone vehicle"
            />
          </div>

        </div>
      </section>

      {/* WHO WE ARE */}

      <section className="about-container about-intro">

        <span className="about-label">WHO WE ARE</span>

        <h2>Making Car Ownership Easier</h2>

        <p>
          CarZone Motors is an online automotive platform designed
          to connect customers with vehicles for rental and purchase.
          We also provide a platform for vehicle owners who want to
          sell their cars. Our goal is to bring vehicle-related
          services together in one convenient digital destination.
        </p>

      </section>

      {/* MISSION AND VISION */}

      <section className="about-values">

        <div className="about-container">

          <div className="about-heading">
            <span className="about-label">OUR PURPOSE</span>
            <h2>What Drives Us Forward</h2>
          </div>

          <div className="about-card-grid">

            <article className="about-card">
              <span className="about-card-number">01</span>
              <h3>Our Mission</h3>
              <p>
                To make buying, renting and selling vehicles
                easier through a convenient and accessible
                online automotive platform.
              </p>
            </article>

            <article className="about-card">
              <span className="about-card-number">02</span>
              <h3>Our Vision</h3>
              <p>
                To build a trusted automotive marketplace
                where customers can explore vehicle options
                and make informed decisions.
              </p>
            </article>

            <article className="about-card">
              <span className="about-card-number">03</span>
              <h3>Our Commitment</h3>
              <p>
                To provide a simple, convenient and
                customer-focused experience for every
                vehicle-related transaction.
              </p>
            </article>

          </div>
        </div>

      </section>

      {/* WHY CHOOSE US */}

      <section className="about-why">

        <div className="about-container about-why-grid">

          <div>
            <span className="about-label">WHY CHOOSE CARZONE?</span>

            <h2>
              Everything You Need,
              <br />
              In One Place.
            </h2>

            <p>
              Whether you want to purchase a vehicle,
              rent a car or sell your own, CarZone brings
              these services together in one platform.
            </p>
          </div>

          <div className="about-checklist">

            <div>
              <span className="about-check">✓</span>
              Browse Vehicles for Purchase
            </div>

            <div>
              <span className="about-check">✓</span>
              Explore Car Rental Options
            </div>

            <div>
              <span className="about-check">✓</span>
              Submit Your Vehicle for Sale
            </div>

            <div>
              <span className="about-check">✓</span>
              Convenient Online Access
            </div>

          </div>

        </div>

      </section>


    </main>
  );
}

