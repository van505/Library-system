import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import StaffSidebar from "@/components/StaffSidebar"
import { BookOpen, BookMarked, Clock, AlertCircle } from "lucide-react"

export const metadata = { title: "Staff Dashboard | Library System" }

export default async function StaffDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: userData } = await supabase
    .from("users")
    .select("roles(name), staff_profiles(full_name)")
    .eq("id", user.id)
    .single()

  const roleName = Array.isArray(userData?.roles) ? userData.roles[0]?.name : (userData?.roles as any)?.name
  if (roleName !== "staff") redirect("/login")

  const fullName = (userData?.staff_profiles as any)?.full_name || user.email

  const [
    { count: totalBooks },
    { count: activeBorrows },
    { count: pendingReservations },
    { count: unpaidFines },
  ] = await Promise.all([
    supabase.from("books").select("*", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("borrow_records").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("reservations").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("fines").select("*", { count: "exact", head: true }).eq("status", "unpaid"),
  ])

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      <StaffSidebar />
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Staff Dashboard</h1>
          <p className="text-[#64748b] text-sm mt-1">Welcome back, {fullName}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: "Total Books", value: totalBooks ?? 0, icon: BookOpen, colbg: "bg-blue-50", iconCol: "text-blue-600" },
            { label: "Active Borrows", value: activeBorrows ?? 0, icon: BookMarked, colbg: "bg-amber-50", iconCol: "text-amber-600" },
            { label: "Pending Reservations", value: pendingReservations ?? 0, icon: Clock, colbg: "bg-green-50", iconCol: "text-green-600" },
            { label: "Unpaid Fines", value: unpaidFines ?? 0, icon: AlertCircle, colbg: "bg-red-50", iconCol: "text-red-600" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col hover:shadow-md hover:-translate-y-1 transition-all">
              <div className={`p-3 rounded-xl ${stat.colbg} inline-block self-start mb-4`}>
                <stat.icon className={`w-6 h-6 ${stat.iconCol}`} />
              </div>
              <div>
                <p className="text-3xl font-bold text-[#1e3a5f]">{stat.value}</p>
                <p className="text-sm font-medium text-[#64748b] mt-1">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          <h2 className="text-xl font-bold text-[#1e3a5f] mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: "Process Borrow", href: "/staff/borrows/new", icon: BookMarked },
              { label: "View Reservations", href: "/staff/reservations", icon: Clock },
              { label: "Manage Fines", href: "/staff/fines", icon: AlertCircle },
              { label: "Add Book", href: "/staff/books", icon: BookOpen },
              { label: "Open Chatbot", href: "/staff/chatbot", icon: BookOpen }, 
            ].map((action) => (
              <Link key={action.href} href={action.href}
                className="flex items-center gap-3 px-5 py-4 rounded-xl border border-gray-200 text-[#1e3a5f] hover:border-[#1e3a5f] hover:bg-gray-50 transition-all font-medium group">
                <div className="bg-gray-100 p-2 rounded-lg group-hover:bg-[#1e3a5f] group-hover:text-white transition-colors">
                  <action.icon className="w-5 h-5" />
                </div>
                {action.label}
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
