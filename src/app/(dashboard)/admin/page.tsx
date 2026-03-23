import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import AdminSidebar from "@/components/AdminSidebar"

export default async function AdminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: userData } = await supabase
    .from("users")
    .select("*, roles(name), staff_profiles(full_name)")
    .eq("id", user.id)
    .single()

  const role = (userData?.roles as any)?.name
  if (role !== "admin") redirect("/login")

  const fullName = (userData?.staff_profiles as any)?.full_name || user.email

  const { count: totalBooks } = await supabase
    .from("books")
    .select("*", { count: "exact", head: true })
    .eq("is_active", true)

  const { count: activeBorrows } = await supabase
    .from("borrow_records")
    .select("*", { count: "exact", head: true })
    .eq("status", "active")

  const { count: pendingReservations } = await supabase
    .from("reservations")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending")

  const { count: unpaidFines } = await supabase
    .from("fines")
    .select("*", { count: "exact", head: true })
    .eq("status", "unpaid")

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back, {fullName}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: "Total Books", value: totalBooks ?? 0, color: "bg-blue-50 border-blue-200" },
            { label: "Active Borrows", value: activeBorrows ?? 0, color: "bg-amber-50 border-amber-200" },
            { label: "Reservations", value: pendingReservations ?? 0, color: "bg-green-50 border-green-200" },
            { label: "Unpaid Fines", value: unpaidFines ?? 0, color: "bg-red-50 border-red-200" },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-xl border p-6 ${stat.color}`}>
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="text-3xl font-bold text-[#1e3a5f] mt-1">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-[#1e3a5f] mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { label: "Add Staff Account", href: "/admin/users/new" },
              { label: "Add Book", href: "/admin/books/new" },
              { label: "Manage Shelves", href: "/admin/shelves" },
              { label: "View Borrow Records", href: "/admin/borrows" },
              { label: "View Fines", href: "/admin/fines" },
              { label: "System Settings", href: "/admin/settings" },
            ].map((action) => (
              <Link key={action.href} href={action.href}
                className="block text-center px-4 py-3 rounded-lg border border-[#1e3a5f] text-[#1e3a5f] text-sm hover:bg-[#1e3a5f] hover:text-white transition-colors font-medium">
                {action.label}
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
