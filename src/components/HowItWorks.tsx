
const steps = [
  {
    number: "01",
    title: "Explore Vehicles",
    description:
      "Browse our collection of vehicles and choose the one that matches your needs.",
  },
  {
    number: "02",
    title: "Choose Your Option",
    description:
      "Select whether you want to rent a car, purchase a vehicle or sell your own.",
  },
  {
    number: "03",
    title: "Submit Your Request",
    description:
      "Provide the required details and submit your rental, purchase or selling request.",
  },
  {
    number: "04",
    title: "Get Confirmation",
    description:
      "Our management team reviews your request and updates its status.",
  },
];

export default function HowItWorks() {
  return (
    <section className="steps-section" id="about">

      <div className="container">

        <div className="center-heading">

          <span className="eyebrow">
            SIMPLE AND CONVENIENT
          </span>

          <h2>How CARZONE Works</h2>

          <p>
            Your complete automotive experience in four
            simple steps.
          </p>

        </div>

        <div className="steps-grid">

          {steps.map((step) => (

            <div className="step-card" key={step.number}>

              <span className="step-number">
                {step.number}
              </span>

              <h3>{step.title}</h3>

              <p>{step.description}</p>

            </div>

          ))}

        </div>

      </div>

    </section>
  );
}
