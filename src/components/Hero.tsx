
import Link from "next/link";

export default function Hero() {
  return (
    <section className="hero">
      <div className="container">

        <h1>
          Find Your Perfect <span>Drive.</span>
        </h1>

        <p>
          Discover premium cars for rent and sale.
          Whether you want to rent your dream car,
          buy your next vehicle, or sell your own,
          CARZONE makes every journey easier.
        </p>

        <div className="hero-buttons">

          <Link href="/rent" className="btn btn-primary">
            Rent a Car
          </Link>

          <Link href="/buy" className="btn btn-dark">
            Buy a Car
          </Link>

          <Link href="/sell" className="btn btn-outline">
            Sell Your Car
          </Link>

        </div>

      </div>
    </section>
  );
}
