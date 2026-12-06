import Link from "next/link";

export default function SellPage() {
  return (
    <main className="sell-premium">
      {/* DARK EDITORIAL HERO */}
      <section className="sell-dark-hero">
        <div className="sell-hero-inner">
          <div className="sell-hero-copy">
            <span className="sell-eyebrow">
              CARZONE PRIVATE SELLING SERVICE
            </span>

            <h1>
              Your Car.
              <br />
              <span>Your Price.</span>
              <br />
              Your Next Move.
            </h1>

            <p>
              Thinking about selling your car? Let CarZone
              make the process easier. Share your vehicle
              information and take the first step towards
              your next deal.
            </p>

            <div className="sell-hero-actions">
              <Link href="/sell/form" className="sell-main-btn">
                Start Selling <span>↗</span>
              </Link>

              <Link href="/cars" className="sell-secondary-link">
                Explore Our Cars →
              </Link>
            </div>

            <div className="sell-hero-caption">
              <span className="sell-caption-line" />
              A smarter way to sell your vehicle
            </div>
          </div>

          <div className="sell-hero-art">
            <div className="sell-art-top">
              <span>CARZONE / SELLING</span>
              <span>01 — 03</span>
            </div>

            <div className="sell-car-symbol">🚘</div>

            <div className="sell-art-bottom">
              <div>
                <small>YOUR NEXT CHAPTER</small>
                <h3>Starts Here.</h3>
              </div>
              <span className="sell-art-arrow">↗</span>
            </div>
          </div>
        </div>
      </section>

      {/* SELLING JOURNEY */}
      <section className="sell-journey">
        <div className="sell-journey-heading">
          <span>THE PROCESS</span>
          <h2>Three Steps. One Better Experience.</h2>
          <p>
            From sharing your vehicle information to
            submitting your request, everything starts here.
          </p>
        </div>

        <div className="sell-timeline">
          <article className="sell-timeline-item">
            <span className="sell-number">01</span>
            <div>
              <h3>Tell Us About Your Car</h3>
              <p>
                Add your vehicle's brand, model, mileage,
                manufacturing year and condition.
              </p>
            </div>
          </article>

          <article className="sell-timeline-item">
            <span className="sell-number">02</span>
            <div>
              <h3>Create Your Account</h3>
              <p>
                Register as a CarZone customer or sign in
                to your existing account.
              </p>
            </div>
          </article>

          <article className="sell-timeline-item">
            <span className="sell-number">03</span>
            <div>
              <h3>Submit Your Request</h3>
              <p>
                Send your vehicle information for review
                and further communication.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* CALL TO ACTION TO THE SEPARATE FORM PAGE */}
      <section className="sell-form-cta">
      </section>
    </main>
  );
}
