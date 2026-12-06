
import { requireAdminOnly } from "@/lib/admin-auth";
import ManagerForm from "./ManagerForm";

export const dynamic = "force-dynamic";

export default async function ManagerAccountsPage() {
  await requireAdminOnly();

  return (
    <main className="container">
      <section className="page-hero">
        <p className="section-label">ADMIN ONLY</p>

        <h1>Manager Accounts</h1>

        <p>
          Create a manager with restricted Admin Portal access.
        </p>
      </section>

      <section className="page-content">
        <ManagerForm />
      </section>
    </main>
  );
}
