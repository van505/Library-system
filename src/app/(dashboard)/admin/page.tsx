import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import AdminSidebar from "@/components/AdminSidebar"
import { BookOpen, BookMarked, Clock, AlertCircle, Users, Activity } from "lucide-react"

export const metadata = { title: "Admin Dashboard | Library System" }

export default async function AdminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: userData } = await supabase
    .from("users")
    .select("*, roles(name), staff_profiles(full_name)")
    .eq("id", user.id)
    .single()

  const roleName = Array.isArray(userData?.roles) ? userData.roles[0]?.name : (userData?.roles as any)?.name
  if (roleName !== "admin") redirect("/login")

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
    
  const { count: totalUsers } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true })

  const { data: recentBorrows } = await supabase
    .from("borrow_records")
    .select(`
      id, borrowed_at, status,
      users(student_profiles(full_name), email),
      book_copies(books(title))
    `)
    .order("borrowed_at", { ascending: false })
    .limit(5)

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Admin Dashboard</h1>
          <p className="text-[#64748b] text-sm mt-1">Welcome back, {fullName}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {[
            { label: "Total Books", value: totalBooks ?? 0, icon: BookOpen, colbg: "bg-blue-50", iconCol: "text-blue-600" },
            { label: "Active Borrows", value: activeBorrows ?? 0, icon: BookMarked, colbg: "bg-amber-50", iconCol: "text-amber-600" },
            { label: "Reservations", value: pendingReservations ?? 0, icon: Clock, colbg: "bg-green-50", iconCol: "text-green-600" },
            { label: "Unpaid Fines", value: unpaidFines ?? 0, icon: AlertCircle, colbg: "bg-red-50", iconCol: "text-red-600" },
            { label: "Total Users", value: totalUsers ?? 0, icon: Users, colbg: "bg-purple-50", iconCol: "text-purple-600" },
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
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#f0a500]" />
              <h2 className="text-lg font-semibold text-[#1e3a5f]">Recent Borrows</h2>
            </div>
            {recentBorrows && recentBorrows.length > 0 ? (
              <div className="divide-y divide-gray-50">
                {recentBorrows.map(borrow => {
                  const title = (borrow.book_copies as any)?.books?.title || "Unknown Book"
                  const userObj = borrow.users as any
                  const studentName = userObj?.student_profiles?.full_name || userObj?.email || "Unknown User"
                  return (
                    <div key={borrow.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                      <div>
                        <p className="font-medium text-[#1e293b]">{title}</p>
                        <p className="text-sm text-[#64748b] mt-0.5">Borrowed by {studentName}</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block px-2.5 py-1 bg-amber-100 text-amber-700 text-xs font-medium rounded-full mb-1">
                          {borrow.status}
                        </span>
                        <p className="text-xs text-[#64748b]">
                          {new Date(borrow.borrowed_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="p-12 text-center flex flex-col items-center justify-center">
                <BookMarked className="w-10 h-10 text-gray-300 mb-3" />
                <p className="text-gray-500 font-medium">No recent activity</p>
              </div>
            )}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50">
              <Link href="/admin/borrows" className="text-sm font-medium text-[#1e3a5f] hover:text-[#f0a500] transition-colors">
                View all borrow records &rarr;
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col">
            <h2 className="text-lg font-semibold text-[#1e3a5f] mb-6">Quick Actions</h2>
            <div className="grid grid-cols-1 gap-3 flex-1">
              {[
                { label: "Manage Books", href: "/admin/books", icon: BookOpen },
                { label: "Manage Staff", href: "/admin/users", icon: Users },
                { label: "Manage Shelves", href: "/admin/shelves", icon: BookMarked },
                { label: "Process Fines", href: "/admin/fines", icon: AlertCircle },
                { label: "System Settings", href: "/admin/settings", icon: Activity },
              ].map((action) => (
                <Link key={action.href} href={action.href}
                  className="flex items-center gap-3 px-4 py-3.5 rounded-xl border border-gray-200 text-[#1e3a5f] hover:border-[#1e3a5f] hover:bg-gray-50 transition-all font-medium group">
                  <div className="bg-gray-100 p-2 rounded-lg group-hover:bg-[#1e3a5f] group-hover:text-white transition-colors">
                    <action.icon className="w-4 h-4" />
                  </div>
                  {action.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
