
import Link from "next/link";

export default function SearchCars() {
  return (
    <section className="search-section" id="cars">

      <div className="container">

        <div className="search-heading">
          <div>
            <span className="eyebrow">
              FIND YOUR VEHICLE
            </span>

            <h2>What are you looking for?</h2>
          </div>

          <p>
            Choose your preferred way to drive.
          </p>
        </div>

        <div className="search-panel">

          <div className="search-option">
            <label>I'm interested in</label>

            <select defaultValue="all">
              <option value="all">All Vehicles</option>
              <option value="rent">Rent a Car</option>
              <option value="buy">Buy a Car</option>
            </select>
          </div>

          <div className="search-option">
            <label>Car Brand</label>

            <select defaultValue="">
              <option value="" disabled>
                Select Brand
              </option>
              <option value="toyota">Toyota</option>
              <option value="honda">Honda</option>
              <option value="suzuki">Suzuki</option>
              <option value="hyundai">Hyundai</option>
              <option value="kia">Kia</option>
              <option value="mercedes">Mercedes-Benz</option>
            </select>
          </div>

          <div className="search-option">
            <label>Vehicle Type</label>

            <select defaultValue="">
              <option value="" disabled>
                Select Type
              </option>
              <option value="sedan">Sedan</option>
              <option value="suv">SUV</option>
              <option value="hatchback">Hatchback</option>
              <option value="luxury">Luxury</option>
            </select>
          </div>

          <Link
            href="/cars"
            className="btn btn-primary search-btn"
          >
            Search Cars
          </Link>

        </div>
      </div>
    </section>
  );
}
