"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/utils/supabase/client"
import Link from "next/link"

export default function StudentBorrowsPage() {
  const supabase = createClient()
  const [borrows, setBorrows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchBorrows() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from("borrow_records")
        .select("id, borrowed_at, due_date, returned_at, status, book_copies(books(title, author))")
        .eq("user_id", user.id)
        .order("borrowed_at", { ascending: false })
      if (data) setBorrows(data)
      setLoading(false)
    }
    fetchBorrows()
  }, [])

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
              <p className="text-blue-300 text-xs">Student Portal</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1">
          {[
            { label: "Dashboard", href: "/student" },
            { label: "Browse Books", href: "/student/books" },
            { label: "My Borrows", href: "/student/borrows" },
            { label: "My Reservations", href: "/student/reservations" },
            { label: "My Fines", href: "/student/fines" },
            { label: "Chatbot", href: "/student/chatbot" },
          ].map((item) => (
            <Link key={item.href} href={item.href}
              className="block px-4 py-2.5 rounded-lg text-blue-100 hover:bg-blue-800 hover:text-white text-sm transition-colors">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-blue-800">
          <a href="/api/auth/signout"
            className="block w-full text-center px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm transition-colors">
            Sign Out
          </a>
        </div>
      </aside>

      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1e3a5f]">My Borrows</h1>
          <p className="text-gray-500 text-sm mt-1">Your borrowing history</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Book</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Borrowed</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Due Date</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Returned</th>
                <th className="text-left px-6 py-3 text-gray-600 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">Loading...</td></tr>}
              {!loading && borrows.map((b) => {
                const book = (b.book_copies as any)?.books
                const isOverdue = !b.returned_at && b.status === "active" && new Date(b.due_date) < new Date()
                return (
                  <tr key={b.id} className={`hover:bg-gray-50 ${isOverdue ? "bg-red-50" : ""}`}>
                    <td className="px-6 py-4">
                      <p className={`font-medium ${isOverdue ? "text-red-700" : "text-gray-800"}`}>{book?.title}</p>
                      <p className="text-xs text-gray-500">{book?.author}</p>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{new Date(b.borrowed_at).toLocaleDateString()}</td>
                    <td className={`px-6 py-4 font-medium ${isOverdue ? "text-red-600" : "text-gray-600"}`}>
                      {new Date(b.due_date).toLocaleDateString()}
                      {isOverdue && <span className="block text-xs text-red-500">Overdue!</span>}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {b.returned_at ? new Date(b.returned_at).toLocaleDateString() : "—"}
                    </td>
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
              {!loading && borrows.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">No borrow records yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
