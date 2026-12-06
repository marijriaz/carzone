
"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";

export default function ManagerForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const { data, error } = await authClient.admin.createUser({
        name,
        email,
        password,
        role: "manager",
      });

      if (error) {
        setError(error.message || "Unable to create manager.");
        return;
      }

      if (!data) {
        setError("Manager account was not created.");
        return;
      }

      setMessage("Manager account created successfully.");

      setName("");
      setEmail("");
      setPassword("");

    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card">
      <h2>Create Manager Account</h2>

      <form className="sell-form" onSubmit={handleSubmit}>
        <div>
          <label>Manager Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Manager Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Temporary Password</label>
          <input
            type="password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {message && <p style={{ color: "green" }}>{message}</p>}
        {error && <p className="form-error">{error}</p>}

        <button
          className="btn btn-primary"
          type="submit"
          disabled={loading}
        >
          {loading ? "Creating..." : "Create Manager"}
        </button>
      </form>
    </div>
  );
}
