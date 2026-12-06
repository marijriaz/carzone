
"use client";

import { useState } from "react";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [success, setSuccess] = useState(false);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSuccess(false);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSuccess(true);
    setForm({
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    });
  }

  return (
    <main className="cz-contact-page">

      {/* HERO */}
      <section className="cz-contact-hero">
        <div className="cz-contact-container">
          <span className="cz-contact-eyebrow">
            CONTACT CARZONE
          </span>

          <h1>
            Let's Talk About <span>Your Next Drive.</span>
          </h1>

          <p>
            Whether you want to rent, buy or sell a vehicle,
            our team is here to help you make the right move.
          </p>
        </div>
      </section>

      {/* CONTACT CONTENT */}
      <section className="cz-contact-main">
        <div className="cz-contact-container">

          <div className="cz-contact-grid">

            {/* LEFT INFORMATION */}
            <div className="cz-contact-info">

              <span className="cz-contact-eyebrow">
                WE ARE HERE TO HELP
              </span>

              <h2>
                Get in touch with our team.
              </h2>

              <p className="cz-contact-description">
                Have a question about our vehicles or services?
                Send us a message and our team will assist you.
              </p>

              <div className="cz-contact-info-card">
                <div className="cz-contact-icon">🚗</div>
                <div>
                  <h3>Car Rental Support</h3>
                  <p>Questions about renting a vehicle.</p>
                </div>
              </div>

              <div className="cz-contact-info-card">
                <div className="cz-contact-icon">🔑</div>
                <div>
                  <h3>Vehicle Purchase</h3>
                  <p>Need help finding your next car?</p>
                </div>
              </div>

              <div className="cz-contact-info-card">
                <div className="cz-contact-icon">🤝</div>
                <div>
                  <h3>Selling Your Car</h3>
                  <p>Get assistance with your selling request.</p>
                </div>
              </div>

              <div className="cz-contact-note">
                <h3>Why Contact CarZone?</h3>
                <p>
                  We aim to make renting, buying and selling
                  vehicles simple, convenient and reliable.
                </p>
              </div>

            </div>

            {/* RIGHT FORM */}
            <div className="cz-contact-form-card">

              <div className="cz-contact-form-heading">
                <span className="cz-contact-eyebrow">
                  SEND US A MESSAGE
                </span>

                <h2>How Can We Help You?</h2>

                <p>
                  Fill in the details below and tell us what
                  you are looking for.
                </p>
              </div>

              <form
                className="cz-contact-form"
                onSubmit={handleSubmit}
              >

                <div className="cz-form-row">

                  <div className="cz-form-group">
                    <label htmlFor="name">Full Name</label>
                    <input
                      id="name"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      required
                    />
                  </div>

                  <div className="cz-form-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Your email address"
                      required
                    />
                  </div>

                </div>

                <div className="cz-form-row">

                  <div className="cz-form-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Your phone number"
                      required
                    />
                  </div>

                  <div className="cz-form-group">
                    <label htmlFor="subject">I'm Interested In</label>
                    <select
                      id="subject"
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select a service</option>
                      <option value="Car Rental">Car Rental</option>
                      <option value="Car Purchase">Car Purchase</option>
                      <option value="Sell My Car">Sell My Car</option>
                      <option value="General Inquiry">General Inquiry</option>
                    </select>
                  </div>

                </div>

                <div className="cz-form-group">
                  <label htmlFor="message">Your Message</label>
                  <textarea
                    id="message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us how we can help..."
                    rows={5}
                    required
                  />
                </div>

                {success && (
                  <p className="cz-contact-success" role="status">
                    Thank you! Your message has been received in this demo.
                  </p>
                )}

                <button
                  type="submit"
                  className="cz-contact-submit"
                >
                  Send Your Message <span>→</span>
                </button>

                <p className="cz-contact-form-note">
                  Your information will be used to respond to your inquiry.
                </p>

              </form>
            </div>

          </div>
        </div>
      </section>

    </main>
  );
}
