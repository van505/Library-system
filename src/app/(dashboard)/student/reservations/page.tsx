"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import StudentSidebar from "@/components/StudentSidebar"

export default function StudentReservationsPage() {
  const supabase = createClient()
  const [reservations, setReservations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchReservations() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from("reservations")
        .select("id, queue_position, status, reserved_at, books(title, author)")
        .eq("user_id", user.id)
        .order("reserved_at", { ascending: false })
      if (data) setReservations(data)
      setLoading(false)
    }
    fetchReservations()
  }, [])

  async function cancelReservation(id: string) {
    await supabase.from("reservations").update({ status: "cancelled" }).eq("id", id)
    setReservations((prev) => prev.map((r) => r.id === id ? { ...r, status: "cancelled" } : r))
  }

  const statusBadge: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    ready: "bg-green-100 text-green-700",
    cancelled: "bg-gray-100 text-gray-500",
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <StudentSidebar />
      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">My Reservations</h1>
          <p className="text-gray-500 text-sm mt-1">Books you have reserved</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Book</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Queue Position</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Status</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Reserved</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">Loading...</td></tr>}
              {!loading && reservations.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-800">{(r.books as any)?.title}</p>
                    <p className="text-xs text-gray-500">{(r.books as any)?.author}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-600">#{r.queue_position}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusBadge[r.status] || "bg-gray-100 text-gray-500"}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{new Date(r.reserved_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    {r.status === "pending" && (
                      <button onClick={() => cancelReservation(r.id)}
                        className="text-xs px-2 py-1 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors">
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {!loading && reservations.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">No reservations yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
