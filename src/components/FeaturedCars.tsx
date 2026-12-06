
import Link from "next/link";

const cars = [
  {
    id: 1,
    name: "Toyota Corolla",
    year: "2024",
    type: "Sedan",
    price: "PKR 12,000",
    period: "/ day",
    image:
      "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=900&q=85",
    category: "RENTAL",
  },
  {
    id: 2,
    name: "Honda Civic",
    year: "2023",
    type: "Sedan",
    price: "PKR 8,500,000",
    period: "",
    image:
      "https://images.unsplash.com/photo-1590362891991-f776e747a588?w=900&q=85",
    category: "FOR SALE",
  },
  {
    id: 3,
    name: "Mercedes-Benz",
    year: "2024",
    type: "Luxury",
    price: "PKR 35,000",
    period: "/ day",
    image:
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=900&q=85",
    category: "RENTAL",
  },
];

export default function FeaturedCars() {
  return (
    <section className="featured-section" id="rent">

      <div className="container">

        <div className="section-heading">

          <div>
            <span className="eyebrow">
              EXPLORE OUR COLLECTION
            </span>

            <h2>Featured Vehicles</h2>

            <p>
              Discover vehicles selected for comfort,
              performance and style.
            </p>
          </div>

          <Link href="/cars" className="view-all">
            View All Cars →
          </Link>

        </div>

        <div className="car-grid">

          {cars.map((car) => (
            <article className="car-card" key={car.id}>

              <div className="car-image">

                <img
                  src={car.image}
                  alt={car.name}
                />

                <span className="car-badge">
                  {car.category}
                </span>

              </div>

              <div className="car-info">

                <div className="car-meta">
                  {car.year} · {car.type}
                </div>

                <h3>{car.name}</h3>

                <div className="car-bottom">

                  <div>
                    <strong>{car.price}</strong>
                    <small>{car.period}</small>
                  </div>

                  <Link href={`/cars/${car.id}`}>
                    View Details →
                  </Link>

                </div>

              </div>

            </article>
          ))}

        </div>
      </div>
    </section>
  );
}
