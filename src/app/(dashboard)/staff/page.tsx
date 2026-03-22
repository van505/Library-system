import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function StaffDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: userData } = await supabase
    .from("users")
    .select("roles(name), staff_profiles(full_name)")
    .eq("id", user.id)
    .single()

  const role = (userData?.roles as any)?.name
  if (role !== "staff") redirect("/login")

  const fullName = (userData?.staff_profiles as any)?.full_name || user.email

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

  const { count: totalBooks } = await supabase
    .from("books")
    .select("*", { count: "exact", head: true })
    .eq("is_active", true)

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-[#1e3a5f] min-h-screen flex flex-col">
        <div className="px-6 py-6 border-b border-blue-800">
          <div className="flex items-center gap-3">
            <div className="bg-[#f0a500] rounded-full w-10 h-10 flex items-center justify-center">
              <span className="text-white font-bold text-lg">L</span>
            </div>
            <div>
              <p className="text-white font-bold text-sm">Library System</p>
              <p className="text-blue-300 text-xs">Staff Panel</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1">
          {[
            { label: "Dashboard", href: "/staff" },
            { label: "Books", href: "/staff/books" },
            { label: "Shelves", href: "/staff/shelves" },
            { label: "Borrow Records", href: "/staff/borrows" },
            { label: "Reservations", href: "/staff/reservations" },
            { label: "Fines", href: "/staff/fines" },
            { label: "Chatbot", href: "/staff/chatbot" },
          ].map((item) => (
            <Link key={item.href} href={item.href}
              className="block px-4 py-2.5 rounded-lg text-blue-100 hover:bg-blue-800 hover:text-white text-sm transition-colors">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-blue-800">
          <div className="px-4 py-2 mb-2">
            <p className="text-blue-200 text-xs">Signed in as</p>
            <p className="text-white text-sm font-medium truncate">{fullName}</p>
            <p className="text-blue-300 text-xs truncate">{user.email}</p>
          </div>
          <a href="/api/auth/signout"
            className="block w-full text-center px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm transition-colors">
            Sign Out
          </a>
        </div>
      </aside>

      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Staff Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back, {fullName}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: "Total Books", value: totalBooks || 0, color: "bg-blue-50 border-blue-200" },
            { label: "Active Borrows", value: activeBorrows || 0, color: "bg-amber-50 border-amber-200" },
            { label: "Pending Reservations", value: pendingReservations || 0, color: "bg-green-50 border-green-200" },
            { label: "Unpaid Fines", value: unpaidFines || 0, color: "bg-red-50 border-red-200" },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-xl border p-6 ${stat.color}`}>
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="text-3xl font-bold text-[#1e3a5f] mt-1">{stat.value}</p>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-[#1e3a5f] mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { label: "Add Book", href: "/staff/books/new" },
              { label: "Manage Shelves", href: "/staff/shelves" },
              { label: "Process Borrow", href: "/staff/borrows/new" },
              { label: "View Reservations", href: "/staff/reservations" },
              { label: "Manage Fines", href: "/staff/fines" },
              { label: "Open Chatbot", href: "/staff/chatbot" },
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
