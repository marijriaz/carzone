
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        alert("Unable to logout. Please try again.");
        return;
      }

      router.replace("/login");
      router.refresh();

    } catch {
      alert("Logout failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="btn btn-primary"
      disabled={loading}
    >
      {loading ? "Signing Out..." : "Sign Out"}
    </button>
  );
}
