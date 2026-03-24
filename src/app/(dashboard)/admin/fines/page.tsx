import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import AdminSidebar from "@/components/AdminSidebar"

export default async function FinesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: userData } = await supabase
    .from("users").select("roles(name)").eq("id", user.id).single()
  const roleName = Array.isArray(userData?.roles) ? userData.roles[0]?.name : (userData?.roles as any)?.name
  if (!["admin", "staff"].includes(roleName)) redirect("/login")

  const { data: fines } = await supabase
    .from("fines")
    .select(`
      id, amount, amount_paid, status, issued_at, paid_at,
      users(email, student_profiles(full_name)),
      borrow_records(due_date, book_copies(books(title)))
    `)
    .order("issued_at", { ascending: false })

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Fines</h1>
          <p className="text-gray-500 text-sm mt-1">{fines?.length || 0} total fine records</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Student</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Book</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Amount</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Paid</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Status</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Issued</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {fines?.map((f) => {
                const student = (f.users as any)
                const fullName = student?.student_profiles?.full_name || student?.email
                const bookTitle = (f.borrow_records as any)?.book_copies?.books?.title
                return (
                  <tr key={f.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-800">{fullName}</td>
                    <td className="px-6 py-4 text-gray-600">{bookTitle}</td>
                    <td className="px-6 py-4 text-gray-800 font-medium">₱{Number(f.amount).toFixed(2)}</td>
                    <td className="px-6 py-4 text-gray-600">₱{Number(f.amount_paid).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        f.status === "paid" ? "bg-green-100 text-green-700" :
                        f.status === "waived" ? "bg-blue-100 text-blue-700" :
                        "bg-red-100 text-red-700"
                      }`}>
                        {f.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{new Date(f.issued_at).toLocaleDateString()}</td>
                  </tr>
                )
              })}
              {(!fines || fines.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">No fines recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
