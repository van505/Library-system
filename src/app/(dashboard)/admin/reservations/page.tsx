"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import AdminSidebar from "@/components/AdminSidebar"

export default function AdminReservationsPage() {
  const supabase = createClient()
  const [reservations, setReservations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchReservations() }, [])

  async function fetchReservations() {
    const { data } = await supabase
      .from("reservations")
      .select(`
        id, queue_position, status, reserved_at,
        users(email, student_profiles(full_name)),
        books(title)
      `)
      .order("reserved_at", { ascending: false })
    if (data) setReservations(data)
    setLoading(false)
  }

  async function updateStatus(id: string, status: "ready" | "cancelled") {
    await supabase.from("reservations").update({ status }).eq("id", id)
    fetchReservations()
  }

  const statusBadge: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    ready: "bg-green-100 text-green-700",
    cancelled: "bg-gray-100 text-gray-600",
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">Reservations</h1>
          <p className="text-gray-500 text-sm mt-1">{reservations.length} total reservations</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Student</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Book</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Queue</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Status</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Reserved</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-400">Loading...</td></tr>}
              {!loading && reservations.map((r) => {
                const fullName = (r.users as any)?.student_profiles?.full_name || (r.users as any)?.email
                return (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-800">{fullName}</td>
                    <td className="px-6 py-4 text-gray-600">{(r.books as any)?.title}</td>
                    <td className="px-6 py-4 text-gray-600">#{r.queue_position}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusBadge[r.status] || "bg-gray-100 text-gray-600"}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{new Date(r.reserved_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      {r.status === "pending" && (
                        <div className="flex gap-2">
                          <button onClick={() => updateStatus(r.id, "ready")}
                            className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors">
                            Mark Ready
                          </button>
                          <button onClick={() => updateStatus(r.id, "cancelled")}
                            className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors">
                            Cancel
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
              {!loading && reservations.length === 0 && (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-400">No reservations yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
