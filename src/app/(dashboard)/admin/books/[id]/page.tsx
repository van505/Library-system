"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { createClient } from "@/utils/supabase/client"
import Link from "next/link"
import AdminSidebar from "@/components/AdminSidebar"

const COPY_STATUSES = ["available", "on_loan", "reserved", "damaged", "lost"]

export default function BookDetailPage() {
  const params = useParams()
  const id = params.id as string
  const supabase = createClient()

  const [book, setBook] = useState<any>(null)
  const [copies, setCopies] = useState<any[]>([])
  const [shelves, setShelves] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [addLoading, setAddLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [copyForm, setCopyForm] = useState({ copy_number: "", shelf_id: "", status: "available" })

  useEffect(() => {
    fetchData()
  }, [id])

  async function fetchData() {
    const [bookRes, copiesRes, shelvesRes] = await Promise.all([
      supabase.from("books").select("*, categories(name)").eq("id", id).single(),
      supabase.from("book_copies").select("*, shelves(shelf_code, section_name)").eq("book_id", id).order("copy_number"),
      supabase.from("shelves").select("id, shelf_code, section_name").order("shelf_code"),
    ])
    if (bookRes.data) setBook(bookRes.data)
    if (copiesRes.data) setCopies(copiesRes.data)
    if (shelvesRes.data) setShelves(shelvesRes.data)
    setLoading(false)
  }

  async function handleAddCopy(e: React.FormEvent) {
    e.preventDefault()
    setAddLoading(true)
    setError("")
    setSuccess("")

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error: copyError } = await supabase.from("book_copies").insert({
      book_id: id,
      copy_number: copyForm.copy_number,
      shelf_id: copyForm.shelf_id || null,
      status: copyForm.status,
      updated_by: user.id,
    })

    if (copyError) {
      setError(copyError.message)
      setAddLoading(false)
      return
    }

    // Increment total_copies
    await supabase.from("books").update({ total_copies: (book?.total_copies ?? 0) + 1, updated_by: user.id }).eq("id", id)

    setSuccess("Copy added successfully!")
    setCopyForm({ copy_number: "", shelf_id: "", status: "available" })
    fetchData()
    setAddLoading(false)
  }

  const statusColors: Record<string, string> = {
    available: "bg-green-100 text-green-700",
    on_loan: "bg-amber-100 text-amber-700",
    reserved: "bg-blue-100 text-blue-700",
    damaged: "bg-orange-100 text-orange-700",
    lost: "bg-red-100 text-red-700",
  }

  if (loading) return <div className="min-h-screen bg-gray-50 flex"><AdminSidebar /><div className="flex-1 p-8 text-gray-500">Loading...</div></div>
  if (!book) return <div className="min-h-screen bg-gray-50 flex"><AdminSidebar /><div className="flex-1 p-8 text-gray-500">Book not found.</div></div>

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <main className="flex-1 p-8 max-w-5xl">
      <div className="mb-6">
        <Link href="/admin/books" className="text-sm text-gray-500 hover:text-[#1e3a5f] mb-2 inline-block">← Back to Books</Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#1e3a5f]">{book.title}</h1>
            <p className="text-gray-500 text-sm mt-1">{book.author} · {(book.categories as any)?.name || "Uncategorized"}</p>
          </div>
          <Link href={`/admin/books/${id}/edit`}
            className="bg-[#1e3a5f] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#162d4a] transition-colors">
            Edit Book
          </Link>
        </div>
      </div>

      {/* Book Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-500">ISBN:</span> <span className="font-medium">{book.isbn || "—"}</span></div>
          <div><span className="text-gray-500">Subject:</span> <span className="font-medium">{book.subject || "—"}</span></div>
          <div><span className="text-gray-500">Total Copies:</span> <span className="font-medium">{book.total_copies}</span></div>
          <div><span className="text-gray-500">Status:</span> <span className={`font-medium ${book.is_active ? "text-green-600" : "text-red-600"}`}>{book.is_active ? "Active" : "Inactive"}</span></div>
          {book.description && <div className="col-span-2"><span className="text-gray-500">Description:</span> <span className="font-medium">{book.description}</span></div>}
        </div>
      </div>

      {/* Physical Copies */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-[#1e3a5f]">Physical Copies ({copies.length})</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-6 py-3 text-gray-600 font-medium">Copy #</th>
              <th className="text-left px-6 py-3 text-gray-600 font-medium">Shelf</th>
              <th className="text-left px-6 py-3 text-gray-600 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {copies.map((copy) => (
              <tr key={copy.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-800">{copy.copy_number}</td>
                <td className="px-6 py-4 text-gray-600">
                  {copy.shelves ? `${copy.shelves.shelf_code}${copy.shelves.section_name ? ` — ${copy.shelves.section_name}` : ""}` : "—"}
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[copy.status] || "bg-gray-100 text-gray-700"}`}>
                    {copy.status}
                  </span>
                </td>
              </tr>
            ))}
            {copies.length === 0 && (
              <tr><td colSpan={3} className="px-6 py-8 text-center text-gray-400">No copies added yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Copy Form */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-[#1e3a5f] mb-4">Add Physical Copy</h2>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>}
        {success && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm">{success}</div>}
        <form onSubmit={handleAddCopy} className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Copy Number *</label>
            <input type="text" value={copyForm.copy_number}
              onChange={(e) => setCopyForm({ ...copyForm, copy_number: e.target.value })} required
              placeholder="e.g. Copy 1"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Shelf</label>
            <select value={copyForm.shelf_id} onChange={(e) => setCopyForm({ ...copyForm, shelf_id: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm">
              <option value="">No shelf assigned</option>
              {shelves.map((s) => (
                <option key={s.id} value={s.id}>{s.shelf_code}{s.section_name ? ` — ${s.section_name}` : ""}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select value={copyForm.status} onChange={(e) => setCopyForm({ ...copyForm, status: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm">
              {COPY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-span-3">
            <button type="submit" disabled={addLoading}
              className="bg-[#1e3a5f] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-[#162d4a] transition-colors disabled:opacity-50 text-sm">
              {addLoading ? "Adding..." : "Add Copy"}
            </button>
          </div>
        </form>
      </div>
      </main>
    </div>
  )
}
