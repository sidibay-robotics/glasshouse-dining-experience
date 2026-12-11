import { createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { getAdminAccess } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/")({
  beforeLoad: async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      throw redirect({ to: "/admin/login" });
    }

    const access = await getAdminAccess();

    if (!access) {
      await supabase.auth.signOut();
      throw redirect({ to: "/admin/login" });
    }
  },
  component: AdminDashboard,
});

function AdminDashboard() {
  async function handleSignOut() {
    await supabase.auth.signOut();
    window.location.href = "/admin/login";
  }

  const sections = [
    {
      title: "Orders",
      description: "View and manage customer orders.",
    },
    {
      title: "Reservations",
      description: "Manage restaurant bookings.",
    },
    {
      title: "Enquiries",
      description: "Review customer enquiries.",
    },
    {
      title: "Settings",
      description: "Manage restaurant information.",
    },
    {
      title: "Staff",
      description: "Manage authorised staff.",
    },
    {
      title: "Payments",
      description: "Review payment configuration.",
    },
  ];

  return (
    <main className="min-h-screen bg-[#101713] text-white">
      <header className="flex items-center justify-between border-b border-white/10 px-6 py-5">
        <div>
          <p className="text-xs tracking-[0.3em] text-[#c5a77a]">
            AURELLE
          </p>
          <h1 className="mt-1 text-xl font-serif">
            Management Dashboard
          </h1>
        </div>

        <button
          onClick={handleSignOut}
          className="rounded-lg border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
        >
          Sign out
        </button>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <p className="text-sm text-white/50">
          RESTAURANT MANAGEMENT
        </p>

        <h2 className="mt-2 text-3xl font-serif">
          Welcome to Aurelle
        </h2>

        <p className="mt-3 text-white/60">
          Manage restaurant operations from one place.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => (
            <article
              key={section.title}
              className="rounded-xl border border-white/10 bg-[#19221c] p-6"
            >
              <h3 className="text-lg font-medium text-[#c5a77a]">
                {section.title}
              </h3>

              <p className="mt-3 text-sm leading-6 text-white/60">
                {section.description}
              </p>

              <p className="mt-5 text-xs text-white/40">
                Setup pending
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
