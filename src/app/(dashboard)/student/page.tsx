import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import StudentSidebar from "@/components/StudentSidebar"
import { BookOpen, BookMarked, Clock, AlertCircle, Bot } from "lucide-react"

export const metadata = { title: "Student Dashboard | Library System" }

export default async function StudentDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: userData } = await supabase
    .from("users")
    .select("roles(name), student_profiles(full_name, course, year_level)")
    .eq("id", user.id)
    .single()

  const roleName = Array.isArray(userData?.roles) ? userData.roles[0]?.name : (userData?.roles as any)?.name
  if (roleName !== "student") redirect("/login")

  const profile = (userData?.student_profiles as any)
  const fullName = profile?.full_name || user.email

  const { count: activeBorrows } = await supabase
    .from("borrow_records")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "active")

  const { count: reservations } = await supabase
    .from("reservations")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "pending")

  const { count: unpaidFines } = await supabase
    .from("fines")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "unpaid")

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      <StudentSidebar />

      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Welcome, {fullName}!</h1>
          <p className="text-[#64748b] text-sm mt-1">{profile?.course} · {profile?.year_level}</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { label: "Books Borrowed", value: activeBorrows || 0, icon: BookMarked, colbg: "bg-blue-50", iconCol: "text-blue-600" },
            { label: "Reservations", value: reservations || 0, icon: Clock, colbg: "bg-amber-50", iconCol: "text-amber-600" },
            { label: "Unpaid Fines", value: unpaidFines || 0, icon: AlertCircle, colbg: "bg-red-50", iconCol: "text-red-600", prefix: "₱" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 hover:shadow-md hover:-translate-y-1 transition-all">
              <div className={`p-4 rounded-xl ${stat.colbg}`}>
                <stat.icon className={`w-7 h-7 ${stat.iconCol}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-[#64748b]">{stat.label}</p>
                <p className="text-2xl font-bold text-[#1e3a5f] mt-0.5">{stat.prefix}{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col justify-center items-start group hover:shadow-md transition-all">
            <div className="bg-[#f0a500]/10 p-4 rounded-full mb-6 group-hover:scale-110 transition-transform">
              <Bot className="w-8 h-8 text-[#f0a500]" />
            </div>
            <h2 className="text-xl font-bold text-[#1e3a5f] mb-3">Library AI Assistant</h2>
            <p className="text-[#64748b] text-sm mb-6 leading-relaxed">
              Have a question about a book, its shelf location, or want to check your current fines? Ask our AI assistant instantly!
            </p>
            <Link href="/student/chatbot"
              className="inline-flex items-center justify-center gap-2 bg-[#1e3a5f] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#162d4a] transition-colors w-full sm:w-auto shadow-sm">
              <Bot className="w-4 h-4" /> Open Chatbot
            </Link>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col justify-center items-start group hover:shadow-md transition-all">
            <div className="bg-[#1e3a5f]/10 p-4 rounded-full mb-6 group-hover:scale-110 transition-transform">
              <BookOpen className="w-8 h-8 text-[#1e3a5f]" />
            </div>
            <h2 className="text-xl font-bold text-[#1e3a5f] mb-3">Browse the Layout</h2>
            <p className="text-[#64748b] text-sm mb-6 leading-relaxed">
              Explore thousands of books directly from our digital catalog. Find the exact shelf location to pick up what you need.
            </p>
            <Link href="/student/books"
              className="inline-flex items-center justify-center gap-2 bg-[#f0a500] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#d4940a] transition-colors w-full sm:w-auto shadow-sm">
              <BookOpen className="w-4 h-4" /> Go to Catalog
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
