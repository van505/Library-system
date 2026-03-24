import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import AdminSidebar from "@/components/AdminSidebar"

export default async function BorrowRecordsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: userData } = await supabase
    .from("users").select("roles(name)").eq("id", user.id).single()
  const roleName = Array.isArray(userData?.roles) ? userData.roles[0]?.name : (userData?.roles as any)?.name
  if (!["admin", "staff"].includes(roleName)) redirect("/login")

  const { data: borrows } = await supabase
    .from("borrow_records")
    .select(`
      id, borrowed_at, due_date, returned_at, status,
      users(email, student_profiles(full_name)),
      book_copies(copy_number, books(title))
    `)
    .order("borrowed_at", { ascending: false })

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Borrow Records</h1>
          <p className="text-gray-500 text-sm mt-1">{borrows?.length || 0} total records</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Student</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Book</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Borrowed</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Due Date</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {borrows?.map((b) => {
                const student = (b.users as any)
                const fullName = student?.student_profiles?.full_name || student?.email
                const bookTitle = (b.book_copies as any)?.books?.title
                const isOverdue = !b.returned_at && new Date(b.due_date) < new Date()
                return (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-800 font-medium">{fullName}</td>
                    <td className="px-6 py-4 text-gray-600">{bookTitle}</td>
                    <td className="px-6 py-4 text-gray-500">{new Date(b.borrowed_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-gray-500">{new Date(b.due_date).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        b.status === "returned" ? "bg-green-100 text-green-700" :
                        isOverdue ? "bg-red-100 text-red-700" :
                        "bg-amber-100 text-amber-700"
                      }`}>
                        {b.status === "returned" ? "Returned" : isOverdue ? "Overdue" : "Active"}
                      </span>
                    </td>
                  </tr>
                )
              })}
              {(!borrows || borrows.length === 0) && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">No borrow records yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
