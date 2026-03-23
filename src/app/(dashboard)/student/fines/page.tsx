"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import StudentSidebar from "@/components/StudentSidebar"

export default function StudentFinesPage() {
  const supabase = createClient()
  const [fines, setFines] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [totalUnpaid, setTotalUnpaid] = useState(0)

  useEffect(() => {
    async function fetchFines() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from("fines")
        .select("id, amount, amount_paid, status, issued_at, borrow_records(book_copies(books(title)))")
        .eq("user_id", user.id)
        .order("issued_at", { ascending: false })
      if (data) {
        setFines(data)
        const unpaid = data.filter((f) => f.status === "unpaid").reduce((sum, f) => sum + Number(f.amount) - Number(f.amount_paid), 0)
        setTotalUnpaid(unpaid)
      }
      setLoading(false)
    }
    fetchFines()
  }, [])

  const statusBadge: Record<string, string> = {
    unpaid: "bg-red-100 text-red-700",
    paid: "bg-green-100 text-green-700",
    waived: "bg-blue-100 text-blue-700",
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <StudentSidebar />
      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">My Fines</h1>
          <p className="text-gray-500 text-sm mt-1">Your fine history</p>
        </div>

        {totalUnpaid > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-red-700 font-medium">Total Unpaid Amount</p>
            <p className="text-2xl font-bold text-red-700">₱{totalUnpaid.toFixed(2)}</p>
            <p className="text-xs text-red-500 mt-1">Please settle your fines at the library counter.</p>
          </div>
        )}
        {totalUnpaid === 0 && !loading && fines.length > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-green-700 font-medium">✓ All fines settled</p>
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Book</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Amount</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Paid</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Status</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Issued</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">Loading...</td></tr>}
              {!loading && fines.map((f) => {
                const bookTitle = (f.borrow_records as any)?.book_copies?.books?.title
                return (
                  <tr key={f.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-800">{bookTitle || "—"}</td>
                    <td className="px-6 py-4 text-gray-800 font-medium">₱{Number(f.amount).toFixed(2)}</td>
                    <td className="px-6 py-4 text-gray-600">₱{Number(f.amount_paid).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusBadge[f.status] || "bg-gray-100 text-gray-600"}`}>
                        {f.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{new Date(f.issued_at).toLocaleDateString()}</td>
                  </tr>
                )
              })}
              {!loading && fines.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">No fines on record.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
