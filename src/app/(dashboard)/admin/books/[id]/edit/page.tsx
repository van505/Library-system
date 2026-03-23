"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/utils/supabase/client"
import Link from "next/link"
import AdminSidebar from "@/components/AdminSidebar"

export default function EditBookPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [categories, setCategories] = useState<any[]>([])
  const [form, setForm] = useState({
    title: "",
    author: "",
    isbn: "",
    subject: "",
    description: "",
    category_id: "",
  })

  useEffect(() => {
    async function fetchData() {
      const [bookRes, catRes] = await Promise.all([
        supabase.from("books").select("*").eq("id", id).single(),
        supabase.from("categories").select("*").order("name"),
      ])
      if (bookRes.data) {
        const b = bookRes.data
        setForm({
          title: b.title || "",
          author: b.author || "",
          isbn: b.isbn || "",
          subject: b.subject || "",
          description: b.description || "",
          category_id: b.category_id || "",
        })
      }
      if (catRes.data) setCategories(catRes.data)
      setLoading(false)
    }
    fetchData()
  }, [id])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError("")

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase.from("books").update({
      ...form,
      category_id: form.category_id || null,
      updated_by: user.id,
    }).eq("id", id)

    if (error) {
      setError(error.message)
      setSaving(false)
    } else {
      router.push(`/admin/books/${id}`)
    }
  }

  if (loading) return <div className="min-h-screen bg-gray-50 flex"><AdminSidebar /><div className="flex-1 p-8 text-gray-500">Loading...</div></div>

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <main className="flex-1 p-8">
      <div className="mb-6">
        <Link href={`/admin/books/${id}`} className="text-sm text-gray-500 hover:text-[#1e3a5f] mb-2 inline-block">
          ← Back to Book
        </Link>
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Edit Book</h1>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input type="text" name="title" value={form.title} onChange={handleChange} required
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Author *</label>
            <input type="text" name="author" value={form.author} onChange={handleChange} required
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ISBN</label>
              <input type="text" name="isbn" value={form.isbn} onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select name="category_id" value={form.category_id} onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm">
                <option value="">Uncategorized</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <input type="text" name="subject" value={form.subject} onChange={handleChange}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={4}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] text-sm resize-none" />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving}
              className="bg-[#1e3a5f] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-[#162d4a] transition-colors disabled:opacity-50 text-sm">
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <Link href={`/admin/books/${id}`}
              className="border border-gray-200 text-gray-600 px-6 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-colors text-sm">
              Cancel
            </Link>
          </div>
        </form>
      </div>
      </main>
    </div>
  )
}
