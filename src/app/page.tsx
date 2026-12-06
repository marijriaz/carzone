
import Link from "next/link";

const cars = [
  {
    name: "Toyota Corolla Grande",
    year: "2023",
    type: "Automatic",
    fuel: "Petrol",
    price: "PKR 8,500,000",
    image:
      "https://images.unsplash.com/photo-1623869675781-80aa31012a5a?w=900",
    tag: "POPULAR",
  },
  {
    name: "Mercedes-Benz C-Class",
    year: "2022",
    type: "Automatic",
    fuel: "Petrol",
    price: "PKR 18,500,000",
    image:
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=900",
    tag: "PREMIUM",
  },
  {
    name: "BMW 5 Series",
    year: "2023",
    type: "Automatic",
    fuel: "Petrol",
    price: "PKR 22,000,000",
    image:
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900",
    tag: "FEATURED",
  },
];

export default function Home() {
  return (
    <main>

      {/* HERO SECTION */}

      <section className="hero">
        <div className="hero-overlay">
          <div className="container hero-content">

            <span className="section-label">
              WELCOME TO CARZONE MOTORS
            </span>

            <h1>
              Find Your Perfect
              <span> Drive.</span>
              <br />
              Start Your Journey.
            </h1>

            <p>
              Discover premium cars for sale and rent.
              Buy, sell or rent your dream car with
              confidence and convenience.
            </p>

            <div className="hero-buttons">
              <Link href="/cars" className="btn btn-primary">
                Explore Cars →
              </Link>

              <Link href="/login?next=%2Frent" className="btn btn-outline-light">
                    Rent a Car
                  </Link>
            </div>

            <div className="hero-stats">
              <div>
                <h3>500+</h3>
                <p>Cars Listed</p>
              </div>
              <div>
                <h3>1,200+</h3>
                <p>Happy Customers</p>
              </div>
              <div>
                <h3>24/7</h3>
                <p>Customer Support</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SEARCH SECTION */}

      <section className="search-section">
        <div className="container">

          <div className="search-heading">
            <div>
              <span className="section-label">
                FIND YOUR VEHICLE
              </span>
              <h2>What Are You Looking For?</h2>
            </div>
          </div>

          <div className="search-panel">

            <div className="search-option">
              <label>Vehicle Brand</label>
              <select defaultValue="">
                <option value="" disabled>Select Brand</option>
                <option>Toyota</option>
                <option>Honda</option>
                <option>Suzuki</option>
                <option>BMW</option>
                <option>Mercedes-Benz</option>
              </select>
            </div>

            <div className="search-option">
              <label>Vehicle Type</label>
              <select defaultValue="">
                <option value="" disabled>Select Type</option>
                <option>For Sale</option>
                <option>For Rent</option>
              </select>
            </div>

            <div className="search-option">
              <label>Price Range</label>
              <select defaultValue="">
                <option value="" disabled>Select Budget</option>
                <option>Under 50 Lakh</option>
                <option>50 Lakh - 1 Crore</option>
                <option>Above 1 Crore</option>
              </select>
            </div>

            <Link href="/cars" className="btn btn-primary search-btn">
              Search Cars →
            </Link>

          </div>
        </div>
      </section>

      {/* SERVICES */}

      <section className="services-section">
        <div className="container">

          <div className="section-heading">
            <span className="section-label">OUR SERVICES</span>
            <h2>Everything You Need, In One Place</h2>
            <p>
              Your complete destination for buying,
              selling and renting vehicles.
            </p>
          </div>

          <div className="service-grid">

            <div className="service-card">
              <div className="service-icon">🚘</div>
              <h3>Buy a Car</h3>
              <p>
                Explore a wide selection of vehicles
                and find the right car for your needs.
              </p>
              <Link href="/cars">Explore Cars →</Link>
            </div>

            <div className="service-card">
              <div className="service-icon">🔑</div>
              <h3>Rent a Car</h3>
              <p>
                Enjoy flexible car rental options
                for business and personal travel.
              </p>
              <Link href="/login?next=%2Frent" className="btn btn-outline-light">Find Rental Cars →</Link>
            </div>

            <div className="service-card">
              <div className="service-icon">💰</div>
              <h3>Sell Your Car</h3>
              <p>
                List your vehicle and connect
                with potential buyers.
              </p>
              <Link href="/sell">List Your Car →</Link>
            </div>

          </div>
        </div>
      </section>

      {/* FEATURED CARS */}

      <section className="featured-section">
        <div className="container">

          <div className="section-heading">
            <span className="section-label">OUR COLLECTION</span>
            <h2>Featured Vehicles</h2>
            <p>Discover some of our highlighted vehicles.</p>
          </div>

          <div className="car-grid">

            {cars.map((car) => (
              <article className="car-card" key={car.name}>

                <div className="car-image">
                  <img src={car.image} alt={car.name} />
                  <span className="car-tag">{car.tag}</span>
                </div>

                <div className="car-card-content">
                  <span className="car-year">{car.year}</span>
                  <h3>{car.name}</h3>

                  <div className="car-details">
                    <span>{car.type}</span>
                    <span>{car.fuel}</span>
                  </div>

                  <div className="car-card-bottom">
                    <strong>{car.price}</strong>
                    <Link href="/cars">View Details →</Link>
                  </div>
                </div>

              </article>
            ))}

          </div>

          <div className="center-button">
            <Link href="/cars" className="btn btn-primary">
              View All Cars →
            </Link>
          </div>

        </div>
      </section>

      {/* RENTAL BANNER */}

      <section className="rental-banner">
        <div className="container rental-content">
          <div>
            <span className="section-label">FLEXIBLE CAR RENTALS</span>
            <h2>Your Next Journey Starts Here.</h2>
            <p>
              Choose your favourite vehicle and enjoy
              a comfortable driving experience.
            </p>
            <Link href="/customer/signup?next=%2Frent" className="btn btn-primary">
              Explore Rental Cars →
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}

      <section className="steps-section">
        <div className="container">

          <div className="section-heading">
            <span className="section-label">SIMPLE PROCESS</span>
            <h2>How CarZone Works</h2>
          </div>

          <div className="steps-grid">

            <div className="step-card">
              <span>01</span>
              <h3>Explore Vehicles</h3>
              <p>Browse available cars for buying or renting.</p>
            </div>

            <div className="step-card">
              <span>02</span>
              <h3>Choose Your Car</h3>
              <p>Compare options and select your preferred vehicle.</p>
            </div>

            <div className="step-card">
              <span>03</span>
              <h3>Contact & Book</h3>
              <p>Submit your request and connect with our team.</p>
            </div>

            <div className="step-card">
              <span>04</span>
              <h3>Enjoy Your Drive</h3>
              <p>Complete the process and enjoy your journey.</p>
            </div>

          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}

      <section className="why-section">
        <div className="container why-grid">

          <div>
            <span className="section-label">WHY CARZONE?</span>
            <h2>Making Every Journey Better.</h2>
            <p>
              CarZone brings buying, selling and renting
              together in one convenient automotive platform.
            </p>
          </div>

          <div className="why-points">
            <div>✓ Easy vehicle browsing</div>
            <div>✓ Convenient rental requests</div>
            <div>✓ Simple vehicle listing</div>
            <div>✓ Customer-focused experience</div>
          </div>

        </div>
      </section>

      
    </main>
  );
}
